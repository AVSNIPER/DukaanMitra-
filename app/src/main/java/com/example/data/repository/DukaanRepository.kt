package com.example.data.repository

import androidx.room.withTransaction
import com.example.data.local.CustomerEntity
import com.example.data.local.DatabaseSeeder
import com.example.data.local.DukaanDatabase
import com.example.data.local.KhataTransactionEntity
import com.example.data.local.PendingOperationEntity
import com.example.data.local.ProductEntity
import com.example.data.local.SaleEntity
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale
import java.util.UUID
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.combine
import kotlinx.coroutines.flow.map
import org.json.JSONObject

data class DailySalesSummary(
  val totalAmount: Double,
  val cashAmount: Double,
  val upiAmount: Double,
  val udhaarAmount: Double,
  val billCount: Int,
)

data class DayChartPoint(
  val dayLabel: String,
  val dateLabel: String,
  val totalAmount: Double,
  val isToday: Boolean,
)

data class VerifiedTxResult(
  val success: Boolean,
  val queuedOffline: Boolean = false,
  val duplicateSkipped: Boolean = false,
  val message: String,
  val newBalance: Double? = null,
  val newStock: Int? = null,
)

class DukaanRepository(private val db: DukaanDatabase) {
  private val customerDao = db.customerDao()
  private val txDao = db.khataTransactionDao()
  private val productDao = db.productDao()
  private val saleDao = db.saleDao()
  private val pendingDao = db.pendingOperationDao()

  suspend fun ensureSeeded() {
    DatabaseSeeder.seedIfEmpty(db)
  }

  fun observeCustomers(): Flow<List<CustomerEntity>> = customerDao.observeAllCustomers()

  fun observeCustomerById(id: Long): Flow<CustomerEntity?> = customerDao.observeCustomerById(id)

  fun observeTotalUdhaar(): Flow<Double> = customerDao.observeTotalUdhaar()

  fun observeTransactionsForCustomer(customerId: Long): Flow<List<KhataTransactionEntity>> =
    txDao.observeTransactionsForCustomer(customerId)

  fun observeRecentTransactions(limit: Int = 25): Flow<List<KhataTransactionEntity>> =
    txDao.observeRecentTransactions(limit)

  fun observeTodayPayments(): Flow<Double> = txDao.observeTodayPayments(startOfTodayMs())

  fun observeProducts(): Flow<List<ProductEntity>> = productDao.observeAllProducts()

  fun observeLowStockProducts(): Flow<List<ProductEntity>> = productDao.observeLowStockProducts()

  fun observeAllSales(): Flow<List<SaleEntity>> = saleDao.observeAllSales()

  fun observePendingOperations(): Flow<List<PendingOperationEntity>> =
    pendingDao.observePendingOperations()

  fun observeTodaySalesSummary(): Flow<DailySalesSummary> {
    val start = startOfTodayMs()
    val end = endOfTodayMs()
    return saleDao.observeSalesInRange(start, end).map { sales ->
      DailySalesSummary(
        totalAmount = sales.sumOf { it.amount },
        cashAmount = sales.filter { it.paymentMode == "CASH" }.sumOf { it.amount },
        upiAmount = sales.filter { it.paymentMode == "UPI" }.sumOf { it.amount },
        udhaarAmount = sales.filter { it.paymentMode == "UDHAAR" }.sumOf { it.amount },
        billCount = sales.size,
      )
    }
  }

  fun observeSevenDaySalesChart(): Flow<List<DayChartPoint>> {
    return saleDao.observeAllSales().map { allSales ->
      val dayFmt = SimpleDateFormat("EEE", Locale.ENGLISH)
      val dateFmt = SimpleDateFormat("d MMM", Locale.ENGLISH)
      val points = mutableListOf<DayChartPoint>()
      for (daysAgo in 6 downTo 0) {
        val start = startOfDaysAgoMs(daysAgo)
        val end = start + 24L * 60L * 60L * 1000L - 1L
        val total = allSales.filter { it.timestamp in start..end }.sumOf { it.amount }
        val date = Date(start)
        points.add(
          DayChartPoint(
            dayLabel = if (daysAgo == 0) "Today" else dayFmt.format(date),
            dateLabel = dateFmt.format(date),
            totalAmount = total,
            isToday = daysAgo == 0,
          )
        )
      }
      points
    }
  }

  fun observeBusinessInsights(): Flow<List<String>> {
    return combine(
      observeTodaySalesSummary(),
      observeSevenDaySalesChart(),
      observeCustomers(),
      observeLowStockProducts(),
    ) { todaySummary, chart, customers, lowStock ->
      val insights = mutableListOf<String>()
      val pastSixDays = chart.filter { !it.isToday }
      val avgPast = if (pastSixDays.isNotEmpty()) pastSixDays.map { it.totalAmount }.average() else 0.0
      if (avgPast > 0.0) {
        val diffPct = (((todaySummary.totalAmount - avgPast) / avgPast) * 100).toInt()
        if (diffPct >= 0) {
          insights.add(
            "Aaj ki sale pichle 6 din ke average (₹${avgPast.toInt()}) se ${diffPct}% zyada hai."
          )
        } else {
          insights.add(
            "Aaj ki sale 6-din ke average (₹${avgPast.toInt()}) se ${-diffPct}% kam hai — shaam ke rush mein badh sakti hai."
          )
        }
      }
      if (todaySummary.totalAmount > 0) {
        val upiPct = ((todaySummary.upiAmount / todaySummary.totalAmount) * 100).toInt()
        val cashPct = 100 - upiPct
        insights.add("Aaj ${cashPct}% Cash aur ${upiPct}% UPI se payment aaya hai.")
      }
      val topDebtor = customers.maxByOrNull { it.balance }
      if (topDebtor != null && topDebtor.balance > 0) {
        insights.add(
          "Sabse zyada udhaar ${topDebtor.name} (${topDebtor.locality}) par hai: ₹${topDebtor.balance.toInt()}. WhatsApp reminder bhej sakte hain."
        )
      }
      if (lowStock.isNotEmpty()) {
        val names = lowStock.take(3).joinToString(", ") { it.name.substringBefore(" (") }
        insights.add("${lowStock.size} items kam stock mein hain ($names) — distributor ko order dein.")
      }
      insights
    }
  }

  suspend fun getAllCustomers(): List<CustomerEntity> = customerDao.getAllCustomers()

  suspend fun getCustomerById(id: Long): CustomerEntity? = customerDao.getCustomerById(id)

  suspend fun findMatchingCustomers(nameQuery: String): List<CustomerEntity> {
    val clean = nameQuery.trim().lowercase()
    if (clean.isEmpty()) return emptyList()
    val all = customerDao.getAllCustomers()
    // Exact full-name match first
    val exact = all.filter { it.name.lowercase() == clean }
    if (exact.isNotEmpty()) return exact
    // Partial match on name or first name or locality
    return all.filter { customer ->
      val fullName = customer.name.lowercase()
      val tokens = clean.split(" ").filter { it.length >= 2 }
      fullName.contains(clean) ||
        clean.contains(fullName) ||
        (tokens.isNotEmpty() && tokens.all { token ->
          fullName.contains(token) || customer.locality.lowercase().contains(token)
        }) ||
        fullName.split(" ").any { part -> part == clean }
    }
  }

  suspend fun addCustomer(
    name: String,
    locality: String,
    phone: String,
    initialBalance: Double = 0.0,
  ): Result<CustomerEntity> {
    val cleanName = name.trim()
    val cleanLocality = locality.trim()
    val cleanPhone = phone.filter { it.isDigit() }

    if (cleanName.length < 2) {
      return Result.failure(IllegalArgumentException("Customer ka sahi naam daalein."))
    }
    if (cleanLocality.length < 2) {
      return Result.failure(
        IllegalArgumentException("Duplicate se bachne ke liye mohalla/locality zaroori hai.")
      )
    }
    if (cleanPhone.length != 10) {
      return Result.failure(IllegalArgumentException("10 digit ka valid mobile number daalein."))
    }
    if (initialBalance < 0) {
      return Result.failure(IllegalArgumentException("Shuruati balance negative nahi ho sakta."))
    }

    val existingPhone = customerDao.findByPhone(cleanPhone)
    if (existingPhone != null) {
      return Result.failure(
        IllegalStateException(
          "Yeh phone number pehle se ${existingPhone.name} (${existingPhone.locality}) ke naam par registered hai."
        )
      )
    }

    val sameNameLocality =
      customerDao.getAllCustomers().firstOrNull {
        it.name.equals(cleanName, ignoreCase = true) &&
          it.locality.equals(cleanLocality, ignoreCase = true)
      }
    if (sameNameLocality != null) {
      return Result.failure(
        IllegalStateException(
          "$cleanName ($cleanLocality) pehle se khata mein maujood hain (${sameNameLocality.phone})."
        )
      )
    }

    val now = System.currentTimeMillis()
    val count = customerDao.countCustomers() + 101
    val entity =
      CustomerEntity(
        customerCode = "CUST-$count",
        name = cleanName,
        locality = cleanLocality,
        phone = cleanPhone,
        balance = initialBalance,
        createdAt = now,
        updatedAt = now,
      )
    val id = customerDao.insertCustomer(entity)
    if (initialBalance > 0) {
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = "init-${UUID.randomUUID()}",
          customerId = id,
          type = "UDHAAR",
          amount = initialBalance,
          note = "Opening balance",
          source = "MANUAL",
          confirmationStatus = "CONFIRMED",
          balanceAfter = initialBalance,
          timestamp = now,
        )
      )
    }
    return Result.success(entity.copy(id = id))
  }

  suspend fun updateCustomer(
    customerId: Long,
    name: String,
    locality: String,
    phone: String,
  ): Result<CustomerEntity> {
    val existing =
      customerDao.getCustomerById(customerId)
        ?: return Result.failure(IllegalArgumentException("Customer database mein nahi mila."))

    val cleanName = name.trim()
    val cleanLocality = locality.trim()
    val cleanPhone = phone.filter { it.isDigit() }

    if (cleanName.length < 2) {
      return Result.failure(IllegalArgumentException("Customer ka sahi naam daalein."))
    }
    if (cleanLocality.length < 2) {
      return Result.failure(
        IllegalArgumentException("Address / Mohalla (Locality) sahi se daalein.")
      )
    }
    if (cleanPhone.length != 10) {
      return Result.failure(IllegalArgumentException("10 digit ka valid mobile number daalein."))
    }

    val existingPhone = customerDao.findByPhone(cleanPhone)
    if (existingPhone != null && existingPhone.id != customerId) {
      return Result.failure(
        IllegalStateException(
          "Yeh phone number pehle se ${existingPhone.name} (${existingPhone.locality}) ke naam par registered hai."
        )
      )
    }

    val sameNameLocality =
      customerDao.getAllCustomers().firstOrNull {
        it.id != customerId &&
          it.name.equals(cleanName, ignoreCase = true) &&
          it.locality.equals(cleanLocality, ignoreCase = true)
      }
    if (sameNameLocality != null) {
      return Result.failure(
        IllegalStateException(
          "$cleanName ($cleanLocality) pehle se khata mein maujood hain (${sameNameLocality.phone})."
        )
      )
    }

    val updated =
      existing.copy(
        name = cleanName,
        locality = cleanLocality,
        phone = cleanPhone,
        updatedAt = System.currentTimeMillis(),
      )
    customerDao.updateCustomer(updated)
    return Result.success(updated)
  }

  suspend fun deleteCustomer(customerId: Long): Result<CustomerEntity> {
    val existing =
      customerDao.getCustomerById(customerId)
        ?: return Result.failure(IllegalArgumentException("Customer database mein nahi mila."))
    db.withTransaction {
      txDao.deleteTransactionsForCustomer(customerId)
      customerDao.deleteCustomerById(customerId)
    }
    return Result.success(existing)
  }

  /**
   * Executes confirmed Udhaar or Payment with idempotency protection (operationUuid).
   * If offline, queues into pending_operations without duplicate risk.
   */
  suspend fun recordKhataTransaction(
    customerId: Long,
    type: String, // "UDHAAR" or "PAYMENT"
    amount: Double,
    note: String,
    source: String,
    isOffline: Boolean,
    operationUuid: String = UUID.randomUUID().toString(),
  ): VerifiedTxResult {
    if (amount <= 0.0 || amount > 500000.0) {
      return VerifiedTxResult(false, message = "Amount ₹1 se ₹5,00,000 ke beech hona chahiye.")
    }

    val customer =
      customerDao.getCustomerById(customerId)
        ?: return VerifiedTxResult(false, message = "Customer database mein nahi mila.")

    // Duplicate transaction guard
    if (txDao.findByOperationUuid(operationUuid) != null) {
      return VerifiedTxResult(
        success = true,
        duplicateSkipped = true,
        message = "Yeh transaction pehle hi save ho chuka hai (duplicate suraksha).",
        newBalance = customer.balance,
      )
    }

    if (isOffline) {
      val payload =
        JSONObject().apply {
          put("customerId", customerId)
          put("type", type)
          put("amount", amount)
          put("note", note)
          put("source", source)
        }
      val label = if (type == "UDHAAR") "Udhaar" else "Payment"
      val summary = "$label ₹${amount.toInt()} — ${customer.name} (${customer.locality})"
      pendingDao.insertOperation(
        PendingOperationEntity(
          operationUuid = operationUuid,
          operationType = if (type == "UDHAAR") "ADD_UDHAAR" else "RECORD_PAYMENT",
          payloadJson = payload.toString(),
          summary = summary,
          status = "PENDING",
        )
      )
      return VerifiedTxResult(
        success = true,
        queuedOffline = true,
        message =
          "Internet band hai, isliye $summary ko safely queue kar liya gaya hai. Network aate hi bina duplicate ke save ho jayega.",
        newBalance = customer.balance,
      )
    }

    var verifiedBalance = customer.balance
    db.withTransaction {
      val fresh = customerDao.getCustomerById(customerId)!!
      val updatedBalance =
        if (type == "UDHAAR") {
          fresh.balance + amount
        } else {
          (fresh.balance - amount).coerceAtLeast(0.0)
        }
      val now = System.currentTimeMillis()
      customerDao.updateBalance(customerId, updatedBalance, now)
      txDao.insertTransaction(
        KhataTransactionEntity(
          operationUuid = operationUuid,
          customerId = customerId,
          type = type,
          amount = amount,
          note = note.ifBlank { if (type == "UDHAAR") "Kirana udhaar" else "Payment received" },
          source = source,
          confirmationStatus = "CONFIRMED",
          balanceAfter = updatedBalance,
          timestamp = now,
        )
      )
      // Verify read-back from DB
      verifiedBalance = customerDao.getCustomerById(customerId)?.balance ?: updatedBalance
    }

    val msg =
      if (type == "UDHAAR") {
        "Ho gaya! ₹${amount.toInt()} ka udhaar successfully add kar diya. Ab total baaki ₹${verifiedBalance.toInt()} hai."
      } else {
        "Ho gaya! ₹${amount.toInt()} ka payment jama kar diya. Ab total baaki ₹${verifiedBalance.toInt()} hai."
      }
    return VerifiedTxResult(
      success = true,
      message = msg,
      newBalance = verifiedBalance,
    )
  }

  suspend fun getTodaySalesSummary(): DailySalesSummary {
    val sales = saleDao.getSalesInRange(startOfTodayMs(), endOfTodayMs())
    return DailySalesSummary(
      totalAmount = sales.sumOf { it.amount },
      cashAmount = sales.filter { it.paymentMode == "CASH" }.sumOf { it.amount },
      upiAmount = sales.filter { it.paymentMode == "UPI" }.sumOf { it.amount },
      udhaarAmount = sales.filter { it.paymentMode == "UDHAAR" }.sumOf { it.amount },
      billCount = sales.size,
    )
  }

  suspend fun recordSale(
    amount: Double,
    paymentMode: String,
    customerName: String,
    itemsSummary: String,
    source: String,
    isOffline: Boolean,
    operationUuid: String = UUID.randomUUID().toString(),
  ): VerifiedTxResult {
    if (amount <= 0.0 || amount > 500000.0) {
      return VerifiedTxResult(false, message = "Sale amount ₹1 se ₹5,00,000 ke beech hona chahiye.")
    }
    if (saleDao.findByOperationUuid(operationUuid) != null) {
      return VerifiedTxResult(
        success = true,
        duplicateSkipped = true,
        message = "Yeh sale entry pehle hi record ho chuki hai.",
      )
    }
    if (isOffline) {
      val payload =
        JSONObject().apply {
          put("amount", amount)
          put("paymentMode", paymentMode)
          put("customerName", customerName)
          put("itemsSummary", itemsSummary)
          put("source", source)
        }
      pendingDao.insertOperation(
        PendingOperationEntity(
          operationUuid = operationUuid,
          operationType = "ADD_SALE",
          payloadJson = payload.toString(),
          summary = "Sale ₹${amount.toInt()} ($paymentMode)",
          status = "PENDING",
        )
      )
      return VerifiedTxResult(
        success = true,
        queuedOffline = true,
        message =
          "Internet band hai. ₹${amount.toInt()} ki sale safely queue kar li hai, network aate hi sync ho jayegi.",
      )
    }

    saleDao.insertSale(
      SaleEntity(
        operationUuid = operationUuid,
        amount = amount,
        paymentMode = paymentMode,
        customerName = customerName.ifBlank { "Walk-in Customer" },
        itemsSummary = itemsSummary.ifBlank { "Kirana items" },
        source = source,
        confirmationStatus = "CONFIRMED",
        timestamp = System.currentTimeMillis(),
      )
    )
    val updatedToday = getTodaySalesSummary()
    return VerifiedTxResult(
      success = true,
      message =
        "Ho gaya! ₹${amount.toInt()} ($paymentMode) ki sale save ho gayi. Aaj ki total sale ab ₹${updatedToday.totalAmount.toInt()} hai.",
    )
  }

  suspend fun getAllProducts(): List<ProductEntity> = productDao.getAllProducts()

  suspend fun findMatchingProducts(query: String): List<ProductEntity> {
    val clean = query.trim().lowercase()
    if (clean.isEmpty()) return emptyList()
    val all = productDao.getAllProducts()
    return all.filter { product ->
      val aliases = product.hindiAliases.lowercase().split(",").map { it.trim() }
      product.name.lowercase().contains(clean) ||
        clean.contains(product.name.lowercase().substringBefore(" ")) ||
        aliases.any { alias -> alias.isNotEmpty() && (clean.contains(alias) || alias.contains(clean)) }
    }
  }

  suspend fun addProduct(
    name: String,
    hindiAliases: String,
    category: String,
    quantity: Int,
    unit: String,
    minThreshold: Int,
    pricePerUnit: Double,
  ): Result<ProductEntity> {
    if (name.trim().length < 2) {
      return Result.failure(IllegalArgumentException("Product ka sahi naam daalein."))
    }
    if (quantity < 0 || minThreshold < 0 || pricePerUnit <= 0) {
      return Result.failure(IllegalArgumentException("Quantity, threshold aur price valid hone chahiye."))
    }
    val sku = "SKU-${(productDao.countProducts() + 1).toString().padStart(3, '0')}"
    val entity =
      ProductEntity(
        skuCode = sku,
        name = name.trim(),
        hindiAliases = hindiAliases.trim().ifBlank { name.trim().lowercase() },
        category = category.ifBlank { "General Kirana" },
        quantity = quantity,
        unit = unit.ifBlank { "packets" },
        minThreshold = minThreshold,
        pricePerUnit = pricePerUnit,
        updatedAt = System.currentTimeMillis(),
      )
    val id = productDao.insertProduct(entity)
    return Result.success(entity.copy(id = id))
  }

  suspend fun updateProductStock(
    productId: Long,
    newQuantity: Int,
    newMinThreshold: Int? = null,
    isOffline: Boolean = false,
    operationUuid: String = UUID.randomUUID().toString(),
  ): VerifiedTxResult {
    if (newQuantity < 0) {
      return VerifiedTxResult(false, message = "Stock quantity 0 se kam nahi ho sakti.")
    }
    val product =
      productDao.getProductById(productId)
        ?: return VerifiedTxResult(false, message = "Product nahi mila.")

    if (isOffline) {
      val payload =
        JSONObject().apply {
          put("productId", productId)
          put("newQuantity", newQuantity)
          if (newMinThreshold != null) put("newMinThreshold", newMinThreshold)
        }
      pendingDao.insertOperation(
        PendingOperationEntity(
          operationUuid = operationUuid,
          operationType = "UPDATE_STOCK",
          payloadJson = payload.toString(),
          summary = "Stock update: ${product.name} → $newQuantity ${product.unit}",
          status = "PENDING",
        )
      )
      return VerifiedTxResult(
        success = true,
        queuedOffline = true,
        message =
          "Offline mode active hai. ${product.name} ka stock update ($newQuantity ${product.unit}) sync queue mein safe hai.",
        newStock = product.quantity,
      )
    }

    val threshold = newMinThreshold ?: product.minThreshold
    val updated =
      product.copy(
        quantity = newQuantity,
        minThreshold = threshold,
        updatedAt = System.currentTimeMillis(),
      )
    productDao.updateProduct(updated)
    val verified = productDao.getProductById(productId)?.quantity ?: newQuantity
    val lowWarning =
      if (verified <= threshold) {
        " Dhyan dein: Stock kam hai (minimum $threshold ${product.unit} rakhna chahiye)."
      } else {
        ""
      }
    return VerifiedTxResult(
      success = true,
      message =
        "Ho gaya! ${product.name} ka stock update karke $verified ${product.unit} kar diya.$lowWarning",
      newStock = verified,
    )
  }

  /**
   * Safely retries all queued offline operations with UUID idempotency protection.
   */
  suspend fun syncPendingOperations(): Int {
    val pending = pendingDao.getPendingOperations()
    var syncedCount = 0
    for (op in pending) {
      try {
        val json = JSONObject(op.payloadJson)
        val result =
          when (op.operationType) {
            "ADD_UDHAAR", "RECORD_PAYMENT" ->
              recordKhataTransaction(
                customerId = json.getLong("customerId"),
                type = json.getString("type"),
                amount = json.getDouble("amount"),
                note = json.optString("note", "Synced offline entry"),
                source = json.optString("source", "VOICE"),
                isOffline = false,
                operationUuid = op.operationUuid,
              )
            "ADD_SALE" ->
              recordSale(
                amount = json.getDouble("amount"),
                paymentMode = json.getString("paymentMode"),
                customerName = json.optString("customerName", "Walk-in Customer"),
                itemsSummary = json.optString("itemsSummary", "Synced offline sale"),
                source = json.optString("source", "VOICE"),
                isOffline = false,
                operationUuid = op.operationUuid,
              )
            "UPDATE_STOCK" ->
              updateProductStock(
                productId = json.getLong("productId"),
                newQuantity = json.getInt("newQuantity"),
                newMinThreshold =
                  if (json.has("newMinThreshold")) json.getInt("newMinThreshold") else null,
                isOffline = false,
                operationUuid = op.operationUuid,
              )
            else -> VerifiedTxResult(false, message = "Unknown queued op")
          }
        if (result.success) {
          pendingDao.updateStatus(op.id, "SYNCED", op.retryCount + 1)
          syncedCount++
        } else {
          pendingDao.updateStatus(op.id, "FAILED", op.retryCount + 1)
        }
      } catch (_: Exception) {
        pendingDao.updateStatus(op.id, "PENDING", op.retryCount + 1)
      }
    }
    return syncedCount
  }

  private fun startOfTodayMs(): Long = startOfDaysAgoMs(0)

  private fun endOfTodayMs(): Long = startOfTodayMs() + 24L * 60L * 60L * 1000L - 1L

  private fun startOfDaysAgoMs(daysAgo: Int): Long {
    val cal = Calendar.getInstance()
    cal.add(Calendar.DAY_OF_YEAR, -daysAgo)
    cal.set(Calendar.HOUR_OF_DAY, 0)
    cal.set(Calendar.MINUTE, 0)
    cal.set(Calendar.SECOND, 0)
    cal.set(Calendar.MILLISECOND, 0)
    return cal.timeInMillis
  }
}
