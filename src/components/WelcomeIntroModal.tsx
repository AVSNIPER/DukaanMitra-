import { Mic, Sparkles, Store, Volume2, X } from 'lucide-react';
import type { AppLanguage } from '../types';
import { WELCOME_INTRO_SPEECH, getWelcomeIntroSpeech } from '../utils/voiceEngine';

interface WelcomeIntroProps {
  language: AppLanguage;
  isOpenModal: boolean;
  onPlayWelcomeVoice: () => void;
  onOpenModal: () => void;
  onCloseModal: () => void;
}

export function WelcomeIntroBanner({
  language,
  onPlayWelcomeVoice,
  onOpenModal,
}: Omit<WelcomeIntroProps, 'isOpenModal' | 'onCloseModal'>) {
  const spokenText = getWelcomeIntroSpeech(language);

  return (
    <div
      role="region"
      aria-label="Welcome to DukaanMitra App Intro"
      className="mb-5 overflow-hidden rounded-2xl border-2 border-[#0E4D3B]/20 bg-gradient-to-r from-[#0E4D3B] via-[#125E48] to-[#083528] p-4 text-white shadow-sm"
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D9581A] text-white shadow-md">
            <Volume2 className="h-6 w-6 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FDE68A]">
                <Sparkles className="h-3 w-3" />
                Voice Welcome Intro Active
              </span>
              <span className="text-xs text-white/80">
                Amit Kushwaha Kirana Store
              </span>
            </div>
            <h2 className="mt-1 text-base font-extrabold tracking-tight text-white sm:text-lg">
              &ldquo;Welcome to DukaanMitra app!&rdquo;
            </h2>
            <p className="mt-0.5 text-xs text-white/85 leading-relaxed">
              {spokenText}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPlayWelcomeVoice}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D9581A] px-4 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#B34410] whitespace-nowrap"
          >
            <Volume2 className="h-4 w-4" />
            {language === 'HINDI'
              ? 'वेलकम आवाज़ सुनें'
              : language === 'ENGLISH'
                ? 'Speak Welcome Intro'
                : 'Welcome Aawaz Sunein'}
          </button>
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-white/20 whitespace-nowrap"
          >
            <Store className="h-4 w-4" />
            {language === 'HINDI'
              ? 'वेलकम स्क्रीन देखें'
              : language === 'ENGLISH'
                ? 'Welcome Intro Screen'
                : 'Welcome Intro Screen'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function WelcomeIntroModal({
  language,
  isOpenModal,
  onPlayWelcomeVoice,
  onCloseModal,
}: Omit<WelcomeIntroProps, 'onOpenModal'>) {
  if (!isOpenModal) return null;
  const spokenText = getWelcomeIntroSpeech(language) || WELCOME_INTRO_SPEECH;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Welcome to DukaanMitra App"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-[#0E4D3B] p-6 text-center text-white shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onCloseModal}
          aria-label="Close welcome intro"
          className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white/90 hover:bg-white/25"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#D9581A] shadow-lg">
          <Mic className="h-10 w-10 text-white" />
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-bold text-[#FDE68A]">
          <Sparkles className="h-3.5 w-3.5" />
          Amit Kushwaha Kirana Store · AI Business Partner
        </span>

        <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Welcome to DukaanMitra App!
        </h2>

        <p className="mt-2 text-sm text-white/85">
          {language === 'HINDI'
            ? 'आपकी अपनी दुकान, आपकी अपनी भाषा, आपका भरोसेमंद एआई बिज़नेस पार्टनर'
            : language === 'ENGLISH'
              ? 'Your Shop, Your Language, Your Trusted AI Business Partner'
              : 'Aapki Dukaan, Aapki Bhasha, Aapka Bharosemand AI Business Partner'}
        </p>

        {/* Spoken Welcome Quote Box */}
        <div className="mt-5 rounded-2xl border border-white/20 bg-white/10 p-4 text-left">
          <div className="flex items-center gap-2 text-xs font-bold text-[#FDE68A]">
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>DukaanMitra Voice Welcome Greeting:</span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-relaxed text-white">
            &ldquo;{spokenText}&rdquo;
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={onPlayWelcomeVoice}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/15 px-5 text-sm font-bold text-white transition-colors hover:bg-white/25"
          >
            <Volume2 className="h-5 w-5" />
            {language === 'HINDI'
              ? 'दोबारा सुनें: "Welcome to DukaanMitra app"'
              : 'Replay: "Welcome to DukaanMitra app"'}
          </button>

          <button
            type="button"
            onClick={() => {
              onPlayWelcomeVoice();
              onCloseModal();
            }}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[#D9581A] px-6 text-sm font-extrabold text-white shadow-lg transition-colors hover:bg-[#B34410]"
          >
            {language === 'HINDI'
              ? 'दुकान शुरू करें →'
              : language === 'ENGLISH'
                ? 'Enter DukaanMitra App →'
                : 'DukaanMitra Shuru Karein →'}
          </button>
        </div>
      </div>
    </div>
  );
}
