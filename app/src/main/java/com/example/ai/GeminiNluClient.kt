package com.example.ai

import com.example.BuildConfig
import java.io.IOException
import java.util.concurrent.TimeUnit
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject

data class ParsedIntent(
  val intent: String, // ADD_UDHAAR, RECORD_PAYMENT, CHECK_SALES, CHECK_STOCK, UPDATE_STOCK, CHECK_BALANCE, ADD_SALE, DISAMBIGUATE, CONFIRM, CANCEL, CORRECT_AMOUNT, END_CONVERSATION, UNKNOWN
  val customerName: String? = null,
  val localityHint: String? = null,
  val phoneHint: String? = null,
  val amount: Double? = null,
  val productName: String? = null,
  val quantity: Int? = null,
  val stockDeltaMode: String? = null, // "ADD" or "SET"
  val paymentMode: String? = null, // "CASH" or "UPI"
  val confidence: Double = 0.9,
  val rawSource: String = "LOCAL", // "GEMINI" or "LOCAL"
)

class GeminiNluClient {
  private val client =
    OkHttpClient.Builder()
      .connectTimeout(8, TimeUnit.SECONDS)
      .readTimeout(12, TimeUnit.SECONDS)
      .build()

  fun isApiKeyConfigured(): Boolean {
    val key = BuildConfig.GEMINI_API_KEY
    return key.isNotBlank() && key != "MY_GEMINI_API_KEY"
  }

  suspend fun parseUtterance(
    utterance: String,
    customerNames: List<String>,
    productNames: List<String>,
    pendingStateHint: String,
  ): ParsedIntent? =
    withContext(Dispatchers.IO) {
      if (!isApiKeyConfigured()) return@withContext null

      val apiKey = BuildConfig.GEMINI_API_KEY
      val url =
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-4-hydrogen:generateContent?key=$apiKey"

      val systemPrompt =
        """
        You are the NLU engine for DukaanMitra, a voice-first AI business assistant for Indian kirana (grocery) shopkeepers.
        Understand Hindi (Devanagari & Romanized), English, Hinglish, and regional Indian variations (UP, Bihar, Maharashtra, Punjab, South India).
        Known customers: ${customerNames.joinToString(", ")}
        Known products: ${productNames.joinToString(", ")}
        Current dialog state: $pendingStateHint

        Return ONLY a valid JSON object (no markdown fences) with these exact keys:
        {
          "intent": one of ["ADD_UDHAAR","RECORD_PAYMENT","CHECK_SALES","CHECK_STOCK","UPDATE_STOCK","CHECK_BALANCE","ADD_SALE","DISAMBIGUATE","CONFIRM","CANCEL","CORRECT_AMOUNT","END_CONVERSATION","UNKNOWN"],
          "customerName": string or null,
          "localityHint": string or null,
          "phoneHint": string or null,
          "amount": number or null,
          "productName": string or null,
          "quantity": integer or null,
          "stockDeltaMode": "ADD" or "SET" or null,
          "paymentMode": "CASH" or "UPI" or null,
          "confidence": number between 0 and 1
        }
        Convert spoken Hindi numbers like "paanch sau" -> 500, "dedh sau" -> 150, "dhai sau" -> 250, "ek hazaar" -> 1000.
        If dialog state is AWAITING_CONFIRMATION and user says a different amount like "nahi 450 hai", set intent to "CORRECT_AMOUNT" and amount to 450.
        """
          .trimIndent()

      val requestBodyJson =
        JSONObject().apply {
          put(
            "systemInstruction",
            JSONObject().apply {
              put("parts", JSONArray().put(JSONObject().put("text", systemPrompt)))
            },
          )
          put(
            "contents",
            JSONArray()
              .put(
                JSONObject().apply {
                  put("role", "user")
                  put("parts", JSONArray().put(JSONObject().put("text", utterance)))
                }
              ),
          )
          put(
            "generationConfig",
            JSONObject().apply { put("responseMimeType", "application/json") },
          )
        }

      val request =
        Request.Builder()
          .url(url)
          .addHeader("User-Agent", "aistudio-build")
          .post(requestBodyJson.toString().toRequestBody("application/json".toMediaType()))
          .build()

      try {
        client.newCall(request).execute().use { response ->
          if (!response.isSuccessful) return@withContext null
          val bodyText = response.body?.string() ?: return@withContext null
          val root = JSONObject(bodyText)
          val text =
            root
              .optJSONArray("candidates")
              ?.optJSONObject(0)
              ?.optJSONObject("content")
              ?.optJSONArray("parts")
              ?.optJSONObject(0)
              ?.optString("text")
              ?.trim()
              ?: return@withContext null

          val cleanJson = text.removePrefix("```json").removePrefix("```").removeSuffix("```").trim()
          val parsed = JSONObject(cleanJson)
          ParsedIntent(
            intent = parsed.optString("intent", "UNKNOWN"),
            customerName = parsed.optNullableString("customerName"),
            localityHint = parsed.optNullableString("localityHint"),
            phoneHint = parsed.optNullableString("phoneHint"),
            amount = if (parsed.has("amount") && !parsed.isNull("amount")) parsed.optDouble("amount") else null,
            productName = parsed.optNullableString("productName"),
            quantity = if (parsed.has("quantity") && !parsed.isNull("quantity")) parsed.optInt("quantity") else null,
            stockDeltaMode = parsed.optNullableString("stockDeltaMode"),
            paymentMode = parsed.optNullableString("paymentMode"),
            confidence = parsed.optDouble("confidence", 0.9),
            rawSource = "GEMINI",
          )
        }
      } catch (_: IOException) {
        null
      } catch (_: Exception) {
        null
      }
    }

  private fun JSONObject.optNullableString(key: String): String? {
    if (!has(key) || isNull(key)) return null
    val value = optString(key).trim()
    return if (value.isEmpty() || value.equals("null", ignoreCase = true)) null else value
  }
}
