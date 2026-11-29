import type { AppLanguage } from '../types';
import { getLanguageOption } from './i18n';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface WindowWithSpeech extends Window {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
}

export function isWebSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as WindowWithSpeech;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function speakHindiHinglish(text: string, lang: AppLanguage, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const clean = text
      .replace(/₹/g, lang === 'ENGLISH' ? 'rupees ' : 'rupaye ')
      .replace(/\n/g, '. ')
      .replace(/·/g, ', ');
    const utterance = new SpeechSynthesisUtterance(clean);
    const targetLang = getLanguageOption(lang).speechLocale;
    utterance.lang = targetLang;
    utterance.rate = 0.98;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(targetLang.split('-')[0].toLowerCase())) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('hi')) ||
      voices.find((v) => v.lang.toLowerCase().includes('in'));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Gracefully skip if browser restricts autoplay audio
  }
}

export function stopSpeaking(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }
}

export function startBrowserSpeechRecognition(opts: {
  lang: AppLanguage;
  onStart: () => void;
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onNoiseOrUnclear: () => void;
  onEnd: () => void;
  onUnavailable: (reason: string) => void;
}): (() => void) | null {
  const w = window as WindowWithSpeech;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    opts.onUnavailable(
      'Is browser mein live mic recognition available nahi hai. Aap neeche Quick Voice Demos ya Manual Type use kar sakte hain.'
    );
    return null;
  }

  try {
    const recognition = new Ctor();
    recognition.lang = getLanguageOption(opts.lang).speechLocale;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 2;

    let gotFinal = false;

    recognition.onstart = () => opts.onStart();
    recognition.onresult = (event) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const alt = res[0];
        if (!alt) continue;
        if (res.isFinal) {
          gotFinal = true;
          const transcript = alt.transcript.trim();
          const conf = alt.confidence;
          if (!transcript || (conf > 0 && conf < 0.42)) {
            opts.onNoiseOrUnclear();
          } else {
            opts.onFinal(transcript);
          }
        } else {
          interim += alt.transcript;
        }
      }
      if (interim.trim()) opts.onPartial(interim.trim());
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        opts.onUnavailable(
          'Microphone permission blocked hai. Kripya mic allow karein ya neeche type karke bolein.'
        );
      } else if (event.error === 'no-speech' || event.error === 'audio-capture') {
        opts.onNoiseOrUnclear();
      } else if (event.error !== 'aborted') {
        opts.onNoiseOrUnclear();
      }
    };

    recognition.onend = () => {
      opts.onEnd();
      if (!gotFinal) {
        // Silent stop handled via onerror if needed
      }
    };

    recognition.start();
    return () => {
      try {
        recognition.stop();
      } catch {
        // Ignore
      }
    };
  } catch {
    opts.onUnavailable('Microphone start nahi ho saka. Aap neeche Quick Voice Demos ya Type use karein.');
    return null;
  }
}
