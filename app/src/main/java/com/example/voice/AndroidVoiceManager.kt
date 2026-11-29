package com.example.voice

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.speech.tts.TextToSpeech
import java.util.Locale

class AndroidVoiceManager(
  private val context: Context,
  private val onPartialResult: (String) -> Unit,
  private val onFinalResult: (String) -> Unit,
  private val onNoisyOrUnclear: () -> Unit,
  private val onListeningChanged: (Boolean) -> Unit,
  private val onRmsChanged: (Float) -> Unit,
  private val onUnavailable: (String) -> Unit,
) {
  private var speechRecognizer: SpeechRecognizer? = null
  private var tts: TextToSpeech? = null
  private var ttsReady: Boolean = false
  var ttsEnabled: Boolean = true

  init {
    try {
      tts =
        TextToSpeech(context.applicationContext) { status ->
          if (status == TextToSpeech.SUCCESS) {
            val hiIn = Locale("hi", "IN")
            val enIn = Locale("en", "IN")
            val res = tts?.setLanguage(hiIn)
            if (res == TextToSpeech.LANG_MISSING_DATA || res == TextToSpeech.LANG_NOT_SUPPORTED) {
              tts?.setLanguage(enIn)
            }
            tts?.setSpeechRate(0.96f)
            ttsReady = true
          }
        }
    } catch (_: Exception) {
      ttsReady = false
    }
  }

  fun setLanguageMode(languageTag: String) {
    if (!ttsReady) return
    val locale =
      when (languageTag) {
        "hi-IN" -> Locale("hi", "IN")
        "en-IN" -> Locale("en", "IN")
        else -> Locale("hi", "IN")
      }
    tts?.setLanguage(locale)
  }

  fun speak(text: String) {
    if (!ttsEnabled || !ttsReady) return
    val cleanForSpeech =
      text
        .replace("₹", "rupaye ")
        .replace("\n", ". ")
        .replace("·", ", ")
    try {
      tts?.speak(cleanForSpeech, TextToSpeech.QUEUE_FLUSH, null, "dukaan-${System.currentTimeMillis()}")
    } catch (_: Exception) {
      // Ignore TTS hardware failures on headless emulators
    }
  }

  fun stopSpeaking() {
    try {
      tts?.stop()
    } catch (_: Exception) {
    }
  }

  fun startListening(languageTag: String = "en-IN") {
    stopSpeaking()
    if (!SpeechRecognizer.isRecognitionAvailable(context)) {
      onUnavailable("Is device par voice recognition service uplabdh nahi hai. Aap neeche bolne ke quick buttons ya text input use kar sakte hain.")
      return
    }
    try {
      speechRecognizer?.destroy()
      val recognizer = SpeechRecognizer.createSpeechRecognizer(context)
      speechRecognizer = recognizer
      recognizer.setRecognitionListener(
        object : RecognitionListener {
          override fun onReadyForSpeech(params: Bundle?) {
            onListeningChanged(true)
          }

          override fun onBeginningOfSpeech() {}

          override fun onRmsChanged(rmsdB: Float) {
            onRmsChanged(rmsdB.coerceIn(0f, 12f))
          }

          override fun onBufferReceived(buffer: ByteArray?) {}

          override fun onEndOfSpeech() {
            onListeningChanged(false)
          }

          override fun onError(error: Int) {
            onListeningChanged(false)
            when (error) {
              SpeechRecognizer.ERROR_NO_MATCH,
              SpeechRecognizer.ERROR_SPEECH_TIMEOUT,
              SpeechRecognizer.ERROR_AUDIO -> onNoisyOrUnclear()
              SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ->
                onUnavailable("Microphone permission chahiye. Kripya allow karein ya type karein.")
              SpeechRecognizer.ERROR_NETWORK,
              SpeechRecognizer.ERROR_NETWORK_TIMEOUT ->
                onUnavailable("Voice recognition ke liye network slow hai. Aap neeche type karke bhi bol sakte hain.")
              else -> onNoisyOrUnclear()
            }
          }

          override fun onResults(results: Bundle?) {
            onListeningChanged(false)
            val matches = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
            val scores = results?.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES)
            val top = matches?.firstOrNull()?.trim()
            val confidence = scores?.firstOrNull() ?: 1.0f
            if (top.isNullOrEmpty() || (confidence in 0.01f..0.42f)) {
              onNoisyOrUnclear()
            } else {
              onFinalResult(top)
            }
          }

          override fun onPartialResults(partialResults: Bundle?) {
            val partial =
              partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
            if (!partial.isNullOrBlank()) {
              onPartialResult(partial)
            }
          }

          override fun onEvent(eventType: Int, params: Bundle?) {}
        }
      )

      val intent =
        Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
          putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
          putExtra(RecognizerIntent.EXTRA_LANGUAGE, languageTag)
          putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, languageTag)
          putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
          putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
        }
      recognizer.startListening(intent)
    } catch (_: Exception) {
      onListeningChanged(false)
      onUnavailable("Microphone start nahi ho saka. Aap quick voice demos ya text input use kar sakte hain.")
    }
  }

  fun stopListening() {
    onListeningChanged(false)
    try {
      speechRecognizer?.stopListening()
    } catch (_: Exception) {
    }
  }

  fun release() {
    try {
      speechRecognizer?.destroy()
      speechRecognizer = null
      tts?.stop()
      tts?.shutdown()
      tts = null
    } catch (_: Exception) {
    }
  }
}
