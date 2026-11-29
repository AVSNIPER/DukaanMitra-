package com.example.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val DarkColorScheme =
  darkColorScheme(
    primary = Color(0xFF47B38C),
    onPrimary = Color(0xFF04261B),
    primaryContainer = ForestTealDark,
    onPrimaryContainer = ForestTealSoft,
    secondary = Color(0xFFF28B54),
    onSecondary = Color(0xFF2B1002),
    secondaryContainer = Color(0xFF5A240B),
    onSecondaryContainer = SaffronSoft,
    background = DarkCanvas,
    onBackground = DarkInkPrimary,
    surface = DarkSurface,
    onSurface = DarkInkPrimary,
    surfaceVariant = DarkSurfaceMuted,
    onSurfaceVariant = DarkInkSecondary,
    outline = DarkBorder,
    error = Color(0xFFF87171),
    onError = Color(0xFF3A0808),
  )

private val LightColorScheme =
  lightColorScheme(
    primary = ForestTeal,
    onPrimary = Color.White,
    primaryContainer = ForestTealSoft,
    onPrimaryContainer = ForestTealText,
    secondary = SaffronAccent,
    onSecondary = Color.White,
    secondaryContainer = SaffronSoft,
    onSecondaryContainer = SaffronAccentDark,
    background = KiranaCanvas,
    onBackground = InkPrimary,
    surface = KiranaSurface,
    onSurface = InkPrimary,
    surfaceVariant = KiranaSurfaceMuted,
    onSurfaceVariant = InkSecondary,
    outline = KiranaBorder,
    error = SemanticRed,
    onError = Color.White,
  )

@Composable
fun MyApplicationTheme(
  darkTheme: Boolean = false,
  content: @Composable () -> Unit,
) {
  val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme
  MaterialTheme(colorScheme = colorScheme, typography = Typography, content = content)
}

@Composable
fun DukaanMitraTheme(
  darkTheme: Boolean = isSystemInDarkTheme(),
  content: @Composable () -> Unit,
) {
  // Prefer crisp daylight kirana theme by default for shop-counter legibility
  MyApplicationTheme(darkTheme = darkTheme && false, content = content)
}
