package com.example

import android.Manifest
import android.content.pm.PackageManager
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.rounded.AccountBalanceWallet
import androidx.compose.material.icons.rounded.BarChart
import androidx.compose.material.icons.rounded.Home
import androidx.compose.material.icons.rounded.Inventory2
import androidx.compose.material3.Badge
import androidx.compose.material3.BadgedBox
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.core.content.ContextCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ui.DukaanViewModel
import com.example.ui.screens.HomeVoiceScreen
import com.example.ui.screens.InventoryScreen
import com.example.ui.screens.KhataScreen
import com.example.ui.screens.SalesDashboardScreen
import com.example.ui.screens.SimulatedCallOverlay
import com.example.ui.theme.DukaanMitraTheme
import com.example.ui.theme.ForestTeal
import com.example.ui.theme.ForestTealSoft
import com.example.ui.theme.InkSecondary
import com.example.ui.theme.KiranaSurface
import com.example.ui.theme.SemanticRed

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    enableEdgeToEdge()
    setContent {
      DukaanMitraTheme {
        DukaanMitraApp()
      }
    }
  }
}

@Composable
fun DukaanMitraApp(viewModel: DukaanViewModel = viewModel()) {
  val context = LocalContext.current
  var selectedTab by rememberSaveable { mutableIntStateOf(0) }
  val lowStock by viewModel.lowStockProducts.collectAsState()
  val snackbarMessage by viewModel.snackbarMessage.collectAsState()
  val snackbarHostState = remember { SnackbarHostState() }

  LaunchedEffect(snackbarMessage) {
    snackbarMessage?.let { msg ->
      snackbarHostState.showSnackbar(msg)
      viewModel.clearSnackbar()
    }
  }

  val audioPermissionLauncher =
    rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
      if (granted) {
        viewModel.startMicListening()
      } else {
        viewModel.showSnackbar(
          "Mic permission nahi mili — aap quick buttons ya manual type use kar sakte hain."
        )
        viewModel.toggleManualInputFallback()
      }
    }

  val requestMicAndListen = {
    val hasPermission =
      ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) ==
        PackageManager.PERMISSION_GRANTED
    if (hasPermission) {
      viewModel.startMicListening()
    } else {
      audioPermissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
    }
  }

  Scaffold(
    modifier = Modifier.fillMaxSize(),
    snackbarHost = { SnackbarHost(hostState = snackbarHostState) },
    bottomBar = {
      NavigationBar(
        containerColor = KiranaSurface,
        tonalElevation = 2.dp,
      ) {
        val navItems =
          listOf(
            Triple(0, "Home", Icons.Rounded.Home),
            Triple(1, "Khata", Icons.Rounded.AccountBalanceWallet),
            Triple(2, "Stock", Icons.Rounded.Inventory2),
            Triple(3, "Sales", Icons.Rounded.BarChart),
          )
        navItems.forEach { (idx, label, icon) ->
          NavigationBarItem(
            selected = selectedTab == idx,
            onClick = { selectedTab = idx },
            icon = {
              if (idx == 2 && lowStock.isNotEmpty()) {
                BadgedBox(
                  badge = {
                    Badge(containerColor = SemanticRed, contentColor = Color.White) {
                      Text("${lowStock.size}")
                    }
                  }
                ) {
                  Icon(icon, contentDescription = label)
                }
              } else {
                Icon(icon, contentDescription = label)
              }
            },
            label = {
              Text(
                text = label,
                fontWeight = if (selectedTab == idx) FontWeight.Bold else FontWeight.Medium,
                maxLines = 1,
              )
            },
            colors =
              NavigationBarItemDefaults.colors(
                selectedIconColor = ForestTeal,
                selectedTextColor = ForestTeal,
                indicatorColor = ForestTealSoft,
                unselectedIconColor = InkSecondary,
                unselectedTextColor = InkSecondary,
              ),
          )
        }
      }
    },
  ) { innerPadding ->
    Box(modifier = Modifier.fillMaxSize().padding(innerPadding)) {
      when (selectedTab) {
        0 ->
          HomeVoiceScreen(
            viewModel = viewModel,
            onRequestMicAndListen = requestMicAndListen,
            onNavigateToTab = { selectedTab = it },
          )
        1 -> KhataScreen(viewModel = viewModel)
        2 ->
          InventoryScreen(
            viewModel = viewModel,
            onVoiceStockCheck = {
              selectedTab = 0
              viewModel.openVoiceAssistant(startFresh = false)
              requestMicAndListen()
            },
          )
        3 -> SalesDashboardScreen(viewModel = viewModel)
      }
    }
  }

  // Full-screen Simulated Phone Call Experience
  SimulatedCallOverlay(
    viewModel = viewModel,
    onRequestMicAndListen = requestMicAndListen,
  )
}
