package com.example.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.automirrored.rounded.VolumeOff
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.Call
import androidx.compose.material.icons.rounded.CheckCircle
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.CloudDone
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Keyboard
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.MicOff
import androidx.compose.material.icons.rounded.Person
import androidx.compose.material.icons.rounded.PlayArrow
import androidx.compose.material.icons.rounded.Refresh
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.ai.ChatRichCard
import com.example.ai.DisambiguationRequest
import com.example.ai.PendingConfirmation
import com.example.ai.VoiceMessage
import com.example.ai.WorkflowStage
import com.example.data.local.CustomerEntity
import com.example.ui.AppLanguage
import com.example.ui.DukaanViewModel
import com.example.ui.VoiceUiState
import com.example.ui.components.OfflineQueueBanner
import com.example.ui.components.WorkflowStepsStrip
import com.example.ui.components.formatInr
import com.example.ui.components.formatPhoneDisplay
import com.example.ui.theme.ForestTeal
import com.example.ui.theme.ForestTealDark
import com.example.ui.theme.ForestTealSoft
import com.example.ui.theme.InkMuted
import com.example.ui.theme.InkPrimary
import com.example.ui.theme.InkSecondary
import com.example.ui.theme.KiranaBorder
import com.example.ui.theme.KiranaCanvas
import com.example.ui.theme.KiranaSurface
import com.example.ui.theme.KiranaSurfaceMuted
import com.example.ui.theme.SaffronAccent
import com.example.ui.theme.SaffronSoft
import com.example.ui.theme.SemanticAmber
import com.example.ui.theme.SemanticAmberSoft
import com.example.ui.theme.SemanticGreen
import com.example.ui.theme.SemanticGreenSoft
import com.example.ui.theme.SemanticRed
import com.example.ui.theme.SemanticRedSoft
import com.example.ui.theme.TabularAmountLarge
import com.example.ui.theme.TabularAmountMedium
import com.example.ui.theme.TabularAmountSmall

@Composable
fun HomeVoiceScreen(
  viewModel: DukaanViewModel,
  onRequestMicAndListen: () -> Unit,
  onNavigateToTab: (Int) -> Unit,
) {
  val voiceState by viewModel.voiceState.collectAsState()
  val todaySales by viewModel.todaySalesSummary.collectAsState()
  val totalUdhaar by viewModel.totalUdhaar.collectAsState()
  val lowStock by viewModel.lowStockProducts.collectAsState()
  val pendingOps by viewModel.pendingOperations.collectAsState()
  val isOffline by viewModel.simulatedOffline.collectAsState()

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(KiranaCanvas),
    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    // 1. Clean Top Bar
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column {
          Text(
            text = "DukaanMitra",
            style = MaterialTheme.typography.headlineMedium,
            color = ForestTeal,
          )
          Text(
            text = "Registered Dukaan: Amit Kushwaha · Aapka AI Partner",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Row(
          horizontalArrangement = Arrangement.spacedBy(8.dp),
          verticalAlignment = Alignment.CenterVertically,
        ) {
          // Offline test toggle button
          Surface(
            onClick = { viewModel.toggleSimulatedOffline() },
            shape = RoundedCornerShape(10.dp),
            color = if (isOffline) SemanticAmberSoft else KiranaSurface,
            border = BorderStroke(1.dp, if (isOffline) SemanticAmber else KiranaBorder),
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Icon(
                imageVector = if (isOffline) Icons.Rounded.CloudOff else Icons.Rounded.CloudDone,
                contentDescription = "Toggle offline mode",
                tint = if (isOffline) SemanticAmber else ForestTeal,
                modifier = Modifier.size(18.dp),
              )
              Spacer(modifier = Modifier.width(4.dp))
              Text(
                text = if (isOffline) "Offline" else "Online",
                style = MaterialTheme.typography.labelSmall,
                color = if (isOffline) SemanticAmber else ForestTeal,
                fontWeight = FontWeight.SemiBold,
              )
            }
          }

          // Simulated Phone Call button
          Surface(
            onClick = { viewModel.startSimulatedCall() },
            shape = RoundedCornerShape(10.dp),
            color = ForestTeal,
          ) {
            Row(
              modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp),
              verticalAlignment = Alignment.CenterVertically,
            ) {
              Icon(
                imageVector = Icons.Rounded.Call,
                contentDescription = "Call DukaanMitra",
                tint = Color.White,
                modifier = Modifier.size(18.dp),
              )
              Spacer(modifier = Modifier.width(5.dp))
              Text(
                text = "Call",
                style = MaterialTheme.typography.labelMedium,
                color = Color.White,
                fontWeight = FontWeight.SemiBold,
              )
            }
          }
        }
      }
    }

    // Offline warning / Pending sync queue banner
    if (isOffline || pendingOps.isNotEmpty()) {
      item {
        OfflineQueueBanner(
          isOffline = isOffline,
          pendingCount = pendingOps.size,
          onSyncNow = { viewModel.syncOfflineQueue() },
          onGoOnline = { viewModel.toggleSimulatedOffline() },
        )
      }
    }

    // 2. Language Segmented Selector (Hindi / Hinglish / English)
    item {
      Row(
        modifier =
          Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(KiranaSurfaceMuted)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
      ) {
        AppLanguage.entries.forEach { lang ->
          val selected = voiceState.language == lang
          Box(
            modifier =
              Modifier
                .weight(1f)
                .height(40.dp)
                .clip(RoundedCornerShape(9.dp))
                .background(if (selected) KiranaSurface else Color.Transparent)
                .clickable { viewModel.setLanguage(lang) },
            contentAlignment = Alignment.Center,
          ) {
            Text(
              text = lang.label,
              style = MaterialTheme.typography.labelMedium,
              fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
              color = if (selected) ForestTeal else InkSecondary,
              maxLines = 1,
            )
          }
        }
      }
    }

    // 3. Dominant Focal Anchor: Prominent "Speak to DukaanMitra" Hero Card
    item {
      SpeakHeroCard(
        isListening = voiceState.isListening,
        language = voiceState.language,
        onSpeakClick = {
          viewModel.openVoiceAssistant(startFresh = voiceState.messages.isEmpty())
          onRequestMicAndListen()
        },
        onOpenChatClick = { viewModel.openVoiceAssistant(startFresh = false) },
      )
    }

    // 4. Live Synchronized Business Pulse (3 cards linked directly to Room DB)
    item {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
          text = "Aaj Ka Hisaab (Live)",
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
        Row(
          modifier = Modifier.fillMaxWidth(),
          horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
          PulseMetricCard(
            title = "Aaj ki Sale",
            value = formatInr(todaySales.totalAmount),
            subtitle = "${todaySales.billCount} bills",
            accentColor = SemanticGreen,
            onClick = { onNavigateToTab(3) },
            modifier = Modifier.weight(1f),
          )
          PulseMetricCard(
            title = "Total Udhaar",
            value = formatInr(totalUdhaar),
            subtitle = "Baaki vasooli",
            accentColor = SaffronAccent,
            onClick = { onNavigateToTab(1) },
            modifier = Modifier.weight(1f),
          )
          PulseMetricCard(
            title = "Kam Stock",
            value = "${lowStock.size} items",
            subtitle = if (lowStock.isNotEmpty()) "Order dein" else "Sab theek",
            accentColor = if (lowStock.isNotEmpty()) SemanticRed else ForestTeal,
            onClick = { onNavigateToTab(2) },
            modifier = Modifier.weight(1f),
          )
        }
      }
    }

    // 5. Try Voice Commands & Prototype Demonstration Flows
    item {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
          text = "Bol kar dekhein (Quick Voice Demos)",
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
        Text(
          text = "Tap karein ya Mic dabakar khud apni bhasha mein bolein",
          style = MaterialTheme.typography.bodyMedium,
          color = InkSecondary,
        )

        Surface(
          shape = RoundedCornerShape(16.dp),
          color = KiranaSurface,
          border = BorderStroke(1.dp, KiranaBorder),
        ) {
          Column {
            DemoScenarioRow(
              title = "Udhaar Add (Duplicate Name Check)",
              utterance = "\"Rahul Sharma ko 500 rupaye ka udhaar diya.\"",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.submitUserUtterance("Rahul Sharma ko 500 rupaye ka udhaar diya.")
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Check Today's Sales",
              utterance = "\"Aaj kitni sale hui?\"",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.submitUserUtterance("Aaj kitni sale hui?")
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Check Maggi Stock & Low-Stock Alert",
              utterance = "\"Dukaan mein kitna Maggi stock bacha hai?\"",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.submitUserUtterance("Dukaan mein kitna Maggi stock bacha hai?")
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Record Payment (Jama)",
              utterance = "\"Priya Verma ne 300 rupaye jama kiye.\"",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.submitUserUtterance("Priya Verma ne 300 rupaye jama kiye.")
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Incorrect Amount Correction Demo",
              utterance = "\"Meena Devi ko 5000 rupaye ka udhaar diya\" (then correct to ₹500)",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.submitUserUtterance("Meena Devi ko 5000 rupaye ka udhaar diya.")
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Simulated Noisy Audio (2 Retries → Text)",
              utterance = "Test background shor retry aur manual text fallback",
              onRun = {
                viewModel.openVoiceAssistant(startFresh = true)
                viewModel.triggerNoisyAudioScenario()
              },
            )
            HorizontalDivider(color = KiranaBorder)
            DemoScenarioRow(
              title = "Phone Call Mode (DukaanMitra Call)",
              utterance = "Realistic voice call par dukaan ka hisaab karein",
              onRun = { viewModel.startSimulatedCall() },
            )
          }
        }
      }
    }
  }

  // Full-screen Conversational Voice Assistant Modal
  if (voiceState.isAssistantOpen) {
    VoiceAssistantDialog(
      state = voiceState,
      isOffline = isOffline,
      onDismiss = { viewModel.closeVoiceAssistant() },
      onMicClick = {
        if (voiceState.isListening) viewModel.stopMicListening()
        else onRequestMicAndListen()
      },
      onSubmitText = { text -> viewModel.submitUserUtterance(text, source = "VOICE") },
      onSelectCustomer = { customer -> viewModel.selectDisambiguatedCustomer(customer) },
      onConfirmAction = { viewModel.confirmPendingVoiceAction() },
      onCorrectAmount = { amt -> viewModel.correctPendingVoiceAmount(amt) },
      onCancelAction = { viewModel.cancelPendingVoiceAction() },
      onSimulateNoise = { viewModel.triggerNoisyAudioScenario() },
      onToggleTts = { viewModel.toggleTts() },
      onToggleManualInput = { viewModel.toggleManualInputFallback() },
      onNewSession = { viewModel.openVoiceAssistant(startFresh = true) },
      onJumpToDashboard = { tab ->
        viewModel.closeVoiceAssistant()
        onNavigateToTab(tab)
      },
    )
  }
}

@Composable
private fun SpeakHeroCard(
  isListening: Boolean,
  language: AppLanguage,
  onSpeakClick: () -> Unit,
  onOpenChatClick: () -> Unit,
) {
  val infinite = rememberInfiniteTransition(label = "micPulse")
  val pulseScale by
    infinite.animateFloat(
      initialValue = 1.0f,
      targetValue = if (isListening) 1.18f else 1.07f,
      animationSpec =
        infiniteRepeatable(
          animation = tween(durationMillis = if (isListening) 600 else 1500, easing = FastOutSlowInEasing),
          repeatMode = RepeatMode.Reverse,
        ),
      label = "pulseScale",
    )

  Surface(
    shape = RoundedCornerShape(22.dp),
    color = ForestTeal,
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(
      modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 24.dp),
      horizontalAlignment = Alignment.CenterHorizontally,
    ) {
      Text(
        text =
          when (language) {
            AppLanguage.HINDI -> "नमस्ते! आज दुकान के लिए क्या करना है?"
            AppLanguage.ENGLISH -> "Namaste! How can I help your shop today?"
            AppLanguage.HINGLISH -> "Namaste! Aaj dukaan ke liye kya karna hai?"
            AppLanguage.MARATHI -> "नमस्कार! आज दुकानासाठी काय करायचे आहे?"
            AppLanguage.PUNJABI -> "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਅੱਜ ਦੁਕਾਨ ਲਈ ਕੀ ਕਰਨਾ ਹੈ?"
            AppLanguage.BHOJPURI -> "प्रणाम! आज दुकान खातिर का करे के बा?"
            AppLanguage.TAMIL -> "வணக்கம்! இன்று உங்கள் கடைக்கு என்ன செய்ய வேண்டும்?"
            AppLanguage.TELUGU -> "నమస్కారం! ఈరోజు మీ దుకాణం కోసం ఏమి చేయాలి?"
          },
        style = MaterialTheme.typography.titleMedium,
        color = Color.White.copy(alpha = 0.92f),
        textAlign = TextAlign.Center,
      )

      Spacer(modifier = Modifier.height(20.dp))

      // Prominent Microphone Button (large >= 92dp target)
      Box(contentAlignment = Alignment.Center) {
        Box(
          modifier =
            Modifier
              .size(116.dp)
              .scale(pulseScale)
              .clip(CircleShape)
              .background(SaffronAccent.copy(alpha = 0.28f))
        )
        Box(
          modifier =
            Modifier
              .size(94.dp)
              .clip(CircleShape)
              .background(SaffronAccent)
              .clickable(onClick = onSpeakClick),
          contentAlignment = Alignment.Center,
        ) {
          Icon(
            imageVector = if (isListening) Icons.Rounded.GraphicEq else Icons.Rounded.Mic,
            contentDescription = "Speak to DukaanMitra",
            tint = Color.White,
            modifier = Modifier.size(44.dp),
          )
        }
      }

      Spacer(modifier = Modifier.height(16.dp))

      Button(
        onClick = onSpeakClick,
        colors = ButtonDefaults.buttonColors(containerColor = Color.White, contentColor = ForestTealDark),
        shape = RoundedCornerShape(14.dp),
        modifier = Modifier.fillMaxWidth().height(52.dp),
      ) {
        Icon(
          imageVector = Icons.Rounded.Mic,
          contentDescription = null,
          tint = SaffronAccent,
          modifier = Modifier.size(22.dp),
        )
        Spacer(modifier = Modifier.width(8.dp))
        Text(
          text =
            when (language) {
              AppLanguage.HINDI -> "दुकानमित्र से बोलें"
              AppLanguage.MARATHI -> "दुकानमित्रशी बोला"
              AppLanguage.PUNJABI -> "ਦੁਕਾਨਮਿੱਤਰ ਨਾਲ ਬੋਲੋ"
              AppLanguage.BHOJPURI -> "दुकानमित्र से बोलीं"
              AppLanguage.TAMIL -> "DukaanMitra-விடம் பேசுங்கள்"
              AppLanguage.TELUGU -> "DukaanMitra తో మాట్లాడండి"
              else -> "Speak to DukaanMitra"
            },
          style = MaterialTheme.typography.titleMedium,
          fontWeight = FontWeight.Bold,
        )
      }

      Spacer(modifier = Modifier.height(8.dp))

      TextButton(onClick = onOpenChatClick) {
        Text(
          text =
            when (language) {
              AppLanguage.HINDI -> "दुकानमित्र से बोलें या टाइप करें"
              AppLanguage.ENGLISH -> "Speak or type to DukaanMitra"
              else -> "DukaanMitra se bolein ya type karein"
            },
          style = MaterialTheme.typography.bodyMedium,
          color = Color.White.copy(alpha = 0.85f),
        )
      }
    }
  }
}

@Composable
private fun PulseMetricCard(
  title: String,
  value: String,
  subtitle: String,
  accentColor: Color,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
) {
  Surface(
    onClick = onClick,
    shape = RoundedCornerShape(14.dp),
    color = KiranaSurface,
    border = BorderStroke(1.dp, KiranaBorder),
    modifier = modifier,
  ) {
    Column(modifier = Modifier.padding(12.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
      Text(
        text = title,
        style = MaterialTheme.typography.labelMedium,
        color = InkSecondary,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
      )
      Text(
        text = value,
        style = TabularAmountMedium,
        color = accentColor,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
      )
      Text(
        text = subtitle,
        style = MaterialTheme.typography.labelSmall,
        color = InkMuted,
        maxLines = 1,
        overflow = TextOverflow.Ellipsis,
      )
    }
  }
}

@Composable
private fun DemoScenarioRow(
  title: String,
  utterance: String,
  onRun: () -> Unit,
) {
  Row(
    modifier =
      Modifier
        .fillMaxWidth()
        .clickable(onClick = onRun)
        .padding(horizontal = 14.dp, vertical = 14.dp),
    verticalAlignment = Alignment.CenterVertically,
    horizontalArrangement = Arrangement.SpaceBetween,
  ) {
    Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
      Text(
        text = title,
        style = MaterialTheme.typography.titleMedium,
        color = InkPrimary,
        fontSize = 15.sp,
      )
      Text(
        text = utterance,
        style = MaterialTheme.typography.bodyMedium,
        color = InkSecondary,
      )
    }
    Spacer(modifier = Modifier.width(10.dp))
    Box(
      modifier = Modifier.size(40.dp).clip(CircleShape).background(ForestTealSoft),
      contentAlignment = Alignment.Center,
    ) {
      Icon(
        imageVector = Icons.Rounded.PlayArrow,
        contentDescription = "Run demo",
        tint = ForestTeal,
        modifier = Modifier.size(22.dp),
      )
    }
  }
}

@Composable
private fun VoiceAssistantDialog(
  state: VoiceUiState,
  isOffline: Boolean,
  onDismiss: () -> Unit,
  onMicClick: () -> Unit,
  onSubmitText: (String) -> Unit,
  onSelectCustomer: (CustomerEntity) -> Unit,
  onConfirmAction: () -> Unit,
  onCorrectAmount: (Double) -> Unit,
  onCancelAction: () -> Unit,
  onSimulateNoise: () -> Unit,
  onToggleTts: () -> Unit,
  onToggleManualInput: () -> Unit,
  onNewSession: () -> Unit,
  onJumpToDashboard: (Int) -> Unit,
) {
  var textInput by remember { mutableStateOf("") }
  val listState = rememberLazyListState()

  LaunchedEffect(state.messages.size, state.activeConfirmation, state.activeDisambiguation) {
    if (state.messages.isNotEmpty()) {
      listState.animateScrollToItem(state.messages.size - 1)
    }
  }

  Dialog(
    onDismissRequest = onDismiss,
    properties = DialogProperties(usePlatformDefaultWidth = false),
  ) {
    Surface(
      modifier = Modifier.fillMaxSize(),
      color = KiranaCanvas,
    ) {
      Column(modifier = Modifier.fillMaxSize()) {
        // Header bar
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .background(ForestTeal)
              .padding(horizontal = 12.dp, vertical = 12.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.SpaceBetween,
        ) {
          Column(modifier = Modifier.weight(1f).padding(start = 6.dp)) {
            Text(
              text = "DukaanMitra Voice Assistant",
              style = MaterialTheme.typography.titleMedium,
              color = Color.White,
            )
            Text(
              text =
                if (isOffline) "Offline Mode · Entries Queue Hongi"
                else "Hindi · Hinglish · English Ready",
              style = MaterialTheme.typography.labelSmall,
              color = Color.White.copy(alpha = 0.82f),
            )
          }
          Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onToggleTts) {
              Icon(
                imageVector =
                  if (state.ttsEnabled) Icons.AutoMirrored.Rounded.VolumeUp
                  else Icons.AutoMirrored.Rounded.VolumeOff,
                contentDescription = "Toggle voice output",
                tint = Color.White,
              )
            }
            IconButton(onClick = onNewSession) {
              Icon(
                imageVector = Icons.Rounded.Refresh,
                contentDescription = "New session",
                tint = Color.White,
              )
            }
            IconButton(onClick = onDismiss) {
              Icon(
                imageVector = Icons.Rounded.Close,
                contentDescription = "Close assistant",
                tint = Color.White,
              )
            }
          }
        }

        // Workflow progress indicator when a write operation is active
        if (state.activeConfirmation != null || state.activeDisambiguation != null || state.workflowStage != WorkflowStage.IDLE) {
          Box(modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp)) {
            WorkflowStepsStrip(currentStage = state.workflowStage)
          }
        }

        // Info / Error Banner (e.g. emulator mic unavailable)
        if (!state.infoBanner.isNullOrBlank()) {
          Row(
            modifier =
              Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 4.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(SemanticAmberSoft)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Icon(
              imageVector = Icons.Rounded.Warning,
              contentDescription = null,
              tint = SemanticAmber,
              modifier = Modifier.size(18.dp),
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = state.infoBanner,
              style = MaterialTheme.typography.bodyMedium,
              color = Color(0xFF78350F),
            )
          }
        }

        // Conversation Transcript
        LazyColumn(
          state = listState,
          modifier = Modifier.weight(1f).fillMaxWidth(),
          contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
          verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
          items(state.messages, key = { it.id }) { msg ->
            ChatBubble(
              message = msg,
              onJumpToDashboard = onJumpToDashboard,
            )
          }

          // Duplicate Customer Disambiguation Picker
          state.activeDisambiguation?.let { disamb ->
            item {
              DisambiguationCard(
                request = disamb,
                onSelect = onSelectCustomer,
                onCancel = onCancelAction,
              )
            }
          }

          // Explicit Transaction Confirmation Card (with Incorrect Amount Correction!)
          state.activeConfirmation?.let { confirm ->
            item {
              ConfirmationCard(
                confirmation = confirm,
                onConfirm = onConfirmAction,
                onCorrectAmount = onCorrectAmount,
                onCancel = onCancelAction,
              )
            }
          }
        }

        // Live Partial Transcript Indicator while Listening
        if (state.isListening || state.partialTranscript.isNotBlank()) {
          Row(
            modifier =
              Modifier
                .fillMaxWidth()
                .background(SaffronSoft)
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            Icon(
              imageVector = Icons.Rounded.GraphicEq,
              contentDescription = null,
              tint = SaffronAccent,
              modifier = Modifier.size(22.dp),
            )
            Spacer(modifier = Modifier.width(10.dp))
            Text(
              text =
                if (state.partialTranscript.isNotBlank()) "\"${state.partialTranscript}\""
                else "Sun raha hoon... Kripya saaf bolein",
              style = MaterialTheme.typography.bodyLarge,
              color = SaffronAccent,
              fontWeight = FontWeight.Medium,
            )
          }
        }

        // Quick Spoken Suggestions Row (for effortless 1-tap multi-turn flow)
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .background(KiranaSurface)
              .border(width = 1.dp, color = KiranaBorder)
              .padding(horizontal = 12.dp, vertical = 8.dp),
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          val quickChips =
            when {
              state.activeDisambiguation != null ->
                state.activeDisambiguation.candidates.map { "${it.locality} wale" }
              state.activeConfirmation != null ->
                listOf("Haan, save kar do", "Nahi, 450 rupaye hai", "Cancel karo")
              else ->
                listOf("Aaj kitni sale hui?", "Maggi stock?", "Test Shor (Noise)")
            }
          quickChips.take(3).forEach { chip ->
            Surface(
              onClick = {
                if (chip == "Test Shor (Noise)") onSimulateNoise()
                else onSubmitText(chip)
              },
              shape = RoundedCornerShape(10.dp),
              color = KiranaSurfaceMuted,
              modifier = Modifier.weight(1f).heightIn(min = 40.dp),
            ) {
              Box(
                modifier = Modifier.padding(horizontal = 8.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center,
              ) {
                Text(
                  text = chip,
                  style = MaterialTheme.typography.labelSmall,
                  color = ForestTeal,
                  fontWeight = FontWeight.SemiBold,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
              }
            }
          }
        }

        // Manual Text Fallback Input Bar (always toggleable + auto-opened after 2 noisy retries)
        if (state.showManualInputFallback) {
          Row(
            modifier =
              Modifier
                .fillMaxWidth()
                .background(KiranaSurface)
                .padding(horizontal = 12.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
          ) {
            OutlinedTextField(
              value = textInput,
              onValueChange = { textInput = it },
              placeholder = { Text("Yahan type karein (Hindi / Hinglish / English)") },
              singleLine = true,
              keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
              keyboardActions =
                KeyboardActions(
                  onSend = {
                    if (textInput.isNotBlank()) {
                      onSubmitText(textInput)
                      textInput = ""
                    }
                  }
                ),
              modifier = Modifier.weight(1f),
              shape = RoundedCornerShape(12.dp),
            )
            Spacer(modifier = Modifier.width(8.dp))
            Button(
              onClick = {
                if (textInput.isNotBlank()) {
                  onSubmitText(textInput)
                  textInput = ""
                }
              },
              colors = ButtonDefaults.buttonColors(containerColor = ForestTeal),
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier.size(52.dp),
              contentPadding = PaddingValues(0.dp),
            ) {
              Icon(
                imageVector = Icons.AutoMirrored.Rounded.Send,
                contentDescription = "Send",
                tint = Color.White,
              )
            }
          }
        }

        // Bottom Voice Action Dock (Thumb Zone)
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .background(KiranaSurface)
              .padding(horizontal = 16.dp, vertical = 14.dp),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.SpaceBetween,
        ) {
          OutlinedButton(
            onClick = onToggleManualInput,
            shape = RoundedCornerShape(12.dp),
            border = BorderStroke(1.dp, KiranaBorder),
            modifier = Modifier.height(50.dp),
          ) {
            Icon(
              imageVector = Icons.Rounded.Keyboard,
              contentDescription = "Type manually",
              tint = ForestTeal,
              modifier = Modifier.size(20.dp),
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
              text = if (state.showManualInputFallback) "Hide Type" else "Type",
              color = ForestTeal,
            )
          }

          Button(
            onClick = onMicClick,
            colors =
              ButtonDefaults.buttonColors(
                containerColor = if (state.isListening) SemanticRed else SaffronAccent,
                contentColor = Color.White,
              ),
            shape = RoundedCornerShape(28.dp),
            modifier = Modifier.height(56.dp).weight(1f).padding(horizontal = 12.dp),
          ) {
            Icon(
              imageVector = if (state.isListening) Icons.Rounded.MicOff else Icons.Rounded.Mic,
              contentDescription = "Speak",
              modifier = Modifier.size(24.dp),
            )
            Spacer(modifier = Modifier.width(8.dp))
            Text(
              text = if (state.isListening) "Stop Listening" else "Bolein (Speak)",
              style = MaterialTheme.typography.titleMedium,
              fontWeight = FontWeight.Bold,
            )
          }

          TextButton(
            onClick = onDismiss,
            modifier = Modifier.height(50.dp),
          ) {
            Text(text = "Done", color = InkSecondary, fontWeight = FontWeight.SemiBold)
          }
        }
      }
    }
  }
}

@Composable
private fun ChatBubble(
  message: VoiceMessage,
  onJumpToDashboard: (Int) -> Unit,
) {
  val alignment = if (message.isUser) Alignment.End else Alignment.Start
  val bubbleBg =
    when {
      message.isUser -> ForestTeal
      message.isWarning -> SemanticAmberSoft
      else -> KiranaSurface
    }
  val textColor =
    when {
      message.isUser -> Color.White
      message.isWarning -> Color(0xFF78350F)
      else -> InkPrimary
    }

  Column(modifier = Modifier.fillMaxWidth(), horizontalAlignment = alignment) {
    Surface(
      shape =
        RoundedCornerShape(
          topStart = 16.dp,
          topEnd = 16.dp,
          bottomStart = if (message.isUser) 16.dp else 4.dp,
          bottomEnd = if (message.isUser) 4.dp else 16.dp,
        ),
      color = bubbleBg,
      border = if (message.isUser) null else BorderStroke(1.dp, KiranaBorder),
      modifier = Modifier.fillMaxWidth(0.9f),
    ) {
      Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
          text = message.text,
          style = MaterialTheme.typography.bodyLarge,
          color = textColor,
        )
        message.richCard?.let { card ->
          InlineRichCard(card = card, onJumpToDashboard = onJumpToDashboard)
        }
      }
    }
  }
}

@Composable
private fun InlineRichCard(
  card: ChatRichCard,
  onJumpToDashboard: (Int) -> Unit,
) {
  card.salesSummary?.let { sales ->
    Column(
      modifier =
        Modifier
          .fillMaxWidth()
          .clip(RoundedCornerShape(12.dp))
          .background(SemanticGreenSoft)
          .padding(12.dp),
      verticalArrangement = Arrangement.spacedBy(6.dp),
    ) {
      Text(
        text = "Aaj Ki Total Sale",
        style = MaterialTheme.typography.labelMedium,
        color = SemanticGreen,
      )
      Text(
        text = formatInr(sales.totalAmount),
        style = TabularAmountLarge,
        color = InkPrimary,
      )
      Text(
        text = "Cash ${formatInr(sales.cashAmount)} · UPI ${formatInr(sales.upiAmount)} · ${sales.billCount} bills",
        style = MaterialTheme.typography.bodyMedium,
        color = InkSecondary,
      )
      TextButton(
        onClick = { onJumpToDashboard(3) },
        contentPadding = PaddingValues(0.dp),
      ) {
        Text("Sales Dashboard Kholen →", color = ForestTeal, fontWeight = FontWeight.SemiBold)
      }
    }
  }

  card.productStock?.let { product ->
    val isLow = product.quantity <= product.minThreshold
    Column(
      modifier =
        Modifier
          .fillMaxWidth()
          .clip(RoundedCornerShape(12.dp))
          .background(if (isLow) SemanticRedSoft else ForestTealSoft)
          .padding(12.dp),
      verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          text = product.name,
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
          modifier = Modifier.weight(1f),
        )
        if (isLow) {
          Row(verticalAlignment = Alignment.CenterVertically) {
            Icon(
              imageVector = Icons.Rounded.Warning,
              contentDescription = "Low Stock",
              tint = SemanticRed,
              modifier = Modifier.size(16.dp),
            )
            Spacer(modifier = Modifier.width(4.dp))
            Text(
              text = "Kam Stock",
              style = MaterialTheme.typography.labelMedium,
              color = SemanticRed,
              fontWeight = FontWeight.Bold,
            )
          }
        }
      }
      Text(
        text = "${product.quantity} ${product.unit} available",
        style = TabularAmountMedium,
        color = if (isLow) SemanticRed else ForestTeal,
      )
      Text(
        text = "Min Threshold: ${product.minThreshold} ${product.unit} · Rate: ${formatInr(product.pricePerUnit)}",
        style = MaterialTheme.typography.bodyMedium,
        color = InkSecondary,
      )
      TextButton(
        onClick = { onJumpToDashboard(2) },
        contentPadding = PaddingValues(0.dp),
      ) {
        Text("Stock Register Dekhein →", color = ForestTeal, fontWeight = FontWeight.SemiBold)
      }
    }
  }

  card.customerBalance?.let { customer ->
    Column(
      modifier =
        Modifier
          .fillMaxWidth()
          .clip(RoundedCornerShape(12.dp))
          .background(ForestTealSoft)
          .padding(12.dp),
      verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
      Row(verticalAlignment = Alignment.CenterVertically) {
        Icon(
          imageVector = Icons.Rounded.CheckCircle,
          contentDescription = null,
          tint = SemanticGreen,
          modifier = Modifier.size(18.dp),
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
          text = "${customer.name} · ${customer.locality}",
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
      }
      Text(
        text = "Total Baaki: ${formatInr(customer.balance)}",
        style = TabularAmountMedium,
        color = ForestTeal,
      )
      Text(
        text = "Mobile: ${formatPhoneDisplay(customer.phone)} · Database Synced",
        style = MaterialTheme.typography.bodyMedium,
        color = InkSecondary,
      )
      TextButton(
        onClick = { onJumpToDashboard(1) },
        contentPadding = PaddingValues(0.dp),
      ) {
        Text("Khata Dekhein →", color = ForestTeal, fontWeight = FontWeight.SemiBold)
      }
    }
  }
}

@Composable
private fun DisambiguationCard(
  request: DisambiguationRequest,
  onSelect: (CustomerEntity) -> Unit,
  onCancel: () -> Unit,
) {
  Surface(
    shape = RoundedCornerShape(16.dp),
    color = KiranaSurface,
    border = BorderStroke(1.5.dp, ForestTeal),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
      Text(
        text = "Sahi Customer Chunein (Duplicate Naam)",
        style = MaterialTheme.typography.titleMedium,
        color = ForestTeal,
      )
      Text(
        text = "Locality ya phone number dekh kar sahi customer par tap karein ya bolein:",
        style = MaterialTheme.typography.bodyMedium,
        color = InkSecondary,
      )

      request.candidates.forEach { customer ->
        Surface(
          onClick = { onSelect(customer) },
          shape = RoundedCornerShape(12.dp),
          color = ForestTealSoft,
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
          ) {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
              Icon(
                imageVector = Icons.Rounded.Person,
                contentDescription = null,
                tint = ForestTeal,
                modifier = Modifier.size(22.dp),
              )
              Spacer(modifier = Modifier.width(10.dp))
              Column {
                Text(
                  text = customer.name,
                  style = MaterialTheme.typography.titleMedium,
                  color = InkPrimary,
                )
                Text(
                  text = "${customer.locality} · ${formatPhoneDisplay(customer.phone)}",
                  style = MaterialTheme.typography.bodyMedium,
                  color = InkSecondary,
                )
              }
            }
            Text(
              text = "Baaki ${formatInr(customer.balance)}",
              style = TabularAmountSmall,
              color = ForestTeal,
            )
          }
        }
      }

      TextButton(onClick = onCancel, modifier = Modifier.align(Alignment.End)) {
        Text("Cancel Karein", color = InkSecondary)
      }
    }
  }
}

@Composable
private fun ConfirmationCard(
  confirmation: PendingConfirmation,
  onConfirm: () -> Unit,
  onCorrectAmount: (Double) -> Unit,
  onCancel: () -> Unit,
) {
  var editingAmount by remember(confirmation.operationUuid) { mutableStateOf(false) }
  val initialVal =
    when (confirmation) {
      is PendingConfirmation.KhataTx -> confirmation.amount.toInt().toString()
      is PendingConfirmation.SaleTx -> confirmation.amount.toInt().toString()
      is PendingConfirmation.StockUpdate -> confirmation.newQuantity.toString()
    }
  var correctedInput by remember(confirmation.operationUuid, initialVal) { mutableStateOf(initialVal) }

  Surface(
    shape = RoundedCornerShape(16.dp),
    color = KiranaSurface,
    border = BorderStroke(1.5.dp, SaffronAccent),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
      Text(
        text = "Save Karne Se Pehle Confirm Karein",
        style = MaterialTheme.typography.titleMedium,
        color = SaffronAccent,
      )

      when (confirmation) {
        is PendingConfirmation.KhataTx -> {
          val isUdhaar = confirmation.type == "UDHAAR"
          Text(
            text = "${confirmation.customer.name} (${confirmation.customer.locality})",
            style = MaterialTheme.typography.titleLarge,
            color = InkPrimary,
          )
          Text(
            text =
              "${if (isUdhaar) "Udhaar Add" else "Payment Jama"}: ${formatInr(confirmation.amount)}",
            style = TabularAmountLarge,
            color = if (isUdhaar) SemanticRed else SemanticGreen,
          )
          val projected =
            if (isUdhaar) confirmation.customer.balance + confirmation.amount
            else (confirmation.customer.balance - confirmation.amount).coerceAtLeast(0.0)
          Text(
            text =
              "Abhi baaki: ${formatInr(confirmation.customer.balance)} → Save ke baad: ${formatInr(projected)}",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        is PendingConfirmation.SaleTx -> {
          Text(
            text = "Aaj Ki Sale (${confirmation.paymentMode})",
            style = MaterialTheme.typography.titleLarge,
            color = InkPrimary,
          )
          Text(
            text = formatInr(confirmation.amount),
            style = TabularAmountLarge,
            color = SemanticGreen,
          )
        }
        is PendingConfirmation.StockUpdate -> {
          Text(
            text = confirmation.product.name,
            style = MaterialTheme.typography.titleLarge,
            color = InkPrimary,
          )
          Text(
            text =
              "${confirmation.product.quantity} → ${confirmation.newQuantity} ${confirmation.product.unit}",
            style = TabularAmountLarge,
            color = ForestTeal,
          )
        }
      }

      if (editingAmount) {
        Row(
          modifier = Modifier.fillMaxWidth(),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          OutlinedTextField(
            value = correctedInput,
            onValueChange = { v -> correctedInput = v.filter { it.isDigit() } },
            label = { Text("Sahi Amount / Qty daalein") },
            singleLine = true,
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            modifier = Modifier.weight(1f),
          )
          Button(
            onClick = {
              val parsed = correctedInput.toDoubleOrNull()
              if (parsed != null && parsed > 0) {
                editingAmount = false
                onCorrectAmount(parsed)
              }
            },
            colors = ButtonDefaults.buttonColors(containerColor = ForestTeal),
            modifier = Modifier.height(52.dp),
          ) {
            Text("Update")
          }
        }
      }

      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
      ) {
        OutlinedButton(
          onClick = onCancel,
          shape = RoundedCornerShape(12.dp),
          border = BorderStroke(1.dp, KiranaBorder),
          modifier = Modifier.weight(1f).height(50.dp),
        ) {
          Text("Nahi (Cancel)", color = InkSecondary)
        }
        Button(
          onClick = onConfirm,
          colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen, contentColor = Color.White),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier.weight(1.3f).height(50.dp),
        ) {
          Text("Haan, Save Karein", fontWeight = FontWeight.Bold)
        }
      }

      TextButton(
        onClick = { editingAmount = !editingAmount },
        modifier = Modifier.align(Alignment.CenterHorizontally),
      ) {
        Icon(
          imageVector = Icons.Rounded.Edit,
          contentDescription = null,
          tint = ForestTeal,
          modifier = Modifier.size(16.dp),
        )
        Spacer(modifier = Modifier.width(6.dp))
        Text(
          text = if (editingAmount) "Cancel Edit" else "Galat Amount? Yahan Badlein",
          color = ForestTeal,
          fontWeight = FontWeight.SemiBold,
        )
      }
    }
  }
}
