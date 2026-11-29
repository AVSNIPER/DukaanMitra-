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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.Chat
import androidx.compose.material.icons.rounded.Add
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material.icons.rounded.ContentCopy
import androidx.compose.material.icons.rounded.Delete
import androidx.compose.material.icons.rounded.Edit
import androidx.compose.material.icons.rounded.PersonAdd
import androidx.compose.material.icons.rounded.Search
import androidx.compose.material.icons.rounded.Sms
import androidx.compose.material3.AlertDialog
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
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import android.content.Intent
import android.net.Uri
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.local.CustomerEntity
import com.example.data.local.KhataTransactionEntity
import com.example.ui.DukaanViewModel
import com.example.ui.components.OfflineQueueBanner
import com.example.ui.components.formatInr
import com.example.ui.components.formatPhoneDisplay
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
import com.example.ui.theme.SemanticGreenSoft
import com.example.ui.theme.SemanticRed
import com.example.ui.theme.SemanticRedSoft
import com.example.ui.theme.TabularAmountLarge
import com.example.ui.theme.TabularAmountMedium
import com.example.ui.theme.TabularAmountSmall

@Composable
fun KhataScreen(viewModel: DukaanViewModel) {
  val customers by viewModel.customers.collectAsState()
  val totalUdhaar by viewModel.totalUdhaar.collectAsState()
  val todayPayments by viewModel.todayPayments.collectAsState()
  val pendingOps by viewModel.pendingOperations.collectAsState()
  val isOffline by viewModel.simulatedOffline.collectAsState()

  var selectedCustomerId by remember { mutableStateOf<Long?>(null) }
  var searchQuery by remember { mutableStateOf("") }
  var filterIndex by remember { mutableStateOf(0) } // 0: Sabhi, 1: Baaki, 2: Clear
  var showAddCustomerDialog by remember { mutableStateOf(false) }

  if (selectedCustomerId != null) {
    CustomerDetailView(
      customerId = selectedCustomerId!!,
      viewModel = viewModel,
      onBack = { selectedCustomerId = null },
    )
    return
  }

  val duplicateNameCounts = remember(customers) { customers.groupingBy { it.name.lowercase() }.eachCount() }

  val filteredCustomers =
    remember(customers, searchQuery, filterIndex) {
      customers.filter { c ->
        val matchesSearch =
          searchQuery.isBlank() ||
            c.name.contains(searchQuery, ignoreCase = true) ||
            c.locality.contains(searchQuery, ignoreCase = true) ||
            c.phone.contains(searchQuery)
        val matchesFilter =
          when (filterIndex) {
            1 -> c.balance > 0
            2 -> c.balance == 0.0
            else -> true
          }
        matchesSearch && matchesFilter
      }
    }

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
            text = "Smart Digital Khata",
            style = MaterialTheme.typography.headlineMedium,
            color = InkPrimary,
          )
          Text(
            text = "${customers.size} Customers · Auto-Synced Ledger",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
        }
        Button(
          onClick = { showAddCustomerDialog = true },
          colors = ButtonDefaults.buttonColors(containerColor = ForestTeal, contentColor = Color.White),
          shape = RoundedCornerShape(12.dp),
          modifier = Modifier.height(44.dp),
        ) {
          Icon(imageVector = Icons.Rounded.PersonAdd, contentDescription = null, modifier = Modifier.size(18.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Naya Grahak")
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

    // Two-column Financial Summary
    item {
      Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = SemanticRedSoft,
          border = BorderStroke(1.dp, SemanticRed.copy(alpha = 0.25f)),
          modifier = Modifier.weight(1f),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("Kul Udhaar Baaki", style = MaterialTheme.typography.labelMedium, color = SemanticRed)
            Text(formatInr(totalUdhaar), style = TabularAmountLarge, color = SemanticRed)
            Text(
              "${customers.count { it.balance > 0 }} grahak par baaki",
              style = MaterialTheme.typography.labelSmall,
              color = InkSecondary,
            )
          }
        }
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = SemanticGreenSoft,
          border = BorderStroke(1.dp, SemanticGreen.copy(alpha = 0.25f)),
          modifier = Modifier.weight(1f),
        ) {
          Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("Aaj Jama Hua", style = MaterialTheme.typography.labelMedium, color = SemanticGreen)
            Text(formatInr(todayPayments), style = TabularAmountLarge, color = SemanticGreen)
            Text(
              "Vasooli received",
              style = MaterialTheme.typography.labelSmall,
              color = InkSecondary,
            )
          }
        }
      }
    }

    // Search Bar + Filter Tabs
    item {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        OutlinedTextField(
          value = searchQuery,
          onValueChange = { searchQuery = it },
          placeholder = { Text("Naam, mohalla ya phone se khojein...") },
          leadingIcon = { Icon(Icons.Rounded.Search, contentDescription = null, tint = InkSecondary) },
          singleLine = true,
          shape = RoundedCornerShape(14.dp),
          modifier = Modifier.fillMaxWidth(),
        )
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .clip(RoundedCornerShape(12.dp))
              .background(KiranaSurfaceMuted)
              .padding(4.dp),
          horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
          listOf("Sabhi (${customers.size})", "Baaki Wale", "Clear (₹0)").forEachIndexed { idx, label ->
            val selected = filterIndex == idx
            Box(
              modifier =
                Modifier
                  .weight(1f)
                  .height(40.dp)
                  .clip(RoundedCornerShape(9.dp))
                  .background(if (selected) KiranaSurface else Color.Transparent)
                  .clickable { filterIndex = idx },
              contentAlignment = Alignment.Center,
            ) {
              Text(
                text = label,
                style = MaterialTheme.typography.labelMedium,
                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                color = if (selected) ForestTeal else InkSecondary,
                maxLines = 1,
              )
            }
          }
        }
      }
    }

    // Customer List
    if (filteredCustomers.isEmpty()) {
      item {
        Surface(
          shape = RoundedCornerShape(16.dp),
          color = KiranaSurface,
          border = BorderStroke(1.dp, KiranaBorder),
          modifier = Modifier.fillMaxWidth(),
        ) {
          Column(
            modifier = Modifier.padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
          ) {
            Text("Koi customer nahi mila", style = MaterialTheme.typography.titleMedium, color = InkPrimary)
            Spacer(modifier = Modifier.height(4.dp))
            Text(
              "Search badlein ya 'Naya Grahak' button se add karein.",
              style = MaterialTheme.typography.bodyMedium,
              color = InkSecondary,
            )
          }
        }
      }
    } else {
      items(filteredCustomers, key = { it.id }) { customer ->
        val isDuplicateName = (duplicateNameCounts[customer.name.lowercase()] ?: 0) > 1
        CustomerRowCard(
          customer = customer,
          isDuplicateName = isDuplicateName,
          onClick = { selectedCustomerId = customer.id },
        )
      }
    }
  }

  if (showAddCustomerDialog) {
    AddCustomerDialog(
      onDismiss = { showAddCustomerDialog = false },
      onSave = { name, locality, phone, opening ->
        viewModel.addCustomer(name, locality, phone, opening) { res ->
          if (res.isSuccess) showAddCustomerDialog = false
        }
      },
    )
  }
}

@Composable
private fun CustomerRowCard(
  customer: CustomerEntity,
  isDuplicateName: Boolean,
  onClick: () -> Unit,
) {
  val initials =
    customer.name
      .split(" ")
      .mapNotNull { it.firstOrNull()?.uppercaseChar() }
      .take(2)
      .joinToString("")

  Surface(
    onClick = onClick,
    shape = RoundedCornerShape(16.dp),
    color = KiranaSurface,
    border = BorderStroke(1.dp, KiranaBorder),
    modifier = Modifier.fillMaxWidth(),
  ) {
    Row(
      modifier = Modifier.padding(horizontal = 14.dp, vertical = 14.dp),
      verticalAlignment = Alignment.CenterVertically,
      horizontalArrangement = Arrangement.SpaceBetween,
    ) {
      Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.weight(1f)) {
        Box(
          modifier = Modifier.size(44.dp).clip(CircleShape).background(ForestTealSoft),
          contentAlignment = Alignment.Center,
        ) {
          Text(
            text = initials,
            style = MaterialTheme.typography.titleMedium,
            color = ForestTeal,
            fontWeight = FontWeight.Bold,
          )
        }
        Spacer(modifier = Modifier.width(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
          Text(
            text = customer.name,
            style = MaterialTheme.typography.titleMedium,
            color = InkPrimary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
          Text(
            text =
              "${customer.locality} · ${formatPhoneDisplay(customer.phone)}" +
                if (isDuplicateName) " · ID: ${customer.customerCode}" else "",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
          )
        }
      }

      Spacer(modifier = Modifier.width(8.dp))

      Row(verticalAlignment = Alignment.CenterVertically) {
        Column(horizontalAlignment = Alignment.End) {
          Text(
            text = formatInr(customer.balance),
            style = TabularAmountMedium,
            color = if (customer.balance > 0) SemanticRed else SemanticGreen,
          )
          Text(
            text = if (customer.balance > 0) "Baaki" else "Clear",
            style = MaterialTheme.typography.labelSmall,
            color = InkMuted,
          )
        }
        Spacer(modifier = Modifier.width(4.dp))
        Icon(
          imageVector = Icons.Rounded.ChevronRight,
          contentDescription = null,
          tint = InkMuted,
        )
      }
    }
  }
}

@Composable
private fun CustomerDetailView(
  customerId: Long,
  viewModel: DukaanViewModel,
  onBack: () -> Unit,
) {
  val customer by viewModel.observeCustomer(customerId).collectAsState(initial = null)
  val transactions by viewModel.observeCustomerTransactions(customerId).collectAsState(initial = emptyList())

  var txDialogType by remember { mutableStateOf<String?>(null) } // "UDHAAR" or "PAYMENT"
  var showReminderDialog by remember { mutableStateOf(false) }
  var showEditDialog by remember { mutableStateOf(false) }
  var showDeleteDialog by remember { mutableStateOf(false) }

  val currentCustomer = customer
  if (currentCustomer == null) {
    Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
      Text("Loading khata...", color = InkSecondary)
    }
    return
  }

  Column(modifier = Modifier.fillMaxSize().background(KiranaCanvas)) {
    // Top Back Bar
    Row(
      modifier =
        Modifier
          .fillMaxWidth()
          .background(ForestTeal)
          .padding(horizontal = 8.dp, vertical = 10.dp),
      verticalAlignment = Alignment.CenterVertically,
    ) {
      IconButton(onClick = onBack) {
        Icon(
          imageVector = Icons.AutoMirrored.Rounded.ArrowBack,
          contentDescription = "Back",
          tint = Color.White,
        )
      }
      Column(modifier = Modifier.weight(1f)) {
        Text(
          text = currentCustomer.name,
          style = MaterialTheme.typography.titleLarge,
          color = Color.White,
        )
        Text(
          text =
            "${currentCustomer.locality} · ${formatPhoneDisplay(currentCustomer.phone)} · ${currentCustomer.customerCode}",
          style = MaterialTheme.typography.labelSmall,
          color = Color.White.copy(alpha = 0.85f),
        )
      }
      Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
        OutlinedButton(
          onClick = { showEditDialog = true },
          border = BorderStroke(1.dp, Color.White.copy(alpha = 0.4f)),
          colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
          shape = RoundedCornerShape(10.dp),
          modifier = Modifier.height(38.dp),
        ) {
          Icon(
            imageVector = Icons.Rounded.Edit,
            contentDescription = "Edit Customer Details",
            modifier = Modifier.size(16.dp),
          )
          Spacer(modifier = Modifier.width(4.dp))
          Text("Edit", style = MaterialTheme.typography.labelMedium)
        }
        IconButton(onClick = { showDeleteDialog = true }) {
          Icon(
            imageVector = Icons.Rounded.Delete,
            contentDescription = "Delete Customer",
            tint = Color.White,
          )
        }
      }
    }

    LazyColumn(
      modifier = Modifier.weight(1f).fillMaxWidth(),
      contentPadding = PaddingValues(16.dp),
      verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
      // Account Balance Summary Card
      item {
        Surface(
          shape = RoundedCornerShape(18.dp),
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
                  text = "Kul Baaki Udhaar",
                  style = MaterialTheme.typography.labelMedium,
                  color = InkSecondary,
                )
                Text(
                  text = formatInr(currentCustomer.balance),
                  style = TabularAmountLarge,
                  color = if (currentCustomer.balance > 0) SemanticRed else SemanticGreen,
                )
              }
              Button(
                onClick = { showReminderDialog = true },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF157A3E), contentColor = Color.White),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.height(44.dp),
              ) {
                Icon(
                  imageVector = Icons.AutoMirrored.Rounded.Chat,
                  contentDescription = null,
                  tint = Color.White,
                  modifier = Modifier.size(18.dp),
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text("Share via WhatsApp", fontWeight = FontWeight.Bold)
              }
            }

            // Large Action Buttons
            Row(
              modifier = Modifier.fillMaxWidth(),
              horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
              Button(
                onClick = { txDialogType = "UDHAAR" },
                colors = ButtonDefaults.buttonColors(containerColor = SemanticRed, contentColor = Color.White),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.weight(1f).height(50.dp),
              ) {
                Icon(Icons.Rounded.Add, contentDescription = null, modifier = Modifier.size(18.dp))
                Spacer(modifier = Modifier.width(6.dp))
                Text("Udhaar Diya", fontWeight = FontWeight.Bold)
              }
              Button(
                onClick = { txDialogType = "PAYMENT" },
                colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen, contentColor = Color.White),
                shape = RoundedCornerShape(12.dp),
                modifier = Modifier.weight(1f).height(50.dp),
              ) {
                Text("Jama (Payment)", fontWeight = FontWeight.Bold)
              }
            }
          }
        }
      }

      item {
        Text(
          text = "Len-Den History (${transactions.size})",
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
      }

      items(transactions, key = { it.id }) { tx ->
        TransactionRow(tx = tx)
      }
    }
  }

  txDialogType?.let { type ->
    ManualKhataTransactionDialog(
      customer = currentCustomer,
      type = type,
      onDismiss = { txDialogType = null },
      onConfirmSave = { amount, note ->
        viewModel.recordManualKhataTx(
          customerId = currentCustomer.id,
          type = type,
          amount = amount,
          note = note,
        ) {
          txDialogType = null
        }
      },
    )
  }

  if (showReminderDialog) {
    PaymentReminderPreviewDialog(
      customer = currentCustomer,
      transactions = transactions,
      onDismiss = { showReminderDialog = false },
      onSentToast = { msg ->
        viewModel.showSnackbar(msg)
        showReminderDialog = false
      },
    )
  }

  if (showEditDialog) {
    EditCustomerDialog(
      customer = currentCustomer,
      onDismiss = { showEditDialog = false },
      onSave = { newName, newLocality, newPhone, onError ->
        viewModel.updateCustomer(currentCustomer.id, newName, newLocality, newPhone) { res ->
          res
            .onSuccess { showEditDialog = false }
            .onFailure { onError(it.message ?: "Customer details update nahi ho sake.") }
        }
      },
    )
  }

  if (showDeleteDialog) {
    AlertDialog(
      onDismissRequest = { showDeleteDialog = false },
      title = { Text("Customer Khata Delete Karein?", color = SemanticRed) },
      text = {
        Text(
          "Kya aap sach mein ${currentCustomer.name} (${currentCustomer.locality}) ka naam aur khata record delete karna chahte hain? Current balance: ${formatInr(currentCustomer.balance)}"
        )
      },
      confirmButton = {
        Button(
          onClick = {
            viewModel.deleteCustomer(currentCustomer.id) { res ->
              if (res.isSuccess) {
                showDeleteDialog = false
                onBack()
              }
            }
          },
          colors = ButtonDefaults.buttonColors(containerColor = SemanticRed),
        ) {
          Text("Haan, Delete Karein")
        }
      },
      dismissButton = {
        TextButton(onClick = { showDeleteDialog = false }) { Text("Cancel") }
      },
    )
  }
}

@Composable
private fun TransactionRow(tx: KhataTransactionEntity) {
  val isUdhaar = tx.type == "UDHAAR"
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
          text = if (isUdhaar) "Udhaar Diya" else "Payment Jama",
          style = MaterialTheme.typography.titleMedium,
          color = InkPrimary,
        )
        Text(
          text = tx.note,
          style = MaterialTheme.typography.bodyMedium,
          color = InkSecondary,
        )
        Text(
          text = "${formatTimestamp(tx.timestamp)} · ${tx.source} · ${tx.confirmationStatus}",
          style = MaterialTheme.typography.labelSmall,
          color = InkMuted,
        )
      }
      Column(horizontalAlignment = Alignment.End) {
        Text(
          text = "${if (isUdhaar) "+" else "-"}${formatInr(tx.amount)}",
          style = TabularAmountMedium,
          color = if (isUdhaar) SemanticRed else SemanticGreen,
        )
        Text(
          text = "Bal: ${formatInr(tx.balanceAfter)}",
          style = MaterialTheme.typography.labelSmall,
          color = InkMuted,
        )
      }
    }
  }
}

@Composable
private fun AddCustomerDialog(
  onDismiss: () -> Unit,
  onSave: (name: String, locality: String, phone: String, openingBalance: Double) -> Unit,
) {
  var name by remember { mutableStateOf("") }
  var locality by remember { mutableStateOf("") }
  var phone by remember { mutableStateOf("") }
  var opening by remember { mutableStateOf("") }
  var errorText by remember { mutableStateOf<String?>(null) }

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text("Naya Customer Jodein") },
    text = {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
          text = "Duplicate naam se bachne ke liye Locality aur 10-digit Mobile Number zaroori hai.",
          style = MaterialTheme.typography.bodyMedium,
          color = InkSecondary,
        )
        OutlinedTextField(
          value = name,
          onValueChange = { name = it },
          label = { Text("Customer Ka Naam *") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = locality,
          onValueChange = { locality = it },
          label = { Text("Mohalla / Locality * (e.g. Gandhi Road)") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = phone,
          onValueChange = { phone = it.filter { ch -> ch.isDigit() }.take(10) },
          label = { Text("Mobile Number (10 digits) *") },
          keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = opening,
          onValueChange = { opening = it.filter { ch -> ch.isDigit() } },
          label = { Text("Purana Baaki (Optional ₹)") },
          keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        if (errorText != null) {
          Text(errorText!!, color = SemanticRed, style = MaterialTheme.typography.bodyMedium)
        }
      }
    },
    confirmButton = {
      Button(
        onClick = {
          if (name.trim().length < 2 || locality.trim().length < 2 || phone.length != 10) {
            errorText = "Naam, locality aur 10-digit phone number sahi se bharein."
          } else {
            onSave(name, locality, phone, opening.toDoubleOrNull() ?: 0.0)
          }
        },
        colors = ButtonDefaults.buttonColors(containerColor = ForestTeal),
      ) {
        Text("Save Customer")
      }
    },
    dismissButton = {
      TextButton(onClick = onDismiss) { Text("Cancel") }
    },
  )
}

@Composable
private fun EditCustomerDialog(
  customer: CustomerEntity,
  onDismiss: () -> Unit,
  onSave: (name: String, locality: String, phone: String, onError: (String) -> Unit) -> Unit,
) {
  var name by remember(customer.id) { mutableStateOf(customer.name) }
  var locality by remember(customer.id) { mutableStateOf(customer.locality) }
  var phone by remember(customer.id) { mutableStateOf(customer.phone) }
  var errorText by remember { mutableStateOf<String?>(null) }

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text("Edit Customer Details") },
    text = {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text(
          text = "ID: ${customer.customerCode} · Naam, Address / Mohalla ya 10-digit Phone Number update karein.",
          style = MaterialTheme.typography.bodyMedium,
          color = InkSecondary,
        )
        OutlinedTextField(
          value = name,
          onValueChange = { name = it },
          label = { Text("Customer Ka Naam *") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = locality,
          onValueChange = { locality = it },
          label = { Text("Address / Mohalla (Locality) *") },
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        OutlinedTextField(
          value = phone,
          onValueChange = { phone = it.filter { ch -> ch.isDigit() }.take(10) },
          label = { Text("Mobile Number (10 digits) *") },
          keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
          singleLine = true,
          modifier = Modifier.fillMaxWidth(),
        )
        if (errorText != null) {
          Text(errorText!!, color = SemanticRed, style = MaterialTheme.typography.bodyMedium)
        }
      }
    },
    confirmButton = {
      Button(
        onClick = {
          if (name.trim().length < 2 || locality.trim().length < 2 || phone.length != 10) {
            errorText = "Naam, address/locality aur 10-digit phone number sahi se bharein."
          } else {
            onSave(name, locality, phone) { err -> errorText = err }
          }
        },
        colors = ButtonDefaults.buttonColors(containerColor = ForestTeal),
      ) {
        Text("Save Changes")
      }
    },
    dismissButton = {
      TextButton(onClick = onDismiss) { Text("Cancel") }
    },
  )
}

@Composable
private fun ManualKhataTransactionDialog(
  customer: CustomerEntity,
  type: String,
  onDismiss: () -> Unit,
  onConfirmSave: (amount: Double, note: String) -> Unit,
) {
  var amountText by remember { mutableStateOf("") }
  var noteText by remember { mutableStateOf("") }
  var stepConfirm by remember { mutableStateOf(false) }

  val parsedAmount = amountText.toDoubleOrNull() ?: 0.0
  val isUdhaar = type == "UDHAAR"

  AlertDialog(
    onDismissRequest = onDismiss,
    title = {
      Text(
        if (!stepConfirm) (if (isUdhaar) "Udhaar Likhna" else "Payment Jama Karna")
        else "Save Karne Se Pehle Confirm Karein"
      )
    },
    text = {
      if (!stepConfirm) {
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
          Text(
            text = "${customer.name} (${customer.locality}) · Abhi Baaki: ${formatInr(customer.balance)}",
            style = MaterialTheme.typography.bodyMedium,
            color = InkSecondary,
          )
          OutlinedTextField(
            value = amountText,
            onValueChange = { amountText = it.filter { ch -> ch.isDigit() } },
            label = { Text("Amount (₹) *") },
            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
          OutlinedTextField(
            value = noteText,
            onValueChange = { noteText = it },
            label = { Text("Note (e.g. Atta, Oil, Cash Jama)") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth(),
          )
        }
      } else {
        val newBal =
          if (isUdhaar) customer.balance + parsedAmount
          else (customer.balance - parsedAmount).coerceAtLeast(0.0)
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          Text(
            text =
              "${customer.name} (${customer.locality}) ke khata mein ${formatInr(parsedAmount)} ${if (isUdhaar) "udhaar add" else "payment jama"} karna hai?",
            style = MaterialTheme.typography.bodyLarge,
            color = InkPrimary,
          )
          Text(
            text = "Save ke baad naya baaki: ${formatInr(newBal)}",
            style = TabularAmountMedium,
            color = if (isUdhaar) SemanticRed else SemanticGreen,
          )
        }
      }
    },
    confirmButton = {
      if (!stepConfirm) {
        Button(
          onClick = { if (parsedAmount > 0) stepConfirm = true },
          enabled = parsedAmount > 0,
          colors = ButtonDefaults.buttonColors(containerColor = SaffronAccent),
        ) {
          Text("Aage Badhein (Verify)")
        }
      } else {
        Button(
          onClick = { onConfirmSave(parsedAmount, noteText) },
          colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen),
        ) {
          Text("Haan, Save Karein")
        }
      }
    },
    dismissButton = {
      TextButton(
        onClick = {
          if (stepConfirm) stepConfirm = false else onDismiss()
        }
      ) {
        Text(if (stepConfirm) "Amount Badlein" else "Cancel")
      }
    },
  )
}

@Composable
private fun PaymentReminderPreviewDialog(
  customer: CustomerEntity,
  transactions: List<KhataTransactionEntity>,
  onDismiss: () -> Unit,
  onSentToast: (String) -> Unit,
) {
  var messageType by remember(customer.id) {
    mutableStateOf(if (customer.balance > 0) "REMINDER" else "SUMMARY")
  }
  var channel by remember { mutableStateOf("WhatsApp") }
  val clipboard = LocalClipboardManager.current
  val context = LocalContext.current

  val recentLines =
    transactions.take(3).joinToString("\n") { tx ->
      val sign = if (tx.type == "UDHAAR") "+" else "-"
      val label = if (tx.type == "UDHAAR") "Udhaar" else "Jama"
      "• ${formatTimestamp(tx.timestamp)} — $label $sign${formatInr(tx.amount)} (${tx.note})"
    }

  val previewMessage =
    if (messageType == "REMINDER" && customer.balance > 0) {
      "Namaste ${customer.name} ji (${customer.locality}),\n" +
        "Amit Kushwaha Kirana Store (Amit Kushwaha) se aapka kul udhaar baaki ${formatInr(customer.balance)} hai.\n" +
        "Kripya suvidha anusar Cash ya UPI (amitkushwaha@upi) par jama kar dein.\n" +
        "Dhanyawad! — Amit Kushwaha · DukaanMitra Khata"
    } else {
      val balText = if (customer.balance > 0) formatInr(customer.balance) else "₹0 (Hisab Clear)"
      val txBlock = if (recentLines.isNotBlank()) "\nHaal ke Len-Den:\n$recentLines\n" else "\n"
      val upiLine = if (customer.balance > 0) "UPI: amitkushwaha@upi\n" else ""
      "Namaste ${customer.name} ji (${customer.locality}),\n" +
        "Amit Kushwaha Kirana Store (Amit Kushwaha) — Aapka Khata Balance Summary:\n" +
        "Kul Baaki Balance: $balText\n" +
        txBlock +
        upiLine +
        "Dhanyawad! — Amit Kushwaha · DukaanMitra Khata"
    }

  AlertDialog(
    onDismissRequest = onDismiss,
    title = { Text("Share via WhatsApp") },
    text = {
      Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        // Message Type selector: Payment Reminder vs Balance Summary
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .clip(RoundedCornerShape(10.dp))
              .background(KiranaSurfaceMuted)
              .padding(4.dp),
          horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
          listOf("REMINDER" to "Payment Reminder", "SUMMARY" to "Balance Summary").forEach { (key, label) ->
            val enabled = key != "REMINDER" || customer.balance > 0
            val selected = messageType == key
            Box(
              modifier =
                Modifier
                  .weight(1f)
                  .height(38.dp)
                  .clip(RoundedCornerShape(8.dp))
                  .background(if (selected) KiranaSurface else Color.Transparent)
                  .clickable(enabled = enabled) { messageType = key },
              contentAlignment = Alignment.Center,
            ) {
              Text(
                text = label,
                style = MaterialTheme.typography.labelSmall,
                color = if (!enabled) InkMuted else if (selected) ForestTeal else InkSecondary,
                fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                maxLines = 1,
              )
            }
          }
        }

        // Channel selector: WhatsApp vs SMS
        Row(
          modifier =
            Modifier
              .fillMaxWidth()
              .clip(RoundedCornerShape(10.dp))
              .background(KiranaSurfaceMuted)
              .padding(4.dp),
          horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
          listOf("WhatsApp", "SMS").forEach { tab ->
            val selected = channel == tab
            Box(
              modifier =
                Modifier
                  .weight(1f)
                  .height(36.dp)
                  .clip(RoundedCornerShape(8.dp))
                  .background(if (selected) KiranaSurface else Color.Transparent)
                  .clickable { channel = tab },
              contentAlignment = Alignment.Center,
            ) {
              Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(
                  imageVector =
                    if (tab == "WhatsApp") Icons.AutoMirrored.Rounded.Chat else Icons.Rounded.Sms,
                  contentDescription = null,
                  tint = if (selected) ForestTeal else InkSecondary,
                  modifier = Modifier.size(16.dp),
                )
                Spacer(modifier = Modifier.width(6.dp))
                Text(
                  text = tab,
                  style = MaterialTheme.typography.labelMedium,
                  color = if (selected) ForestTeal else InkSecondary,
                  fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
                )
              }
            }
          }
        }

        Text(
          text = "To: ${customer.name} (${formatPhoneDisplay(customer.phone)})",
          style = MaterialTheme.typography.labelMedium,
          color = InkSecondary,
        )

        Surface(
          shape = RoundedCornerShape(12.dp),
          color = if (channel == "WhatsApp") SemanticGreenSoft else KiranaSurfaceMuted,
          border = BorderStroke(1.dp, KiranaBorder),
        ) {
          Text(
            text = previewMessage,
            style = MaterialTheme.typography.bodyMedium,
            color = InkPrimary,
            modifier = Modifier.padding(12.dp),
          )
        }

        HorizontalDivider(color = KiranaBorder)

        TextButton(
          onClick = {
            clipboard.setText(AnnotatedString(previewMessage))
            onSentToast("$channel message copy ho gaya!")
          },
          modifier = Modifier.align(Alignment.End),
        ) {
          Icon(Icons.Rounded.ContentCopy, contentDescription = null, modifier = Modifier.size(16.dp))
          Spacer(modifier = Modifier.width(6.dp))
          Text("Message Copy Karein")
        }
      }
    },
    confirmButton = {
      Button(
        onClick = {
          if (channel == "WhatsApp") {
            val digits = customer.phone.filter { it.isDigit() }
            val waPhone = if (digits.length == 10) "91$digits" else digits
            val waUri = Uri.parse("https://wa.me/$waPhone?text=${Uri.encode(previewMessage)}")
            try {
              context.startActivity(Intent(Intent.ACTION_VIEW, waUri))
            } catch (_: Exception) {
              val shareIntent =
                Intent(Intent.ACTION_SEND).apply {
                  type = "text/plain"
                  putExtra(Intent.EXTRA_TEXT, previewMessage)
                }
              context.startActivity(Intent.createChooser(shareIntent, "Share via WhatsApp"))
            }
            onSentToast("WhatsApp share open ho raha hai (${customer.name}).")
          } else {
            onSentToast("SMS preview ready: ${customer.name} (${formatPhoneDisplay(customer.phone)}).")
          }
        },
        colors = ButtonDefaults.buttonColors(containerColor = SemanticGreen),
      ) {
        Text(if (channel == "WhatsApp") "Share via WhatsApp" else "Send SMS Preview")
      }
    },
    dismissButton = {
      TextButton(onClick = onDismiss) { Text("Band Karein") }
    },
  )
}
