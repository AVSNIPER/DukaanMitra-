package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.Insights
import androidx.compose.material.icons.rounded.Payments
import androidx.compose.material.icons.rounded.QrCode2
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import com.example.data.local.SaleEntity
import com.example.data.repository.DayChartPoint
import com.example.ui.DukaanViewModel
import com.example.ui.components.OfflineQueueBanner
import com.example.ui.components.formatInr
import com.example.ui.components.formatTimestamp
import com.example.ui.theme.ForestTeal
import com.example.ui.theme.ForestTealSoft
import com.example.ui.theme.InkMuted
import com.example.ui.theme.InkPrimary
import com.example.ui.theme.InkSecondary
import com.example.ui.theme.KiranaBorder
import com.example.ui.theme.KiranaCanvas
import com.example.ui.theme.KiranaSurface
import com.example.ui.theme.KiranaSurfaceMuted
import com.example.ui.theme.SaffronAccent
import com.example.ui.theme.SemanticGreen
import com.example.ui.theme.TabularAmountLarge
import com.example.ui.theme.TabularAmountMedium
import com.example.ui.theme.TabularAmountSmall

@Composable
fun SalesDashboardScreen(viewModel: DukaanViewModel) {
  val todaySummary by viewModel.todaySalesSummary.collectAsState()
  val chartPoints by viewModel.sevenDayChart.collectAsState()
  val allSales by viewModel.allSales.collectAsState()
  val insights by viewModel.businessInsights.collectAsState()
  val pendingOps by viewModel.pendingOperations.collectAsState()
  val isOffline by viewModel.simulatedOffline.collectAsState()

  var showAddSaleDialog by remember { mutableStateOf(false) }
  var selectedDayIdx by remember(chartPoints.size) {
    mutableStateOf((chartPoints.size - 1).coerceAtLeast(0))
  }

  val sevenDayTotal = remember(chartPoints) { chartPoints.sumOf { it.totalAmount } }

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(KiranaCanvas),
    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp),
    verticalArrangement = Arrangement.spacedBy(16.dp),
  ) {
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column {
          Text(
            text = "Sales Dashboard",
            style = MaterialTheme.typography.headlineMedium,
            color = InkPrimary,
          )
          Text(
            text = "Aaj aur Pichle 7 Din Ka Hisaab",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Button(
          onClick = { showAddSaleDialog = true },
          colors = ButtonDefaults.buttonColors(containerColor = ForestTeal, contentColor = Color.White),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier.height(44.dp),
        ) {
          Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(4.dp))
          Text("Add Sale")
        }
      }
    }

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

    // Today's Sales Hero Card
    item {
      Surface(
        shape = RoundedCornerShape(20.dp),
        color = ForestTeal,
        modifier = Modifier.fillMaxWidth(),
      ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
          Text(
            text = "Aaj Ki Total Sale",
            style = MaterialTheme.typography.labelLarge,
            color = Color.White.copy(alpha = 0.85f),
          )
          Text(
            text = formatInr(todaySummary.totalAmount),
            style = TabularAmountLarge,
            color = Color.White,
          )
          Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
          ) {
            Surface(
              shape = RoundedCornerShape(12.dp),
              color = Color.White.copy(alpha = 0.14f),
              modifier = Modifier.weight(1f),
            ) {
              Row(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
              ) {
                Icon(
                  imageVector = Icons.Rounded.Payments,
                  contentDescription = null,
                  tint = Color(0xFF86EFAC),
                  modifier = Modifier.size(20.dp),
                )
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                  Text("Cash", style = MaterialTheme.typography.labelSmall, color = Color.White.copy(alpha = 0.8f))
                  Text(formatInr(todaySummary.cashAmount), style = TabularAmountSmall, color = Color.White)
                }
              }
            }
            Surface(
              shape = RoundedCornerShape(12.dp),
              color = Color.White.copy(alpha = 0.14f),
              modifier = Modifier.weight(1f),
            ) {
              Row(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
              ) {
                Icon(
                  imageVector = Icons.Rounded.QrCode2,
                  contentDescription = null,
                  tint = Color(0xFFFDE68A),
                  modifier = Modifier.size(20.dp),
                )
                Spacer(modifier = Modifier.width(8.dp))
                Column {
                  Text("UPI / QR", style = MaterialTheme.typography.labelSmall, color = Color.White.copy(alpha = 0.8f))
                  Text(formatInr(todaySummary.upiAmount), style = TabularAmountSmall, color = Color.White)
                }
              }
            }
          }
          Text(
            text =
              "${todaySummary.billCount} bills today · 7-Day Total: ${formatInr(sevenDayTotal)}",
            style = MaterialTheme.typography.bodyMedium,
            color = Color.White.copy(alpha = 0.85f),
          )
        }
      }
    }

    // 7-Day Visual Bar Chart
    if (chartPoints.isNotEmpty()) {
      item {
        SevenDayBarChartCard(
          points = chartPoints,
          selectedIndex = selectedDayIdx.coerceIn(0, chartPoints.lastIndex),
          onSelectIndex = { selectedDayIdx = it },
        )
      }
    }

    // Business Insights Card
    if (insights.isNotEmpty()) {
      item {
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = KiranaSurface,
          border = BorderStroke(1.dp, KiranaBorder),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Rounded.Insights,
                contentDescription = null,
                tint = ForestTeal,
                modifier = Modifier.size(20.dp),
              )
              Spacer(modifier = Modifier.width(8.dp))
              Text(
                text = "Dukaan Insights",
                style = MaterialTheme.typography.titleMedium,
                color = InkPrimary,
              )
            }
            insights.forEachIndexed { idx, line ->
              if (idx > 0) HorizontalDivider(color = KiranaBorder)
              Text(
                text = line,
                style = MaterialTheme.typography.bodyMedium,
                color = InkSecondary,
              )
            }
          }
        }
      }
    }

    // Recent Sales Transactions
    item {
      Text(
        text = "Recent Sales (${allSales.size})",
        style = MaterialTheme.typography.titleMedium,
        color = InkPrimary,
      )
    }

    items(allSales.take(15), key = { it.id }) { sale ->
      SaleLedgerRow(sale = sale)
    }
  }

  if (showAddSaleDialog) {
    AddSaleDialog(
      onDismiss = { showAddSaleDialog = false },
      onConfirmSave = { amount, mode, items ->
        viewModel.recordManualSale(
          amount = amount,
          paymentMode = mode,
          customerName = "Walk-in Customer",
          itemsSummary = items,
        ) {
          showAddSaleDialog = false
        }
      },
    )
  }
}

@Composable
private fun SevenDayBarChartCard(
  points: List<DayChartPoint>,
  selectedIndex: Int,
  onSelectIndex: (Int) -> Unit,
) {
  val maxVal = remember(points) { (points.maxOfOrNull { it.totalAmount } ?: 1.0).coerceAtLeast(1.0) }
  val selectedPoint = points[selectedIndex]

  Surface(
    shape = RoundedCornerShape(16.dp),
    color = KiranaSurface,
    border = BorderStroke(1.dp, KiranaBorder),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column {
          Text(
            text = "7-Day Sales Trend",
            style = MaterialTheme.typography.titleMedium,
            color = InkPrimary,
          )
          Text(
            text = "${selectedPoint.dayLabel} (${selectedPoint.dateLabel})",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Text(
          text = formatInr(selectedPoint.totalAmount),
          style = TabularAmountMedium,
          color = if (selectedPoint.isToday) SaffronAccent else ForestTeal,
        )
      }

      // Custom Compose Canvas Bar Chart
      Canvas(modifier = Modifier.fillMaxWidth().height(150.dp)) {
        val barCount = points.size
        val slotWidth = size.width / barCount
        val barWidth = (slotWidth * 0.54f).coerceAtMost(36.dp.toPx())
        val maxHeight = size.height - 12.dp.toPx()

        // Horizontal subtle guide lines
        for (i in 0..2) {
          val y = (maxHeight / 2f) * i + 6.dp.toPx()
          drawLine(
            color = KiranaBorder,
            start = Offset(0f, y),
            end = Offset(size.width, y),
            strokeWidth = 1.dp.toPx(),
          )
        }

        points.forEachIndexed { idx, pt ->
          val ratio = (pt.totalAmount / maxVal).toFloat().coerceIn(0.06f, 1f)
          val barHeight = maxHeight * ratio
          val left = slotWidth * idx + (slotWidth - barWidth) / 2f
          val top = size.height - barHeight
          val color =
            when {
              idx == selectedIndex -> SaffronAccent
              pt.isToday -> ForestTeal
              else -> ForestTeal.copy(alpha = 0.35f)
            }
          drawRoundRect(
            color = color,
            topLeft = Offset(left, top),
            size = Size(barWidth, barHeight),
            cornerRadius = CornerRadius(8.dp.toPx(), 8.dp.toPx()),
          )
        }
      }

      // Interactive day selector row beneath bars
      Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
        points.forEachIndexed { idx, pt ->
          val isSel = idx == selectedIndex
          Box(
            modifier =
              Modifier
                .weight(1f)
                .clip(RoundedCornerShape(8.dp))
                .background(if (isSel) ForestTealSoft else Color.Transparent)
                .clickable { onSelectIndex(idx) }
                .padding(vertical = 6.dp),
            contentAlignment = Alignment.Center,
          ) {
            Text(
              text = pt.dayLabel,
              style = MaterialTheme.typography.labelSmall,
              fontWeight = if (isSel || pt.isToday) FontWeight.Bold else FontWeight.Normal,
              color = if (isSel) ForestTeal else InkSecondary,
              maxLines = 1,
            )
          }
        }
      }
    }
  }
}

@Composable
private fun SaleLedgerRow(sale: SaleEntity) {
  Surface(
    shape = RoundedCornerShape(14.dp),
    color = KiranaSurface,
    border = BorderStroke(1.dp, KiranaBorder),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Row(
      modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Text(
          text = sale.itemsSummary,
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
        Text(
          text = "${sale.paymentMode} · ${sale.source} · ${formatTimestamp(sale.timestamp)}",
          style = MaterialTheme.typography.labelSmall,
          color = InkMuted,
        )
      }
      Spacer(modifier = Modifier.width(8.dp))
      Text(
        text = formatInr(sale.amount),
        style = TabularAmountMedium,
        color = SemanticGreen,
      )
    }
  }
}

@Composable
private fun AddSaleDialog(
  onDismiss: () -> Unit,
  onConfirmSave: (amount: Double, mode: String, items: String) -> Unit,
) {
  var amountText by remember { mutableStateOf("") }
  var mode by remember { mutableStateOf("CASH") }
  var itemsText by remember { mutableStateOf("") }
  var stepConfirm by remember { mutableStateOf(false) }

  val parsedAmount = amountText.toDoubleOrNull() ?: 0.0

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text(if (!stepConfirm) "Nayi Sale Record Karein" else "Sale Save Confirm Karein") },
    text = {
      if (!stepConfirm) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
          OutlinedTextField(
            value = amountText,
            onValueChange = { amountText = it.filter { c -> c.isDigit() } },
            label = { Text("Sale Amount (₹) *") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
          Row(
            modifier =
              Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(10.dp))
                .background(KiranaSurfaceMuted)
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
          ) {
            listOf("CASH", "UPI").forEach { m ->
              val selected = mode == m
              Box(
                modifier =
                  Modifier
                    .weight(1f)
                    .height(40.dp)
                    .clip(RoundedCornerShape(8.dp))
                    .background(if (selected) KiranaSurface else Color.Transparent)
                    .clickable { mode = m },
                contentAlignment = Alignment.Center,
              ) {
                Text(
                  text = m,
                  style = MaterialTheme.typography.labelLarge,
                  color = if (selected) ForestTeal else InkSecondary,
                  fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                )
              }
            }
          }
          OutlinedTextField(
            value = itemsText,
            onValueChange = { itemsText = it },
            label = { Text("Items Summary (Optional)") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
        }
      } else {
        Text(
          text = "Aaj ke sales register mein ${formatInr(parsedAmount)} ($mode) save karna hai?",
          style = MaterialTheme.typography.bodyLarge,
          color = InkPrimary,
        )
      }
    },
    confirmButton = {
      if (!stepConfirm) {
        Button(
          onClick = { if (parsedAmount > 0) stepConfirm = true },
          enabled = parsedAmount > 0,
          colors = ButtonDefaults.buttonColors(containerColor = SaffronAccent),
        ) {
          Text("Verify Sale")
        }
      } else {
        Button(
          onClick = {
            onConfirmSave(parsedAmount, mode, itemsText.ifBlank { "Counter kirana sale" })
          },
          colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen),
        ) {
          Text("Haan, Save Karein")
        }
      }
    },
    dismissButton = {
      TextButton(onClick = { if (stepConfirm) stepConfirm = false else onDismiss() }) {
        Text(if (stepConfirm) "Back" else "Cancel")
      }
    },
  )
}
