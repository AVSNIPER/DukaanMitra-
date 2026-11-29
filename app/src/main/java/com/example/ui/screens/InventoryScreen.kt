package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.local.ProductEntity
import com.example.ui.DukaanViewModel
import com.example.ui.components.OfflineQueueBanner
import com.example.ui.components.formatInr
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
import com.example.ui.theme.SemanticRed
import com.example.ui.theme.SemanticRedSoft
import com.example.ui.theme.TabularAmountMedium
import com.example.ui.theme.TabularAmountSmall

@Composable
fun InventoryScreen(
  viewModel: DukaanViewModel,
  onVoiceStockCheck: () -> Unit,
) {
  val products by viewModel.products.collectAsState()
  val lowStock by viewModel.lowStockProducts.collectAsState()
  val pendingOps by viewModel.pendingOperations.collectAsState()
  val isOffline by viewModel.simulatedOffline.collectAsState()

  var searchQuery by remember { mutableStateOf("") }
  var filterLowOnly by remember { mutableStateOf(false) }
  var showAddProduct by remember { mutableStateOf(false) }
  var editingProduct by remember { mutableStateOf<ProductEntity?>(null) }

  val filtered =
    remember(products, searchQuery, filterLowOnly) {
      products.filter { p ->
        val matchesText =
          searchQuery.isBlank() ||
            p.name.contains(searchQuery, ignoreCase = true) ||
            p.hindiAliases.contains(searchQuery, ignoreCase = true) ||
            p.category.contains(searchQuery, ignoreCase = true)
        val matchesLow = !filterLowOnly || p.quantity <= p.minThreshold
        matchesText && matchesLow
      }
    }

  val totalStockValue = remember(products) { products.sumOf { it.quantity * it.pricePerUnit } }

  LazyColumn(
    modifier = Modifier.fillMaxSize().background(KiranaCanvas),
    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp),
    verticalArrangement = Arrangement.spacedBy(14.dp),
  ) {
    item {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Column {
          Text(
            text = "Dukaan Stock",
            style = MaterialTheme.typography.headlineMedium,
            color = InkPrimary,
          )
          Text(
            text = "${products.size} Items · Kul Maal: ${formatInr(totalStockValue)}",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Button(
          onClick = { showAddProduct = true },
          colors = ButtonDefaults.buttonColors(containerColor = ForestTeal, contentColor = Color.White),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier.height(44.dp),
        ) {
          Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(4.dp))
          Text("Add Item")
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

    // Low Stock Alert Strip
    if (lowStock.isNotEmpty()) {
      item {
        Surface(
          onClick = { filterLowOnly = !filterLowOnly },
          shape = RoundedCornerShape(16.dp),
          color = SemanticRedSoft,
          border = BorderStroke(1.dp, SemanticRed.copy(alpha = 0.35f)),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Row(
            modifier = Modifier.padding(14.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
          ) {
            Row(modifier = Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Rounded.Warning,
                contentDescription = "Low Stock Alert",
                tint = SemanticRed,
                modifier = Modifier.size(24.dp),
              )
              Spacer(modifier = Modifier.width(10.dp))
              Column {
                Text(
                  text = "${lowStock.size} Items Kam Stock Mein Hain",
                  style = MaterialTheme.typography.titleMedium,
                  color = SemanticRed,
                )
                Text(
                  text = lowStock.take(3).joinToString(", ") { it.name.substringBefore(" (") },
                  style = MaterialTheme.typography.bodyMedium,
                  color = InkPrimary,
                  maxLines = 1,
                  overflow = TextOverflow.Ellipsis,
                )
              }
            }
            Text(
              text = if (filterLowOnly) "Sabhi" else "Dekhein",
              style = MaterialTheme.typography.labelLarge,
              color = SemanticRed,
              fontWeight = FontWeight.Bold,
            )
          }
        }
      }
    }

    // Search + Voice Stock Search + Segmented Filter
    item {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(
          modifier = Modifier.fillMaxWidth(),
          verticalAlignment = Alignment.CenterVertically,
          horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
          OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            placeholder = { Text("Maggi, Atta, Oil, Salt khojein...") },
            leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = InkSecondary) },
            singleLine = true,
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier.weight(1f),
          )
          Surface(
            onClick = onVoiceStockCheck,
            shape = RoundedCornerShape(14.dp),
            color = SaffronAccent,
            modifier = Modifier.size(54.dp),
          ) {
            Box(contentAlignment = Alignment.Center) {
              Icon(
                imageVector = Icons.Rounded.Mic,
                contentDescription = "Voice stock search",
                tint = Color.White,
                modifier = Modifier.size(24.dp),
              )
            }
          }
        }

        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .clip(RoundedCornerShape(12.dp))
              .background(KiranaSurfaceMuted)
              .padding(4.dp),
          horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
          listOf(false to "Sabhi Items (${products.size})", true to "Kam Stock (${lowStock.size})")
            .forEach { (isLowTab, label) ->
              val selected = filterLowOnly == isLowTab
              Box(
                modifier =
                  Modifier
                    .weight(1f)
                    .height(40.dp)
                    .clip(RoundedCornerShape(9.dp))
                    .background(if (selected) KiranaSurface else Color.Transparent)
                    .clickable { filterLowOnly = isLowTab },
                contentAlignment = Alignment.Center,
              ) {
                Text(
                  text = label,
                  style = MaterialTheme.typography.labelMedium,
                  fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                  color = if (selected) ForestTeal else InkSecondary,
                )
              }
            }
        }
      }
    }

    // Inventory Cards
    items(filtered, key = { it.id }) { product ->
      ProductStockCard(product = product, onEdit = { editingProduct = product })
    }
  }

  if (showAddProduct) {
    AddProductDialog(
      onDismiss = { showAddProduct = false },
      onSave = { name, aliases, category, qty, unit, minT, price ->
        viewModel.addProduct(name, aliases, category, qty, unit, minT, price) { res ->
          if (res.isSuccess) showAddProduct = false
        }
      },
    )
  }

  editingProduct?.let { prod ->
    UpdateStockDialog(
      product = prod,
      onDismiss = { editingProduct = null },
      onConfirmUpdate = { newQty, newThreshold ->
        viewModel.updateProductStockManual(prod.id, newQty, newThreshold) {
          editingProduct = null
        }
      },
    )
  }
}

@Composable
private fun ProductStockCard(
  product: ProductEntity,
  onEdit: () -> Unit,
) {
  val isLow = product.quantity <= product.minThreshold
  val progress =
    if (product.minThreshold > 0) (product.quantity.toFloat() / (product.minThreshold * 2f)).coerceIn(0.05f, 1f)
    else 1f

  Surface(
    onClick = onEdit,
    shape = RoundedCornerShape(16.dp),
    color = KiranaSurface,
    border = BorderStroke(1.dp, if (isLow) SemanticRed.copy(alpha = 0.45f) else KiranaBorder),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.Top,
      ) {
        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
          Text(
            text = product.name,
            style = MaterialTheme.typography.titleMedium,
            color = InkPrimary,
          )
          Text(
            text = "${product.category} · Rate ${formatInr(product.pricePerUnit)} · Min ${product.minThreshold} ${product.unit}",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Spacer(modifier = Modifier.width(8.dp))
        Column(horizontalAlignment = Alignment.End) {
          Text(
            text = "${product.quantity} ${product.unit}",
            style = TabularAmountMedium,
            color = if (isLow) SemanticRed else ForestTeal,
          )
          if (isLow) {
            Row(verticalAlignment = Alignment.CenterVertically) {
              Icon(
                imageVector = Icons.Rounded.Warning,
                contentDescription = "Low Stock",
                tint = SemanticRed,
                modifier = Modifier.size(14.dp),
              )
              Spacer(modifier = Modifier.width(3.dp))
              Text(
                text = "Kam Stock",
                style = MaterialTheme.typography.labelSmall,
                color = SemanticRed,
                fontWeight = FontWeight.Bold,
              )
            }
          } else {
            Text(
              text = "Stock OK",
              style = MaterialTheme.typography.labelSmall,
              color = SemanticGreen,
            )
          }
        }
      }

      LinearProgressIndicator(
        progress = { progress },
        modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(4.dp)),
        color = if (isLow) SemanticRed else ForestTeal,
        trackColor = KiranaSurfaceMuted,
      )

      Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
      ) {
        Text(
          text = "SKU: ${product.skuCode}",
          style = MaterialTheme.typography.labelSmall,
          color = InkMuted,
        )
        Row(verticalAlignment = Alignment.CenterVertically) {
          Icon(
            imageVector = Icons.Rounded.Edit,
            contentDescription = null,
            tint = ForestTeal,
            modifier = Modifier.size(15.dp),
          )
          Spacer(modifier = Modifier.width(4.dp))
          Text(
            text = "Update Stock / Limit",
            style = MaterialTheme.typography.labelMedium,
            color = ForestTeal,
            fontWeight = FontWeight.SemiBold,
          )
        }
      }
    }
  }
}

@Composable
private fun AddProductDialog(
  onDismiss: () -> Unit,
  onSave: (name: String, aliases: String, category: String, qty: Int, unit: String, minThreshold: Int, price: Double) -> Unit,
) {
  var name by remember { mutableStateOf("") }
  var aliases by remember { mutableStateOf("") }
  var category by remember { mutableStateOf("Staples") }
  var qty by remember { mutableStateOf("20") }
  var unit by remember { mutableStateOf("packets") }
  var minThreshold by remember { mutableStateOf("10") }
  var price by remember { mutableStateOf("50") }

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text("Naya Product Add Karein") },
    text = {
      Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        OutlinedTextField(
          value = name,
          onValueChange = { name = it },
          label = { Text("Product Name *") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = aliases,
          onValueChange = { aliases = it },
          label = { Text("Voice Keywords (e.g. chini, sugar)") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          OutlinedTextField(
            value = qty,
            onValueChange = { qty = it.filter { c -> c.isDigit() } },
            label = { Text("Stock Qty") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.weight(1f),
          )
          OutlinedTextField(
            value = unit,
            onValueChange = { unit = it },
            label = { Text("Unit") },
            singleLine = true,
            modifier = Modifier.weight(1f),
          )
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          OutlinedTextField(
            value = minThreshold,
            onValueChange = { minThreshold = it.filter { c -> c.isDigit() } },
            label = { Text("Min Alert") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.weight(1f),
          )
          OutlinedTextField(
            value = price,
            onValueChange = { price = it.filter { c -> c.isDigit() } },
            label = { Text("Price (₹)") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.weight(1f),
          )
        }
      }
    },
    confirmButton = {
      Button(
        onClick = {
          val q = qty.toIntOrNull() ?: 0
          val m = minThreshold.toIntOrNull() ?: 5
          val p = price.toDoubleOrNull() ?: 10.0
          if (name.trim().length >= 2) {
            onSave(name, aliases, category, q, unit, m, p)
          }
        },
        colors = ButtonDefaults.buttonColors(containerColor = ForestTeal),
      ) {
        Text("Save Product")
      }
    },
    dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } },
  )
}

@Composable
private fun UpdateStockDialog(
  product: ProductEntity,
  onDismiss: () -> Unit,
  onConfirmUpdate: (newQuantity: Int, newThreshold: Int) -> Unit,
) {
  var qtyText by remember { mutableStateOf(product.quantity.toString()) }
  var thresholdText by remember { mutableStateOf(product.minThreshold.toString()) }
  var stepConfirm by remember { mutableStateOf(false) }

  val parsedQty = qtyText.toIntOrNull() ?: product.quantity
  val parsedThreshold = thresholdText.toIntOrNull() ?: product.minThreshold

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text(if (!stepConfirm) product.name else "Stock Update Confirm Karein") },
    text = {
      if (!stepConfirm) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text(
            text = "Abhi stock: ${product.quantity} ${product.unit}",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
          Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf(-5, -1, +5, +10).forEach { delta ->
              Surface(
                onClick = { qtyText = (parsedQty + delta).coerceAtLeast(0).toString() },
                shape = RoundedCornerShape(10.dp),
                color = ForestTealSoft,
                modifier = Modifier.weight(1f).height(40.dp),
              ) {
                Box(contentAlignment = Alignment.Center) {
                  Text(
                    text = if (delta > 0) "+$delta" else "$delta",
                    style = TabularAmountSmall,
                    color = ForestTeal,
                  )
                }
              }
            }
          }
          OutlinedTextField(
            value = qtyText,
            onValueChange = { qtyText = it.filter { c -> c.isDigit() } },
            label = { Text("Nayi Quantity (${product.unit})") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
          OutlinedTextField(
            value = thresholdText,
            onValueChange = { thresholdText = it.filter { c -> c.isDigit() } },
            label = { Text("Minimum Low-Stock Alert Limit") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
        }
      } else {
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text(
            text =
              "${product.name} ka stock ${product.quantity} se $parsedQty ${product.unit} aur min alert $parsedThreshold set karna hai?",
            style = MaterialTheme.typography.bodyLarge,
            color = InkPrimary,
          )
          if (parsedQty <= parsedThreshold) {
            Text(
              text = "Note: Yeh quantity minimum alert ($parsedThreshold) se kam hai, isliye Low-Stock Warning dikhegi.",
              style = MaterialTheme.typography.bodyMedium,
              color = SemanticRed,
            )
          }
        }
      }
    },
    confirmButton = {
      if (!stepConfirm) {
        Button(
          onClick = { stepConfirm = true },
          colors = ButtonDefaults.buttonColors(containerColor = SaffronAccent),
        ) {
          Text("Verify Update")
        }
      } else {
        Button(
          onClick = { onConfirmUpdate(parsedQty, parsedThreshold) },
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
