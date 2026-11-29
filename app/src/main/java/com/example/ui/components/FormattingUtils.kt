package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.CloudOff
import androidx.compose.material.icons.rounded.Sync
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.ai.WorkflowStage
import com.example.ui.theme.ForestTeal
import com.example.ui.theme.ForestTealSoft
import com.example.ui.theme.InkMuted
import com.example.ui.theme.KiranaBorder
import com.example.ui.theme.SemanticAmber
import com.example.ui.theme.SemanticAmberSoft
import com.example.ui.theme.SemanticGreen
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

fun formatInr(amount: Double): String {
  val negative = amount < 0
  val absVal = kotlin.math.abs(amount).toLong()
  val s = absVal.toString()
  val formatted =
    if (s.length <= 3) {
      s
    } else {
      val last3 = s.takeLast(3)
      val rest = s.dropLast(3)
      val grouped = rest.reversed().chunked(2).joinToString(",").reversed()
      "$grouped,$last3"
    }
  return if (negative) "-₹$formatted" else "₹$formatted"
}

fun formatPhoneDisplay(phone: String): String {
  val digits = phone.filter { it.isDigit() }
  return if (digits.length == 10) "${digits.substring(0, 5)} ${digits.substring(5)}" else phone
}

fun formatTimestamp(ts: Long): String {
  val fmt = SimpleDateFormat("d MMM, h:mm a", Locale.ENGLISH)
  return fmt.format(Date(ts))
}

fun formatCallDuration(seconds: Int): String {
  val mins = seconds / 60
  val secs = seconds % 60
  return "%02d:%02d".format(mins, secs)
}

@Composable
fun OfflineQueueBanner(
  isOffline: Boolean,
  pendingCount: Int,
  onSyncNow: () -> Unit,
  onGoOnline: () -> Unit,
  modifier: Modifier = Modifier,
) {
  if (!isOffline && pendingCount == 0) return

  Box(
    modifier =
      modifier
        .fillMaxWidth()
        .clip(RoundedCornerShape(14.dp))
        .background(SemanticAmberSoft)
        .border(1.dp, SemanticAmber.copy(alpha = 0.35f), RoundedCornerShape(14.dp))
        .padding(horizontal = 14.dp, vertical = 12.dp)
  ) {
    Row(
      modifier = Modifier.fillMaxWidth(),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      Row(
        modifier = Modifier.weight(1f),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Icon(
          imageVector = if (isOffline) Icons.Rounded.CloudOff else Icons.Rounded.Sync,
          contentDescription = null,
          tint = SemanticAmber,
          modifier = Modifier.size(22.dp),
        )
        Spacer(modifier = Modifier.width(10.dp))
        Column {
          Text(
            text =
              if (isOffline) "Internet Band Hai (Offline Mode)"
              else "$pendingCount Pending Entries Sync Karein",
            style = MaterialTheme.typography.labelLarge,
            color = Color(0xFF78350F),
          )
          Text(
            text =
              if (isOffline && pendingCount > 0)
                "$pendingCount entries queue mein safe hain. Online hote hi sync hongi."
              else if (isOffline)
                "Nayi entries bina duplicate ke safely queue ho jayengi."
              else "Network wapas aa gaya hai — ab sync karke database update karein.",
            style = MaterialTheme.typography.bodyMedium,
            color = Color(0xFF92400E),
          )
        }
      }
      Spacer(modifier = Modifier.width(8.dp))
      Button(
        onClick = { if (isOffline) onGoOnline() else onSyncNow() },
        colors = ButtonDefaults.buttonColors(containerColor = SemanticAmber, contentColor = Color.White),
        shape = RoundedCornerShape(10.dp),
        modifier = Modifier.height(40.dp),
      ) {
        Text(
          text = if (isOffline) "Online" else "Sync Now",
          style = MaterialTheme.typography.labelMedium,
          fontWeight = FontWeight.SemiBold,
        )
      }
    }
  }
}

@Composable
fun WorkflowStepsStrip(currentStage: WorkflowStage, modifier: Modifier = Modifier) {
  val stages =
    listOf(
      WorkflowStage.UNDERSTAND to "Understand",
      WorkflowStage.VALIDATE to "Validate",
      WorkflowStage.CONFIRM to "Confirm",
      WorkflowStage.SAVE to "Save",
      WorkflowStage.VERIFY to "Verify",
    )
  val activeIndex =
    when (currentStage) {
      WorkflowStage.IDLE -> -1
      WorkflowStage.UNDERSTAND -> 0
      WorkflowStage.VALIDATE -> 1
      WorkflowStage.CONFIRM -> 2
      WorkflowStage.SAVE -> 3
      WorkflowStage.VERIFY, WorkflowStage.RESPOND -> 4
    }

  Row(
    modifier =
      modifier
        .fillMaxWidth()
        .clip(RoundedCornerShape(10.dp))
        .background(ForestTealSoft.copy(alpha = 0.7f))
        .padding(horizontal = 8.dp, vertical = 6.dp),
    horizontalArrangement = Arrangement.SpaceBetween,
    verticalAlignment = Alignment.CenterVertically,
  ) {
    stages.forEachIndexed { idx, (_, label) ->
      val done = idx < activeIndex
      val active = idx == activeIndex
      Row(verticalAlignment = Alignment.CenterVertically) {
        Box(
          modifier =
            Modifier
              .size(16.dp)
              .clip(CircleShape)
              .background(
                when {
                  done -> SemanticGreen
                  active -> ForestTeal
                  else -> KiranaBorder
                }
              ),
          contentAlignment = Alignment.Center,
        ) {
          if (done) {
            Icon(
              imageVector = Icons.Rounded.Check,
              contentDescription = null,
              tint = Color.White,
              modifier = Modifier.size(11.dp),
            )
          } else {
            Text(
              text = "${idx + 1}",
              color = if (active) Color.White else InkMuted,
              fontSize = 9.sp,
              fontWeight = FontWeight.Bold,
            )
          }
        }
        Spacer(modifier = Modifier.width(3.dp))
        Text(
          text = label,
          fontSize = 10.sp,
          fontWeight = if (active || done) FontWeight.SemiBold else FontWeight.Normal,
          color = if (active || done) ForestTeal else InkMuted,
          maxLines = 1,
        )
      }
    }
  }
}
