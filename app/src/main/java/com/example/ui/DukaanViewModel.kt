package com.example.ui

import android.app.Application
import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.ai.DisambiguationRequest
import com.example.ai.DukaanVoiceEngine
import com.example.ai.PendingConfirmation
import com.example.ai.VoiceEngineResponse
import com.example.ai.VoiceMessage
import com.example.ai.WorkflowStage
import com.example.data.local.CustomerEntity
import com.example.data.local.DukaanDatabase
import com.example.data.local.KhataTransactionEntity
import com.example.data.local.PendingOperationEntity
import com.example.data.local.ProductEntity
import com.example.data.local.SaleEntity
import com.example.data.repository.DailySalesSummary
import com.example.data.repository.DayChartPoint
import com.example.data.repository.DukaanRepository
import com.example.voice.AndroidVoiceManager
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class AppLanguage(val label: String, val localeTag: String) {
  HINDI("हिंदी", "hi-IN"),
  ENGLISH("English", "en-IN"),
  HINGLISH("Hinglish", "en-IN"),
  MARATHI("मराठी", "mr-IN"),
  PUNJABI("ਪੰਜਾਬੀ", "pa-IN"),
  BHOJPURI("भोजपुरी", "hi-IN"),
  TAMIL("தமிழ்", "ta-IN"),
  TELUGU("తెలుగు", "te-IN"),
}


data class VoiceUiState(
  val isAssistantOpen: Boolean = false,
  val isListening: Boolean = false,
  val isProcessing: Boolean = false,
  val partialTranscript: String = "",
  val audioLevel: Float = 0f,
  val messages: List<VoiceMessage> = emptyList(),
  val activeDisambiguation: DisambiguationRequest? = null,
  val activeConfirmation: PendingConfirmation? = null,
  val workflowStage: WorkflowStage = WorkflowStage.IDLE,
  val showManualInputFallback: Boolean = false,
  val noiseRetryCount: Int = 0,
  val ttsEnabled: Boolean = true,
  val language: AppLanguage = AppLanguage.HINGLISH,
  val infoBanner: String? = null,
)

data class SimulatedCallState(
  val isActive: Boolean = false,
  val isMuted: Boolean = false,
  val isSpeakerOn: Boolean = true,
  val elapsedSeconds: Int = 0,
  val statusLabel: String = "Connected · DukaanMitra AI",
  val lastCaption: String = DukaanVoiceEngine.GREETING_HINGLISH,
)

class DukaanViewModel(application: Application) : AndroidViewModel(application) {
  private val db = DukaanDatabase.getInstance(application)
  val repository = DukaanRepository(db)
  private val voiceEngine = DukaanVoiceEngine(repository)

  private var voiceManager: AndroidVoiceManager? = null

  private val _voiceState = MutableStateFlow(VoiceUiState())
  val voiceState: StateFlow<VoiceUiState> = _voiceState.asStateFlow()

  private val _callState = MutableStateFlow(SimulatedCallState())
  val callState: StateFlow<SimulatedCallState> = _callState.asStateFlow()

  private val _simulatedOffline = MutableStateFlow(false)
  val simulatedOffline: StateFlow<Boolean> = _simulatedOffline.asStateFlow()

  private val _snackbarMessage = MutableStateFlow<String?>(null)
  val snackbarMessage: StateFlow<String?> = _snackbarMessage.asStateFlow()

  val customers: StateFlow<List<CustomerEntity>> =
    repository
      .observeCustomers()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val totalUdhaar: StateFlow<Double> =
    repository
      .observeTotalUdhaar()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0.0)

  val todayPayments: StateFlow<Double> =
    repository
      .observeTodayPayments()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), 0.0)

  val products: StateFlow<List<ProductEntity>> =
    repository
      .observeProducts()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val lowStockProducts: StateFlow<List<ProductEntity>> =
    repository
      .observeLowStockProducts()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val todaySalesSummary: StateFlow<DailySalesSummary> =
    repository
      .observeTodaySalesSummary()
      .stateIn(
        viewModelScope,
        SharingStarted.WhileSubscribed(5000),
        DailySalesSummary(0.0, 0.0, 0.0, 0.0, 0),
      )

  val sevenDayChart: StateFlow<List<DayChartPoint>> =
    repository
      .observeSevenDaySalesChart()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val allSales: StateFlow<List<SaleEntity>> =
    repository
      .observeAllSales()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val businessInsights: StateFlow<List<String>> =
    repository
      .observeBusinessInsights()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  val pendingOperations: StateFlow<List<PendingOperationEntity>> =
    repository
      .observePendingOperations()
      .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

  init {
    viewModelScope.launch { repository.ensureSeeded() }
    initVoiceManager(application)
  }

  private fun initVoiceManager(context: Context) {
    voiceManager =
      AndroidVoiceManager(
        context = context,
        onPartialResult = { partial ->
          _voiceState.update { it.copy(partialTranscript = partial) }
        },
        onFinalResult = { spoken ->
          _voiceState.update { it.copy(partialTranscript = "", isListening = false) }
          submitUserUtterance(spoken, source = if (_callState.value.isActive) "CALL" else "VOICE")
        },
        onNoisyOrUnclear = {
          triggerNoisyAudioScenario()
        },
        onListeningChanged = { listening ->
          _voiceState.update { it.copy(isListening = listening) }
        },
        onRmsChanged = { rms ->
          _voiceState.update { it.copy(audioLevel = rms) }
        },
        onUnavailable = { msg ->
          _voiceState.update {
            it.copy(
              isListening = false,
              showManualInputFallback = true,
              infoBanner = msg,
            )
          }
        },
      )
  }

  fun isCurrentlyOffline(): Boolean {
    if (_simulatedOffline.value) return true
    return try {
      val cm =
        getApplication<Application>().getSystemService(Context.CONNECTIVITY_SERVICE)
          as ConnectivityManager
      val net = cm.activeNetwork ?: return false
      val caps = cm.getNetworkCapabilities(net) ?: return false
      !caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
    } catch (_: Exception) {
      false
    }
  }

  fun toggleSimulatedOffline() {
    val next = !_simulatedOffline.value
    _simulatedOffline.value = next
    if (!next) {
      syncOfflineQueue()
    } else {
      showSnackbar("Offline Mode ON — ab entries safely sync queue mein save hongi.")
    }
  }

  fun syncOfflineQueue() {
    if (_simulatedOffline.value) {
      showSnackbar("Pehle Online Mode chalu karein, phir sync karein.")
      return
    }
    viewModelScope.launch {
      val count = repository.syncPendingOperations()
      if (count > 0) {
        showSnackbar("$count pending entries bina duplicate ke safely sync ho gayin!")
      } else {
        showSnackbar("Sabhi entries pehle se synced hain.")
      }
    }
  }

  fun setLanguage(lang: AppLanguage) {
    _voiceState.update { it.copy(language = lang) }
    voiceManager?.setLanguageMode(lang.localeTag)
  }

  fun toggleTts() {
    val next = !_voiceState.value.ttsEnabled
    _voiceState.update { it.copy(ttsEnabled = next) }
    voiceManager?.ttsEnabled = next
    if (!next) voiceManager?.stopSpeaking()
  }

  fun openVoiceAssistant(startFresh: Boolean = false) {
    val existing = _voiceState.value.messages
    if (startFresh || existing.isEmpty()) {
      voiceEngine.resetSession()
      val greeting =
        when (_voiceState.value.language) {
          AppLanguage.HINDI -> DukaanVoiceEngine.GREETING_HINDI
          AppLanguage.ENGLISH -> DukaanVoiceEngine.GREETING_ENGLISH
          AppLanguage.HINGLISH -> DukaanVoiceEngine.GREETING_HINGLISH
        }
      _voiceState.update {
        it.copy(
          isAssistantOpen = true,
          messages = listOf(VoiceMessage(isUser = false, text = greeting)),
          activeDisambiguation = null,
          activeConfirmation = null,
          workflowStage = WorkflowStage.IDLE,
          showManualInputFallback = false,
          noiseRetryCount = 0,
          infoBanner = null,
        )
      }
      voiceManager?.speak(greeting)
    } else {
      _voiceState.update { it.copy(isAssistantOpen = true, infoBanner = null) }
    }
  }

  fun closeVoiceAssistant() {
    voiceManager?.stopListening()
    voiceManager?.stopSpeaking()
    _voiceState.update { it.copy(isAssistantOpen = false, isListening = false) }
  }

  fun startMicListening() {
    if (!_voiceState.value.isAssistantOpen && !_callState.value.isActive) {
      openVoiceAssistant(startFresh = false)
    }
    _voiceState.update { it.copy(infoBanner = null, partialTranscript = "") }
    voiceManager?.startListening(_voiceState.value.language.localeTag)
  }

  fun stopMicListening() {
    voiceManager?.stopListening()
  }

  fun submitUserUtterance(text: String, source: String = "VOICE") {
    val clean = text.trim()
    if (clean.isEmpty()) return

    if (!_voiceState.value.isAssistantOpen && !_callState.value.isActive) {
      openVoiceAssistant(startFresh = false)
    }

    _voiceState.update {
      it.copy(
        isProcessing = true,
        workflowStage = WorkflowStage.UNDERSTAND,
        messages = it.messages + VoiceMessage(isUser = true, text = clean),
        infoBanner = null,
      )
    }

    viewModelScope.launch {
      val response = voiceEngine.processUtterance(clean, isOffline = isCurrentlyOffline(), source = source)
      applyEngineResponse(response)
    }
  }

  fun selectDisambiguatedCustomer(customer: CustomerEntity) {
    _voiceState.update {
      it.copy(
        isProcessing = true,
        messages =
          it.messages +
            VoiceMessage(isUser = true, text = "${customer.name} — ${customer.locality}"),
      )
    }
    viewModelScope.launch {
      val response = voiceEngine.selectDisambiguatedCustomer(customer)
      applyEngineResponse(response)
    }
  }

  fun confirmPendingVoiceAction() {
    _voiceState.update {
      it.copy(
        isProcessing = true,
        workflowStage = WorkflowStage.SAVE,
        messages = it.messages + VoiceMessage(isUser = true, text = "Haan, save kar do."),
      )
    }
    viewModelScope.launch {
      val source = if (_callState.value.isActive) "CALL" else "VOICE"
      val response = voiceEngine.confirmPendingAction(isOffline = isCurrentlyOffline(), source = source)
      applyEngineResponse(response)
    }
  }

  fun correctPendingVoiceAmount(newAmount: Double) {
    _voiceState.update {
      it.copy(
        messages =
          it.messages +
            VoiceMessage(isUser = true, text = "Nahi, sahi amount ₹${newAmount.toInt()} hai."),
      )
    }
    val response = voiceEngine.correctPendingAmount(newAmount)
    applyEngineResponse(response)
  }

  fun cancelPendingVoiceAction() {
    _voiceState.update {
      it.copy(messages = it.messages + VoiceMessage(isUser = true, text = "Nahi, cancel kar do."))
    }
    val response = voiceEngine.cancelPendingAction()
    applyEngineResponse(response)
  }

  fun triggerNoisyAudioScenario() {
    if (!_voiceState.value.isAssistantOpen && !_callState.value.isActive) {
      openVoiceAssistant(startFresh = false)
    }
    _voiceState.update {
      it.copy(
        messages =
          it.messages +
            VoiceMessage(isUser = true, text = "[Background Traffic / Shop Noise Detected]", isWarning = true),
      )
    }
    val response = voiceEngine.handleNoisyAudio()
    applyEngineResponse(response)
  }

  fun toggleManualInputFallback() {
    _voiceState.update { it.copy(showManualInputFallback = !it.showManualInputFallback) }
  }

  private fun applyEngineResponse(response: VoiceEngineResponse) {
    val newMessages = mutableListOf<VoiceMessage>()
    newMessages.add(
      VoiceMessage(
        isUser = false,
        text = response.replyText,
        richCard = response.richCard,
        isWarning = response.isWarning,
      )
    )
    if (!response.followUpPrompt.isNullOrBlank()) {
      newMessages.add(VoiceMessage(isUser = false, text = response.followUpPrompt))
    }

    _voiceState.update { state ->
      state.copy(
        isProcessing = false,
        messages = state.messages + newMessages,
        activeDisambiguation = response.disambiguation,
        activeConfirmation = response.confirmation,
        workflowStage = response.workflowStage,
        showManualInputFallback =
          state.showManualInputFallback || response.requireManualTextFallback,
        noiseRetryCount = voiceEngine.noiseRetryCount,
      )
    }

    val speakText =
      if (!response.followUpPrompt.isNullOrBlank()) {
        "${response.replyText} ${response.followUpPrompt}"
      } else {
        response.replyText
      }

    if (_callState.value.isActive) {
      _callState.update { it.copy(lastCaption = speakText) }
      if (!_callState.value.isMuted) {
        voiceManager?.speak(speakText)
      }
    } else {
      voiceManager?.speak(speakText)
    }
  }

  // ---- Simulated Phone Call Mode ("DukaanMitra Call") ----
  fun startSimulatedCall() {
    voiceEngine.resetSession()
    val greeting = DukaanVoiceEngine.GREETING_HINGLISH
    _voiceState.update {
      it.copy(
        isAssistantOpen = false,
        messages = listOf(VoiceMessage(isUser = false, text = greeting)),
        activeDisambiguation = null,
        activeConfirmation = null,
        workflowStage = WorkflowStage.IDLE,
      )
    }
    _callState.value =
      SimulatedCallState(
        isActive = true,
        elapsedSeconds = 0,
        statusLabel = "Connected · DukaanMitra AI Partner",
        lastCaption = greeting,
      )
    voiceManager?.speak(greeting)
    viewModelScope.launch {
      while (_callState.value.isActive) {
        delay(1000)
        _callState.update { it.copy(elapsedSeconds = it.elapsedSeconds + 1) }
      }
    }
  }

  fun toggleCallMute() {
    _callState.update { it.copy(isMuted = !it.isMuted) }
    if (_callState.value.isMuted) voiceManager?.stopSpeaking()
  }

  fun toggleCallSpeaker() {
    _callState.update { it.copy(isSpeakerOn = !it.isSpeakerOn) }
  }

  fun endSimulatedCall() {
    voiceManager?.stopListening()
    voiceManager?.stopSpeaking()
    _callState.update { it.copy(isActive = false) }
    showSnackbar("DukaanMitra call samapt hui. Sabhi confirmed entries sync ho chuki hain.")
  }

  // ---- Direct Module Actions (Khata, Customers, Inventory, Sales) ----
  fun observeCustomer(id: Long): Flow<CustomerEntity?> = repository.observeCustomerById(id)

  fun observeCustomerTransactions(customerId: Long): Flow<List<KhataTransactionEntity>> =
    repository.observeTransactionsForCustomer(customerId)

  fun addCustomer(
    name: String,
    locality: String,
    phone: String,
    initialBalance: Double,
    onResult: (Result<CustomerEntity>) -> Unit,
  ) {
    viewModelScope.launch {
      val result = repository.addCustomer(name, locality, phone, initialBalance)
      result
        .onSuccess { showSnackbar("${it.name} (${it.locality}) khata mein jud gaye!") }
        .onFailure { showSnackbar(it.message ?: "Customer add nahi ho saka.") }
      onResult(result)
    }
  }

  fun updateCustomer(
    customerId: Long,
    name: String,
    locality: String,
    phone: String,
    onResult: (Result<CustomerEntity>) -> Unit,
  ) {
    viewModelScope.launch {
      val result = repository.updateCustomer(customerId, name, locality, phone)
      result
        .onSuccess { showSnackbar("${it.name} (${it.locality}) ki jankari update ho gayi!") }
        .onFailure { showSnackbar(it.message ?: "Customer details update nahi ho sake.") }
      onResult(result)
    }
  }

  fun deleteCustomer(
    customerId: Long,
    onResult: (Result<CustomerEntity>) -> Unit,
  ) {
    viewModelScope.launch {
      val result = repository.deleteCustomer(customerId)
      result
        .onSuccess { showSnackbar("${it.name} (${it.locality}) ka khata delete kar diya gaya.") }
        .onFailure { showSnackbar(it.message ?: "Customer delete nahi ho saka.") }
      onResult(result)
    }
  }

  fun recordManualKhataTx(
    customerId: Long,
    type: String,
    amount: Double,
    note: String,
    onDone: (String) -> Unit,
  ) {
    viewModelScope.launch {
      val res =
        repository.recordKhataTransaction(
          customerId = customerId,
          type = type,
          amount = amount,
          note = note,
          source = "MANUAL",
          isOffline = isCurrentlyOffline(),
        )
      showSnackbar(res.message)
      onDone(res.message)
    }
  }

  fun addProduct(
    name: String,
    hindiAliases: String,
    category: String,
    quantity: Int,
    unit: String,
    minThreshold: Int,
    pricePerUnit: Double,
    onResult: (Result<ProductEntity>) -> Unit,
  ) {
    viewModelScope.launch {
      val res =
        repository.addProduct(name, hindiAliases, category, quantity, unit, minThreshold, pricePerUnit)
      res
        .onSuccess { showSnackbar("${it.name} stock list mein add ho gaya!") }
        .onFailure { showSnackbar(it.message ?: "Product add nahi ho saka.") }
      onResult(res)
    }
  }

  fun updateProductStockManual(
    productId: Long,
    newQuantity: Int,
    newThreshold: Int,
    onDone: () -> Unit,
  ) {
    viewModelScope.launch {
      val res =
        repository.updateProductStock(
          productId = productId,
          newQuantity = newQuantity,
          newMinThreshold = newThreshold,
          isOffline = isCurrentlyOffline(),
        )
      showSnackbar(res.message)
      onDone()
    }
  }

  fun recordManualSale(
    amount: Double,
    paymentMode: String,
    customerName: String,
    itemsSummary: String,
    onDone: () -> Unit,
  ) {
    viewModelScope.launch {
      val res =
        repository.recordSale(
          amount = amount,
          paymentMode = paymentMode,
          customerName = customerName,
          itemsSummary = itemsSummary,
          source = "MANUAL",
          isOffline = isCurrentlyOffline(),
        )
      showSnackbar(res.message)
      onDone()
    }
  }

  fun showSnackbar(msg: String) {
    _snackbarMessage.value = msg
  }

  fun clearSnackbar() {
    _snackbarMessage.value = null
  }

  override fun onCleared() {
    super.onCleared()
    voiceManager?.release()
  }
}
