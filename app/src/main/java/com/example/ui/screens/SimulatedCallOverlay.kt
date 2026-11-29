package com.example.ui.screens

import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.MicOff
import androidx.compose.material.icons.rounded.SupportAgent
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import com.example.ui.DukaanViewModel
import com.example.ui.components.formatCallDuration
import com.example.ui.theme.ForestTeal
import com.example.ui.theme.ForestTealDark
import com.example.ui.theme.SaffronAccent
import com.example.ui.theme.SemanticGreen
import com.example.ui.theme.SemanticRed

@Composable
fun SimulatedCallOverlay(
  viewModel: DukaanViewModel,
  onRequestMicAndListen: () -> Unit,
) {
  val callState by viewModel.callState.collectAsState()
  val voiceState by viewModel.voiceState.collectAsState()

  if (!callState.isActive) return

  val infinite = rememberInfiniteTransition(label = "callWave")
  val waveScale by
    infinite.animateFloat(
      initialValue = 1.0f,
      targetValue = if (voiceState.isListening) 1.24f else 1.1f,
      animationSpec = infiniteRepeatable(tween(900), RepeatMode.Reverse),
      label = "wave",
    )

  Dialog(
    onDismissRequest = { viewModel.endSimulatedCall() },
    properties = DialogProperties(usePlatformDefaultWidth = false),
  ) {
    Column(
      modifier =
        Modifier
          .fillMaxSize()
          .background(ForestTealDark)
          .padding(horizontal = 20.dp, vertical = 28.dp),
      horizontalAlignment = Alignment.CenterHorizontally,
      verticalArrangement = Arrangement.SpaceBetween,
    ) {
      // Top Call Info
      Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Text(
          text = "DUKAANMITRA VOICE CALL",
          style = MaterialTheme.typography.labelMedium,
          color = Color.White.copy(alpha = 0.7f),
          letterSpacing = 1.2.sp,
        )
        Spacer(modifier = Modifier.height(6.dp))
        Text(
          text = "DukaanMitra AI Partner",
          style = MaterialTheme.typography.headlineMedium,
          color = Color.White,
        )
        Spacer(modifier = Modifier.height(4.dp))
        Text(
          text = "${callState.statusLabel} · ${formatCallDuration(callState.elapsedSeconds)}",
          style = MaterialTheme.typography.bodyMedium,
          color = Color(0xFF86EFAC),
        )
      }

      // Center Caller Avatar + Live Caption + Interactive Disambiguation/Confirmation
      Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(16.dp),
        modifier = Modifier.fillMaxWidth(),
      ) {
        Box(contentAlignment = Alignment.Center) {
          Box(
            modifier =
              Modifier
                .size(124.dp)
                .scale(waveScale)
                .clip(CircleShape)
                .background(Color.White.copy(alpha = 0.12f))
          )
          Box(
            modifier = Modifier.size(92.dp).clip(CircleShape).background(ForestTeal),
            contentAlignment = Alignment.Center,
          ) {
            Icon(
              imageVector =
                if (voiceState.isListening) Icons.Rounded.GraphicEq
                else Icons.Rounded.SupportAgent,
              contentDescription = null,
              tint = Color.White,
              modifier = Modifier.size(46.dp),
            )
          }
        }

        // Live Caption Box
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = Color.White.copy(alpha = 0.1f),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Text(
            text =
              if (voiceState.isListening) "Sun raha hoon... Bol kar batayein"
              else callState.lastCaption,
            style = MaterialTheme.typography.bodyLarge,
            color = Color.White,
            textAlign = TextAlign.Center,
            modifier = Modifier.padding(16.dp),
          )
        }

        // Live Disambiguation on Call
        voiceState.activeDisambiguation?.let { disamb ->
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            disamb.candidates.take(2).forEach { customer ->
              Button(
                onClick = { viewModel.selectDisambiguatedCustomer(customer) },
                colors = ButtonDefaults.buttonColors(containerColor = SaffronAccent),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.weight(1f).height(48.dp),
              ) {
                Text("${customer.locality} wale", maxLines = 1)
              }
            }
          }
        }

        // Live Confirmation on Call
        voiceState.activeConfirmation?.let {
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
          ) {
            OutlinedButton(
              onClick = { viewModel.cancelPendingVoiceAction() },
              border = BorderStroke(1.dp, Color.White.copy(alpha = 0.5f)),
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier.weight(1f).height(50.dp),
            ) {
              Text("Nahi", color = Color.White)
            }
            Button(
              onClick = { viewModel.confirmPendingVoiceAction() },
              colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen),
              shape = RoundedCornerShape(12.dp),
              modifier = Modifier.weight(1.4f).height(50.dp),
            ) {
              Text("Haan, Save Karein", fontWeight = FontWeight.Bold)
            }
          }
        }

        // Quick Spoken Call Test Buttons (works on emulator without mic too!)
        if (voiceState.activeConfirmation == null && voiceState.activeDisambiguation == null) {
          Column(
            modifier = Modifier.fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            Text(
              text = "Call par bol kar test karein:",
              style = MaterialTheme.typography.labelMedium,
              color = Color.White.copy(alpha = 0.72f),
              modifier = Modifier.align(Alignment.CenterHorizontally),
            )
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
              CallQuickPhraseButton(
                label = "Rahul ₹500 Udhaar",
                onClick = {
                  viewModel.submitUserUtterance(
                    "Rahul Sharma ko 500 rupaye ka udhaar diya.",
                    source = "CALL",
                  )
                },
                modifier = Modifier.weight(1f),
              )
              CallQuickPhraseButton(
                label = "Aaj ki Sale?",
                onClick = {
                  viewModel.submitUserUtterance("Aaj kitni sale hui?", source = "CALL")
                },
                modifier = Modifier.weight(1f),
              )
              CallQuickPhraseButton(
                label = "Maggi Stock?",
                onClick = {
                  viewModel.submitUserUtterance(
                    "Dukaan mein kitna Maggi stock bacha hai?",
                    source = "CALL",
                  )
                },
                modifier = Modifier.weight(1f),
              )
            }
          }
        }
      }

      // Bottom Telephony Action Controls
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceEvenly,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        CallControlIcon(
          icon = if (callState.isMuted) Icons.Rounded.MicOff else Icons.Rounded.Mic,
          label = if (callState.isMuted) "Unmute" else "Mute",
          active = callState.isMuted,
          onClick = { viewModel.toggleCallMute() },
        )

        // Speak live mic on call
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
          Surface(
            onClick = {
              if (voiceState.isListening) viewModel.stopMicListening()
              else onRequestMicAndListen()
            },
            shape = CircleShape,
            color = if (voiceState.isListening) SemanticRed else SaffronAccent,
            modifier = Modifier.size(68.dp),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Icon(
                imageVector = Icons.Rounded.Mic,
                contentDescription = "Speak on call",
                tint = Color.White,
                modifier = Modifier.size(30.dp),
              )
            }
          }
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            text = if (voiceState.isListening) "Listening" else "Speak",
            style = MaterialTheme.typography.labelSmall,
            color = Color.White,
          )
        }

        CallControlIcon(
          icon = Icons.AutoMirrored.Rounded.VolumeUp,
          label = "Speaker",
          active = callState.isSpeakerOn,
          onClick = { viewModel.toggleCallSpeaker() },
        )

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
          Surface(
            onClick = { viewModel.endSimulatedCall() },
            shape = CircleShape,
            color = SemanticRed,
            modifier = Modifier.size(60.dp),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Icon(
                imageVector = Icons.Rounded.CallEnd,
                contentDescription = "End Call",
                tint = Color.White,
                modifier = Modifier.size(28.dp),
              )
            }
          }
          Spacer(modifier = Modifier.height(6.dp))
          Text(
            text = "End Call",
            style = MaterialTheme.typography.labelSmall,
            color = Color.White,
          )
        }
      }
    }
  }
}

@Composable
private fun CallQuickPhraseButton(
  label: String,
  onClick: () -> Unit,
  modifier: Modifier = Modifier,
) {
  Surface(
    onClick = onClick,
    shape = RoundedCornerShape(10.dp),
    color = Color.White.copy(alpha = 0.14f),
    modifier = modifier.height(44.dp),
  ) {
    Box(contentAlignment = Alignment.Center, modifier = Modifier.padding(horizontal = 6.dp)) {
      Text(
        text = label,
        style = MaterialTheme.typography.labelSmall,
        color = Color.White,
        maxLines = 1,
      )
    }
  }
}

@Composable
private fun CallControlIcon(
  icon: androidx.compose.ui.graphics.vector.ImageVector,
  label: String,
  active: Boolean,
  onClick: () -> Unit,
) {
  Column(horizontalAlignment = Alignment.CenterHorizontally) {
    Surface(
      onClick = onClick,
      shape = CircleShape,
      color = if (active) Color.White else Color.White.copy(alpha = 0.16f),
      modifier = Modifier.size(56.dp),
    ) {
      Box(contentAlignment = Alignment.Center) {
        Icon(
          imageVector = icon,
          contentDescription = label,
          tint = if (active) ForestTealDark else Color.White,
          modifier = Modifier.size(24.dp),
        )
      }
    }
    Spacer(modifier = Modifier.height(6.dp))
    Text(
      text = label,
      style = MaterialTheme.typography.labelSmall,
      color = Color.White.copy(alpha = 0.88f),
    )
  }
}
