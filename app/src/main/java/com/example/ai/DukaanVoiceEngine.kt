package com.example.ai

import com.example.data.local.CustomerEntity
import com.example.data.local.ProductEntity
import com.example.data.repository.DailySalesSummary
import com.example.data.repository.DukaanRepository
import java.util.UUID

enum class WorkflowStage {
  IDLE,
  UNDERSTAND,
  VALIDATE,
  CONFIRM,
  SAVE,
  VERIFY,
  RESPOND,
}

sealed class PendingConfirmation {
  abstract val operationUuid: String
  abstract val readbackPrompt: String

  data class KhataTx(
    override val operationUuid: String = UUID.randomUUID().toString(),
    val customer: CustomerEntity,
    val type: String, // "UDHAAR" or "PAYMENT"
    val amount: Double,
    val note: String,
    override val readbackPrompt: String,
  ) : PendingConfirmation()

  data class SaleTx(
    override val operationUuid: String = UUID.randomUUID().toString(),
    val amount: Double,
    val paymentMode: String,
    val itemsSummary: String,
    override val readbackPrompt: String,
  ) : PendingConfirmation()

  data class StockUpdate(
    override val operationUuid: String = UUID.randomUUID().toString(),
    val product: ProductEntity,
    val newQuantity: Int,
    override val readbackPrompt: String,
  ) : PendingConfirmation()
}

data class DisambiguationRequest(
  val intentType: String, // "ADD_UDHAAR", "RECORD_PAYMENT", "CHECK_BALANCE"
  val amount: Double?,
  val note: String,
  val candidates: List<CustomerEntity>,
)

data class ChatRichCard(
  val salesSummary: DailySalesSummary? = null,
  val productStock: ProductEntity? = null,
  val customerBalance: CustomerEntity? = null,
)

data class VoiceMessage(
  val id: String = UUID.randomUUID().toString(),
  val isUser: Boolean,
  val text: String,
  val timestamp: Long = System.currentTimeMillis(),
  val richCard: ChatRichCard? = null,
  val isError: Boolean = false,
  val isWarning: Boolean = false,
)

data class VoiceEngineResponse(
  val replyText: String,
  val richCard: ChatRichCard? = null,
  val disambiguation: DisambiguationRequest? = null,
  val confirmation: PendingConfirmation? = null,
  val workflowStage: WorkflowStage = WorkflowStage.RESPOND,
  val requireManualTextFallback: Boolean = false,
  val followUpPrompt: String? = null,
  val sessionEnded: Boolean = false,
  val isWarning: Boolean = false,
)

class DukaanVoiceEngine(
  private val repository: DukaanRepository,
  private val geminiClient: GeminiNluClient = GeminiNluClient(),
) {
  companion object {
    const val GREETING_HINGLISH =
      "Namaste! DukaanMitra mein aapka swagat hai. Batayein, aaj dukaan ke liye kya karna hai?"
    const val GREETING_HINDI =
      "नमस्ते! दुकानमित्र में आपका स्वागत है। बताइए, आज दुकान के लिए क्या करना है?"
    const val GREETING_ENGLISH =
      "Namaste! Welcome to DukaanMitra. Tell me, how can I help with your shop today?"
    const val NOISE_RETRY_MSG = "Maaf kijiye, thoda shor hai. Kripya dobara boliye."
    const val NOISE_FALLBACK_MSG =
      "Lagta hai dukaan mein kaafi shor hai. Koi baat nahi — aap neeche type karke bhi bata sakte hain."
    const val FOLLOW_UP_MSG = "Aur kuch madad chahiye?"
  }

  var pendingDisambiguation: DisambiguationRequest? = null
    private set

  var pendingConfirmation: PendingConfirmation? = null
    private set

  var noiseRetryCount: Int = 0
    private set

  fun resetSession() {
    pendingDisambiguation = null
    pendingConfirmation = null
    noiseRetryCount = 0
  }

  fun handleNoisyAudio(): VoiceEngineResponse {
    noiseRetryCount++
    return if (noiseRetryCount <= 2) {
      VoiceEngineResponse(
        replyText = "$NOISE_RETRY_MSG (Koshish $noiseRetryCount/2)",
        workflowStage = WorkflowStage.IDLE,
        isWarning = true,
      )
    } else {
      noiseRetryCount = 0
      VoiceEngineResponse(
        replyText = NOISE_FALLBACK_MSG,
        workflowStage = WorkflowStage.IDLE,
        requireManualTextFallback = true,
        isWarning = true,
      )
    }
  }

  suspend fun processUtterance(
    rawUtterance: String,
    isOffline: Boolean,
    source: String = "VOICE",
  ): VoiceEngineResponse {
    val text = rawUtterance.trim()
    if (text.isEmpty()) {
      return handleNoisyAudio()
    }
    noiseRetryCount = 0

    // 1. Handle active Confirmation state (Understand -> Validate -> Confirm -> Save -> Verify -> Respond)
    pendingConfirmation?.let { currentConfirm ->
      return handleConfirmationReply(text, currentConfirm, isOffline, source)
    }

    // 2. Handle active Duplicate Customer Disambiguation state
    pendingDisambiguation?.let { disamb ->
      return handleDisambiguationReply(text, disamb)
    }

    // 3. Parse fresh intent (try Gemini if online & configured, else fast deterministic Hinglish NLU)
    val customers = repository.getAllCustomers()
    val products = repository.getAllProducts()

    val stateHint = "IDLE"
    val parsed =
      if (!isOffline && geminiClient.isApiKeyConfigured()) {
        geminiClient.parseUtterance(
          utterance = text,
          customerNames = customers.map { "${it.name} (${it.locality})" },
          productNames = products.map { it.name },
          pendingStateHint = stateHint,
        ) ?: parseLocalHinglish(text, customers, products)
      } else {
        parseLocalHinglish(text, customers, products)
      }

    return routeParsedIntent(parsed, text, customers, products)
  }

  suspend fun selectDisambiguatedCustomer(customer: CustomerEntity): VoiceEngineResponse {
    val disamb = pendingDisambiguation
      ?: return VoiceEngineResponse(
        replyText = "Customer chuna gaya: ${customer.name} (${customer.locality}).",
        followUpPrompt = FOLLOW_UP_MSG,
      )
    pendingDisambiguation = null

    if (disamb.intentType == "CHECK_BALANCE") {
      return VoiceEngineResponse(
        replyText =
          "${customer.name} (${customer.locality}) ka kul baaki ₹${customer.balance.toInt()} hai.",
        richCard = ChatRichCard(customerBalance = customer),
        workflowStage = WorkflowStage.RESPOND,
        followUpPrompt = FOLLOW_UP_MSG,
      )
    }

    val amount = disamb.amount
      ?: return VoiceEngineResponse(
        replyText =
          "${customer.name} (${customer.locality}) ke liye kitne rupaye likhne hain? Kripya amount batayein.",
        workflowStage = WorkflowStage.VALIDATE,
      )

    val txType = if (disamb.intentType == "RECORD_PAYMENT") "PAYMENT" else "UDHAAR"
    return buildKhataConfirmation(customer, txType, amount, disamb.note)
  }

  fun correctPendingAmount(newAmount: Double): VoiceEngineResponse {
    val current = pendingConfirmation
      ?: return VoiceEngineResponse(replyText = "Abhi koi pending transaction nahi hai.")
    if (newAmount <= 0.0 || newAmount > 500000.0) {
      return VoiceEngineResponse(
        replyText = "Kripya ₹1 se ₹5,00,000 ke beech ka sahi amount batayein.",
        confirmation = current,
        workflowStage = WorkflowStage.VALIDATE,
        isWarning = true,
      )
    }
    return when (current) {
      is PendingConfirmation.KhataTx -> {
        val label = if (current.type == "UDHAAR") "udhaar dena hai" else "payment jama karna hai"
        val prompt =
          "Amount theek kar diya: ${current.customer.name} (${current.customer.locality}) ko ₹${newAmount.toInt()} $label. Kya main ise save kar doon?"
        val updated = current.copy(amount = newAmount, readbackPrompt = prompt)
        pendingConfirmation = updated
        VoiceEngineResponse(
          replyText = prompt,
          confirmation = updated,
          workflowStage = WorkflowStage.CONFIRM,
        )
      }
      is PendingConfirmation.SaleTx -> {
        val prompt =
          "Amount theek kar diya: ₹${newAmount.toInt()} (${current.paymentMode}) ki sale save karni hai. Kya main save kar doon?"
        val updated = current.copy(amount = newAmount, readbackPrompt = prompt)
        pendingConfirmation = updated
        VoiceEngineResponse(
          replyText = prompt,
          confirmation = updated,
          workflowStage = WorkflowStage.CONFIRM,
        )
      }
      is PendingConfirmation.StockUpdate -> {
        val newQty = newAmount.toInt()
        val prompt =
          "Quantity theek kar di: ${current.product.name} ka stock $newQty ${current.product.unit} set karna hai. Kya main save kar doon?"
        val updated = current.copy(newQuantity = newQty, readbackPrompt = prompt)
        pendingConfirmation = updated
        VoiceEngineResponse(
          replyText = prompt,
          confirmation = updated,
          workflowStage = WorkflowStage.CONFIRM,
        )
      }
    }
  }

  suspend fun confirmPendingAction(
    isOffline: Boolean,
    source: String = "VOICE",
  ): VoiceEngineResponse {
    val confirm = pendingConfirmation
      ?: return VoiceEngineResponse(replyText = "Save karne ke liye koi pending entry nahi hai.")
    pendingConfirmation = null

    val result =
      when (confirm) {
        is PendingConfirmation.KhataTx ->
          repository.recordKhataTransaction(
            customerId = confirm.customer.id,
            type = confirm.type,
            amount = confirm.amount,
            note = confirm.note,
            source = source,
            isOffline = isOffline,
            operationUuid = confirm.operationUuid,
          )
        is PendingConfirmation.SaleTx ->
          repository.recordSale(
            amount = confirm.amount,
            paymentMode = confirm.paymentMode,
            customerName = "Walk-in Customer",
            itemsSummary = confirm.itemsSummary,
            source = source,
            isOffline = isOffline,
            operationUuid = confirm.operationUuid,
          )
        is PendingConfirmation.StockUpdate ->
          repository.updateProductStock(
            productId = confirm.product.id,
            newQuantity = confirm.newQuantity,
            isOffline = isOffline,
            operationUuid = confirm.operationUuid,
          )
      }

    val updatedCustomer =
      if (confirm is PendingConfirmation.KhataTx && !result.queuedOffline) {
        repository.getCustomerById(confirm.customer.id)
      } else null

    val updatedProduct =
      if (confirm is PendingConfirmation.StockUpdate && !result.queuedOffline) {
        repository.getAllProducts().firstOrNull { it.id == confirm.product.id }
      } else null

    val updatedSales =
      if (confirm is PendingConfirmation.SaleTx && !result.queuedOffline) {
        repository.getTodaySalesSummary()
      } else null

    return VoiceEngineResponse(
      replyText = result.message,
      richCard =
        if (updatedCustomer != null || updatedProduct != null || updatedSales != null) {
          ChatRichCard(
            customerBalance = updatedCustomer,
            productStock = updatedProduct,
            salesSummary = updatedSales,
          )
        } else null,
      workflowStage = WorkflowStage.RESPOND,
      followUpPrompt = FOLLOW_UP_MSG,
      isWarning = result.queuedOffline || !result.success,
    )
  }

  fun cancelPendingAction(): VoiceEngineResponse {
    pendingConfirmation = null
    pendingDisambiguation = null
    return VoiceEngineResponse(
      replyText = "Theek hai, yeh entry radd (cancel) kar di gayi hai. Kuch bhi save nahi hua.",
      workflowStage = WorkflowStage.IDLE,
      followUpPrompt = FOLLOW_UP_MSG,
    )
  }

  private suspend fun handleConfirmationReply(
    text: String,
    confirm: PendingConfirmation,
    isOffline: Boolean,
    source: String,
  ): VoiceEngineResponse {
    val lower = text.lowercase()
    val extractedNum = extractAmount(text)

    // Check if user is correcting the amount (e.g., "nahi 5000 nahi 500 rupaye", "galat hai 450")
    if (
      extractedNum != null &&
        (lower.contains("nahi") ||
          lower.contains("galat") ||
          lower.contains("badal") ||
          lower.contains("change") ||
          lower.contains("wrong") ||
          lower.contains("नहीं") ||
          lower.contains("गलत") ||
          lower.contains("rupaye") ||
          lower.contains("rs"))
    ) {
      return correctPendingAmount(extractedNum)
    }

    val affirmative =
      listOf("haan", "han", "ha ", "yes", "save", "theek", "thik", "ok", "okay", "kar do", "kardo", "confirm", "bilkul", "ji", "हाँ", "हां", "ठीक", "सेव")
    val negative =
      listOf("nahi", "na ", "no", "cancel", "mat", "radd", "ruko", "galat", "नहीं", "रद्द", "मत")

    return when {
      affirmative.any { lower == it.trim() || lower.contains(it) } ->
        confirmPendingAction(isOffline, source)
      negative.any { lower == it.trim() || lower.contains(it) } ->
        cancelPendingAction()
      extractedNum != null -> correctPendingAmount(extractedNum)
      else ->
        VoiceEngineResponse(
          replyText = "Kripya 'Haan save kar do' ya 'Nahi cancel karo' bolein. Agar amount badalna ho toh sahi amount batayein.",
          confirmation = confirm,
          workflowStage = WorkflowStage.CONFIRM,
        )
    }
  }

  private suspend fun handleDisambiguationReply(
    text: String,
    disamb: DisambiguationRequest,
  ): VoiceEngineResponse {
    val lower = text.lowercase()
    if (lower.contains("cancel") || lower.contains("nahi") || lower.contains("chhodo") || lower.contains("रद्द")) {
      return cancelPendingAction()
    }

    // Match by locality, phone last digits, or ordinal ("pehla" / "doosra")
    val matched =
      disamb.candidates.firstOrNull { c ->
        val locWords = c.locality.lowercase().split(" ").filter { it.length >= 3 }
        lower.contains(c.locality.lowercase()) ||
          locWords.any { lower.contains(it) } ||
          lower.contains(c.phone.takeLast(4)) ||
          lower.contains(c.phone)
      }
        ?: when {
          lower.contains("pehla") || lower.contains("first") || lower == "1" ->
            disamb.candidates.getOrNull(0)
          lower.contains("doosra") || lower.contains("dusra") || lower.contains("second") || lower == "2" ->
            disamb.candidates.getOrNull(1)
          else -> null
        }

    return if (matched != null) {
      selectDisambiguatedCustomer(matched)
    } else {
      val options = disamb.candidates.joinToString(" ya ") { "${it.locality} wale (${it.phone.takeLast(4)})" }
      VoiceEngineResponse(
        replyText = "Maaf kijiye, samajh nahi aaya. Kripya locality ya phone ke aakhiri 4 digit batayein: $options?",
        disambiguation = disamb,
        workflowStage = WorkflowStage.VALIDATE,
        isWarning = true,
      )
    }
  }

  private suspend fun routeParsedIntent(
    parsed: ParsedIntent,
    rawText: String,
    customers: List<CustomerEntity>,
    products: List<ProductEntity>,
  ): VoiceEngineResponse {
    return when (parsed.intent) {
      "ADD_UDHAAR", "RECORD_PAYMENT" -> {
        val isPayment = parsed.intent == "RECORD_PAYMENT"
        val name = parsed.customerName?.trim()
        val amount = parsed.amount

        if (name.isNullOrBlank()) {
          return VoiceEngineResponse(
            replyText =
              if (isPayment) "Kis customer ka payment jama karna hai? Naam aur amount batayein."
              else "Kis customer ka udhaar likhna hai? Naam aur amount batayein.",
            workflowStage = WorkflowStage.VALIDATE,
          )
        }
        if (amount == null || amount <= 0) {
          return VoiceEngineResponse(
            replyText = "$name ke liye kitne rupaye likhne hain? Kripya amount batayein.",
            workflowStage = WorkflowStage.VALIDATE,
          )
        }

        val matches = findCustomersSmart(name, parsed.localityHint, parsed.phoneHint, customers)
        when {
          matches.isEmpty() ->
            VoiceEngineResponse(
              replyText =
                "'$name' naam ka koi customer khata mein nahi mila. Aap Khata tab mein naya customer add kar sakte hain ya sahi naam bolein.",
              workflowStage = WorkflowStage.VALIDATE,
              isWarning = true,
            )
          matches.size > 1 -> {
            // NEVER randomly select a duplicate customer!
            val disamb =
              DisambiguationRequest(
                intentType = parsed.intent,
                amount = amount,
                note = rawText,
                candidates = matches,
              )
            pendingDisambiguation = disamb
            val optionsText =
              matches.joinToString(" ya ") { "${it.locality} wale" }
            val countWord = if (matches.size == 2) "do" else "${matches.size}"
            VoiceEngineResponse(
              replyText = "${matches.first().name} $countWord hain. $optionsText?",
              disambiguation = disamb,
              workflowStage = WorkflowStage.VALIDATE,
            )
          }
          else -> {
            val customer = matches.first()
            buildKhataConfirmation(
              customer = customer,
              txType = if (isPayment) "PAYMENT" else "UDHAAR",
              amount = amount,
              note = if (isPayment) "Voice payment entry" else "Voice udhaar entry",
            )
          }
        }
      }

      "CHECK_SALES" -> {
        // Read-only: zero confirmation required, direct real Room DB query!
        val summary = repository.getTodaySalesSummary()
        val formattedTotal = formatRupees(summary.totalAmount)
        val formattedCash = formatRupees(summary.cashAmount)
        val formattedUpi = formatRupees(summary.upiAmount)
        VoiceEngineResponse(
          replyText =
            "Aaj aapki total sale $formattedTotal hui hai. Ismein Cash $formattedCash aur UPI $formattedUpi (${summary.billCount} bills) shamil hain.",
          richCard = ChatRichCard(salesSummary = summary),
          workflowStage = WorkflowStage.RESPOND,
          followUpPrompt = FOLLOW_UP_MSG,
        )
      }

      "CHECK_STOCK" -> {
        // Read-only: direct real Room DB query + low-stock warning
        val query = parsed.productName?.trim().orEmpty()
        if (query.isBlank() || query.equals("low", ignoreCase = true) || rawText.lowercase().contains("kam stock")) {
          val lowItems = products.filter { it.quantity <= it.minThreshold }
          return if (lowItems.isEmpty()) {
            VoiceEngineResponse(
              replyText = "Sabhi items ka stock paryapt hai. Koi low-stock alert nahi hai.",
              workflowStage = WorkflowStage.RESPOND,
              followUpPrompt = FOLLOW_UP_MSG,
            )
          } else {
            val listText = lowItems.joinToString(", ") { "${it.name.substringBefore(" (")} (${it.quantity} ${it.unit})" }
            VoiceEngineResponse(
              replyText = "Abhi ${lowItems.size} items kam stock mein hain: $listText.",
              richCard = ChatRichCard(productStock = lowItems.first()),
              workflowStage = WorkflowStage.RESPOND,
              followUpPrompt = FOLLOW_UP_MSG,
              isWarning = true,
            )
          }
        }

        val matches = repository.findMatchingProducts(query)
        val product = matches.firstOrNull()
        return if (product == null) {
          VoiceEngineResponse(
            replyText = "'$query' stock list mein nahi mila. Aap Stock tab mein check ya naya item add kar sakte hain.",
            workflowStage = WorkflowStage.RESPOND,
            isWarning = true,
            followUpPrompt = FOLLOW_UP_MSG,
          )
        } else {
          val shortName = product.name.substringBefore(" (")
          val lowAlert =
            if (product.quantity <= product.minThreshold) {
              " Kam Stock Alert: Minimum ${product.minThreshold} ${product.unit} hona chahiye — naya order de dein!"
            } else {
              " Stock theek hai (minimum threshold: ${product.minThreshold} ${product.unit})."
            }
          VoiceEngineResponse(
            replyText = "Aapke paas ${product.quantity} ${product.unit} $shortName ke available hain.$lowAlert",
            richCard = ChatRichCard(productStock = product),
            workflowStage = WorkflowStage.RESPOND,
            followUpPrompt = FOLLOW_UP_MSG,
            isWarning = product.quantity <= product.minThreshold,
          )
        }
      }

      "UPDATE_STOCK" -> {
        val query = parsed.productName?.trim().orEmpty()
        val qty = parsed.quantity
        if (query.isBlank() || qty == null || qty < 0) {
          return VoiceEngineResponse(
            replyText = "Kis item ka stock update karna hai aur kitni quantity? Udaharan: 'Maggi mein 20 packet add kar do'.",
            workflowStage = WorkflowStage.VALIDATE,
          )
        }
        val product = repository.findMatchingProducts(query).firstOrNull()
          ?: return VoiceEngineResponse(
            replyText = "'$query' inventory mein nahi mila. Kripya sahi product naam bolein.",
            workflowStage = WorkflowStage.VALIDATE,
            isWarning = true,
          )
        val newQty = if (parsed.stockDeltaMode == "ADD") product.quantity + qty else qty
        val prompt =
          "${product.name} ka stock ${product.quantity} se badalkar $newQty ${product.unit} karna hai. Kya main ise save kar doon?"
        val confirm =
          PendingConfirmation.StockUpdate(
            product = product,
            newQuantity = newQty,
            readbackPrompt = prompt,
          )
        pendingConfirmation = confirm
        VoiceEngineResponse(
          replyText = prompt,
          confirmation = confirm,
          workflowStage = WorkflowStage.CONFIRM,
        )
      }

      "CHECK_BALANCE" -> {
        val name = parsed.customerName?.trim().orEmpty()
        if (name.isBlank()) {
          val totalUdhaar = customers.sumOf { it.balance }
          val pendingCount = customers.count { it.balance > 0 }
          return VoiceEngineResponse(
            replyText = "Kul $pendingCount customers par total udhaar ${formatRupees(totalUdhaar)} baaki hai.",
            workflowStage = WorkflowStage.RESPOND,
            followUpPrompt = FOLLOW_UP_MSG,
          )
        }
        val matches = findCustomersSmart(name, parsed.localityHint, parsed.phoneHint, customers)
        when {
          matches.isEmpty() ->
            VoiceEngineResponse(
              replyText = "'$name' naam ka koi customer khata mein nahi mila.",
              workflowStage = WorkflowStage.RESPOND,
              isWarning = true,
              followUpPrompt = FOLLOW_UP_MSG,
            )
          matches.size > 1 -> {
            val disamb =
              DisambiguationRequest(
                intentType = "CHECK_BALANCE",
                amount = null,
                note = rawText,
                candidates = matches,
              )
            pendingDisambiguation = disamb
            val optionsText = matches.joinToString(" ya ") { "${it.locality} wale" }
            VoiceEngineResponse(
              replyText = "${matches.first().name} ${matches.size} hain. $optionsText ka balance dekhna hai?",
              disambiguation = disamb,
              workflowStage = WorkflowStage.VALIDATE,
            )
          }
          else -> {
            val c = matches.first()
            VoiceEngineResponse(
              replyText = "${c.name} (${c.locality}) ka total baaki ${formatRupees(c.balance)} hai.",
              richCard = ChatRichCard(customerBalance = c),
              workflowStage = WorkflowStage.RESPOND,
              followUpPrompt = FOLLOW_UP_MSG,
            )
          }
        }
      }

      "ADD_SALE" -> {
        val amount = parsed.amount
        if (amount == null || amount <= 0) {
          return VoiceEngineResponse(
            replyText = "Kitne rupaye ki sale add karni hai? Kripya amount batayein.",
            workflowStage = WorkflowStage.VALIDATE,
          )
        }
        val mode = parsed.paymentMode ?: "CASH"
        val prompt =
          "Aaj ke sales register mein ${formatRupees(amount)} ($mode) ki sale add karni hai. Kya main ise save kar doon?"
        val confirm =
          PendingConfirmation.SaleTx(
            amount = amount,
            paymentMode = mode,
            itemsSummary = "Voice counter sale",
            readbackPrompt = prompt,
          )
        pendingConfirmation = confirm
        VoiceEngineResponse(
          replyText = prompt,
          confirmation = confirm,
          workflowStage = WorkflowStage.CONFIRM,
        )
      }

      "END_CONVERSATION" -> {
        resetSession()
        VoiceEngineResponse(
          replyText = "Dhanyawad! Dukaan ke kaam ke liye jab bhi zaroorat ho, mujhe phir bulaiyega. Namaste!",
          workflowStage = WorkflowStage.IDLE,
          sessionEnded = true,
        )
      }

      else -> {
        // Unknown command: clearly explain available actions and invite retry
        VoiceEngineResponse(
          replyText =
            "Maaf kijiye, main yeh samajh nahi paaya. Main aapki in kaamon mein madad kar sakta hoon:\n" +
              "1. Udhaar ya Payment likhna (jaise: 'Rahul Sharma ko 500 rupaye ka udhaar diya')\n" +
              "2. Aaj ki Sale check karna (jaise: 'Aaj kitni sale hui?')\n" +
              "3. Stock check karna (jaise: 'Dukaan mein kitna Maggi stock bacha hai?')\n" +
              "Kripya dobara bolein.",
          workflowStage = WorkflowStage.IDLE,
          isWarning = true,
        )
      }
    }
  }

  private fun buildKhataConfirmation(
    customer: CustomerEntity,
    txType: String,
    amount: Double,
    note: String,
  ): VoiceEngineResponse {
    val actionPhrase = if (txType == "UDHAAR") "udhaar dena hai" else "payment jama karna hai"
    val prompt =
      "${customer.name} (${customer.locality}) ko ₹${amount.toInt()} $actionPhrase. Kya main ise save kar doon?"
    val confirm =
      PendingConfirmation.KhataTx(
        customer = customer,
        type = txType,
        amount = amount,
        note = note,
        readbackPrompt = prompt,
      )
    pendingConfirmation = confirm
    return VoiceEngineResponse(
      replyText = prompt,
      confirmation = confirm,
      workflowStage = WorkflowStage.CONFIRM,
    )
  }

  private fun findCustomersSmart(
    nameQuery: String,
    localityHint: String?,
    phoneHint: String?,
    customers: List<CustomerEntity>,
  ): List<CustomerEntity> {
    val cleanName = nameQuery.trim().lowercase()
    var matches =
      customers.filter { c ->
        val full = c.name.lowercase()
        val first = full.substringBefore(" ")
        full == cleanName ||
          full.contains(cleanName) ||
          cleanName.contains(full) ||
          cleanName == first ||
          cleanName.split(" ").any { part -> part.length >= 3 && full.contains(part) }
      }
    if (matches.size > 1 && !localityHint.isNullOrBlank()) {
      val locLower = localityHint.lowercase()
      val narrowed = matches.filter { it.locality.lowercase().contains(locLower) || locLower.contains(it.locality.lowercase()) }
      if (narrowed.isNotEmpty()) matches = narrowed
    }
    if (matches.size > 1 && !phoneHint.isNullOrBlank()) {
      val digits = phoneHint.filter { it.isDigit() }
      val narrowed = matches.filter { it.phone.endsWith(digits) || it.phone == digits }
      if (narrowed.isNotEmpty()) matches = narrowed
    }
    return matches
  }

  /**
   * Fast, bilingual Hinglish / Hindi (Devanagari) / English NLU parser.
   * Handles regional Indian phrasings and spoken Hindi numbers seamlessly even offline.
   */
  internal fun parseLocalHinglish(
    raw: String,
    customers: List<CustomerEntity>,
    products: List<ProductEntity>,
  ): ParsedIntent {
    val normalized = normalizeHindiDevanagari(raw)
    val lower = normalized.lowercase()
    val amount = extractAmount(normalized)

    // End conversation
    if (
      listOf("bas dhanyawad", "bye", "band karo", "nahi aur kuch nahi", "thank you", "shukriya", "no thanks")
        .any { lower.contains(it) }
    ) {
      return ParsedIntent(intent = "END_CONVERSATION")
    }

    // Check Sales intent
    val isSalesQuery =
      (lower.contains("sale") || lower.contains("bikri") || lower.contains("dhanda") || lower.contains("kamai") || lower.contains("becha")) &&
        (lower.contains("kitni") || lower.contains("kitna") || lower.contains("total") || lower.contains("aaj") || lower.contains("today") || lower.contains("check") || lower.contains("batao") || lower.contains("hui") || lower.contains("hua")) &&
        amount == null
    if (isSalesQuery) {
      return ParsedIntent(intent = "CHECK_SALES")
    }

    // Add Sale intent (with amount + sale/cash/upi)
    if (
      amount != null &&
        (lower.contains("sale") || lower.contains("bikri")) &&
        !lower.contains("udhaar") &&
        !lower.contains("udhar")
    ) {
      val mode = if (lower.contains("upi") || lower.contains("online") || lower.contains("paytm") || lower.contains("phonepe") || lower.contains("gpay")) "UPI" else "CASH"
      return ParsedIntent(intent = "ADD_SALE", amount = amount, paymentMode = mode)
    }

    // Match product in utterance
    val matchedProduct =
      products.firstOrNull { product ->
        val firstWord = product.name.lowercase().substringBefore(" ")
        val aliases = product.hindiAliases.lowercase().split(",").map { it.trim() }.filter { it.isNotEmpty() }
        lower.contains(firstWord) || aliases.any { lower.contains(it) }
      }

    // Update stock intent
    if (
      matchedProduct != null &&
        amount != null &&
        (lower.contains("add") || lower.contains("badha") || lower.contains("update") || lower.contains("set") || lower.contains("daal") || lower.contains("aaya") || lower.contains("stock"))
    ) {
      val mode = if (lower.contains("add") || lower.contains("aur") || lower.contains("aaya") || lower.contains("badha")) "ADD" else "SET"
      return ParsedIntent(
        intent = "UPDATE_STOCK",
        productName = matchedProduct.name,
        quantity = amount.toInt(),
        stockDeltaMode = mode,
      )
    }

    // Check Stock intent
    val isStockQuery =
      matchedProduct != null ||
        lower.contains("stock") ||
        lower.contains("bacha") ||
        lower.contains("bache") ||
        lower.contains("inventory") ||
        lower.contains("packet") ||
        lower.contains("available") ||
        lower.contains("kam stock") ||
        lower.contains("low stock")
    if (isStockQuery && !lower.contains("udhaar") && !lower.contains("udhar") && !lower.contains("jama")) {
      return ParsedIntent(
        intent = "CHECK_STOCK",
        productName = matchedProduct?.name ?: if (lower.contains("kam") || lower.contains("low")) "low" else null,
      )
    }

    // Match customer & locality in utterance
    val matchedCustomerName = detectCustomerName(lower, customers)
    val matchedLocality =
      customers.map { it.locality }.distinct().firstOrNull { lower.contains(it.lowercase()) }
    val phoneRegex = Regex("\\b\\d{4,10}\\b")
    val phoneHint =
      phoneRegex.findAll(lower).map { it.value }.firstOrNull { candidate ->
        candidate.length >= 4 && candidate.toDoubleOrNull() != amount
      }

    // Record Payment / Jama intent
    val isPayment =
      listOf("jama", "payment", "wapas", "diya hai", "diye", "de diye", "paid", "pay kiya", "chukta", "mila", "mile", "received")
        .any { lower.contains(it) } &&
        !lower.contains("udhaar") &&
        !lower.contains("udhar")
    if (isPayment && (matchedCustomerName != null || amount != null)) {
      return ParsedIntent(
        intent = "RECORD_PAYMENT",
        customerName = matchedCustomerName,
        localityHint = matchedLocality,
        phoneHint = phoneHint,
        amount = amount,
      )
    }

    // Add Udhaar intent
    val isUdhaar =
      listOf("udhaar", "udhar", "credit", "khata", "likh", "add kar", "diya", "dena")
        .any { lower.contains(it) } &&
        amount != null
    if (isUdhaar) {
      return ParsedIntent(
        intent = "ADD_UDHAAR",
        customerName = matchedCustomerName ?: extractUnknownNameBeforeKo(normalized),
        localityHint = matchedLocality,
        phoneHint = phoneHint,
        amount = amount,
      )
    }

    // Check Customer Balance intent
    val isBalanceQuery =
      (lower.contains("baaki") || lower.contains("baki") || lower.contains("balance") || lower.contains("hisaab") || lower.contains("hisab") || lower.contains("kitna udhaar") || lower.contains("kitna udhar")) &&
        amount == null
    if (isBalanceQuery) {
      return ParsedIntent(
        intent = "CHECK_BALANCE",
        customerName = matchedCustomerName,
        localityHint = matchedLocality,
        phoneHint = phoneHint,
      )
    }

    return ParsedIntent(intent = "UNKNOWN")
  }

  private fun detectCustomerName(lower: String, customers: List<CustomerEntity>): String? {
    // Prefer full name match first
    val fullMatch = customers.firstOrNull { lower.contains(it.name.lowercase()) }
    if (fullMatch != null) return fullMatch.name
    // Then match distinct first names
    val firstMatch =
      customers.firstOrNull { c ->
        val first = c.name.lowercase().substringBefore(" ")
        first.length >= 3 && Regex("\\b${Regex.escape(first)}\\b").containsMatchIn(lower)
      }
    return firstMatch?.name
  }

  private fun extractUnknownNameBeforeKo(text: String): String? {
    val match = Regex("^([A-Za-z]+(?:\\s+[A-Za-z]+)?)\\s+(?:ko|ka|ke|ne)\\b", RegexOption.IGNORE_CASE).find(text.trim())
    return match?.groupValues?.getOrNull(1)?.trim()
  }

  private fun normalizeHindiDevanagari(input: String): String {
    return input
      .replace("राहुल शर्मा", "Rahul Sharma")
      .replace("राहुल", "Rahul")
      .replace("प्रिया वर्मा", "Priya Verma")
      .replace("प्रिया", "Priya")
      .replace("सुरेश गुप्ता", "Suresh Gupta")
      .replace("सुरेश", "Suresh")
      .replace("मीना देवी", "Meena Devi")
      .replace("अनिल यादव", "Anil Yadav")
      .replace("रमेश तिवारी", "Ramesh Tiwari")
      .replace("गांधी रोड", "Gandhi Road")
      .replace("स्टेशन रोड", "Station Road")
      .replace("मैगी", "Maggi")
      .replace("नमक", "Tata Salt")
      .replace("आटा", "Atta")
      .replace("तेल", "Oil")
      .replace("दूध", "Milk")
      .replace("चाय", "Tea")
      .replace("उधार", "udhaar")
      .replace("जमा", "jama")
      .replace("सेल", "sale")
      .replace("बिक्री", "sale")
      .replace("स्टॉक", "stock")
      .replace("बचा", "bacha")
      .replace("आज", "aaj")
      .replace("कितनी", "kitni")
      .replace("कितना", "kitna")
      .replace("रुपये", "rupaye")
      .replace("रुपए", "rupaye")
      .replace("बाकी", "baaki")
      .replace("को", "ko")
      .replace("ने", "ne")
  }

  private fun extractAmount(text: String): Double? {
    val lower = text.lowercase().replace(",", "")
    // Pick the LAST currency-like number if user says "5000 nahi 500 rupaye"
    val allNums = Regex("\\b(\\d+(?:\\.\\d{1,2})?)\\b").findAll(lower).mapNotNull { it.groupValues[1].toDoubleOrNull() }.toList()
    // Exclude 10-digit phone numbers
    val filteredNums = allNums.filter { it < 1_000_000.0 }
    if (filteredNums.isNotEmpty()) {
      return filteredNums.last()
    }
    // Spoken Hindi number phrases
    val wordMap =
      listOf(
        "do hazaar" to 2000.0,
        "ek hazaar" to 1000.0,
        "hazaar" to 1000.0,
        "hazar" to 1000.0,
        "paanch sau" to 500.0,
        "panch sau" to 500.0,
        "chaar sau" to 400.0,
        "char sau" to 400.0,
        "teen sau" to 300.0,
        "dhai sau" to 250.0,
        "do sau" to 200.0,
        "dedh sau" to 150.0,
        "ek sau" to 100.0,
        "sau" to 100.0,
        "pachaas" to 50.0,
        "pachas" to 50.0,
      )
    return wordMap.firstOrNull { (phrase, _) -> lower.contains(phrase) }?.second
  }

  private fun formatRupees(amount: Double): String {
    val intVal = amount.toLong()
    val s = intVal.toString()
    if (s.length <= 3) return "₹$s"
    val last3 = s.takeLast(3)
    val rest = s.dropLast(3)
    val grouped = rest.reversed().chunked(2).joinToString(",").reversed()
    return "₹$grouped,$last3"
  }
}
