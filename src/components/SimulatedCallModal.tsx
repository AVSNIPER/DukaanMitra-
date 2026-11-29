import { Headphones, Mic, MicOff, PhoneOff, Volume2 } from 'lucide-react';
import type { AppLanguage, Customer, DisambiguationRequest, PendingConfirmation } from '../types';
import { formatCallTime } from '../utils/format';
import { getTranslations } from '../utils/i18n';

interface SimulatedCallModalProps {
  isOpen: boolean;
  elapsedSeconds: number;
  isListening: boolean;
  isMuted: boolean;
  isSpeakerOn: boolean;
  lastCaption: string;
  language?: AppLanguage;
  activeDisambiguation: DisambiguationRequest | null;
  activeConfirmation: PendingConfirmation | null;
  onToggleMute: () => void;
  onToggleSpeaker: () => void;
  onMicClick: () => void;
  onQuickPhrase: (phrase: string) => void;
  onSelectCustomer: (customer: Customer) => void;
  onConfirm: () => void;
  onCancel: () => void;
  onEndCall: () => void;
}

export function SimulatedCallModal({
  isOpen,
  elapsedSeconds,
  isListening,
  isMuted,
  isSpeakerOn,
  lastCaption,
  language = 'HINGLISH',
  activeDisambiguation,
  activeConfirmation,
  onToggleMute,
  onToggleSpeaker,
  onMicClick,
  onQuickPhrase,
  onSelectCustomer,
  onConfirm,
  onCancel,
  onEndCall,
}: SimulatedCallModalProps) {
  if (!isOpen) return null;
  const t = getTranslations(language);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="DukaanMitra Voice Call"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      <div className="flex w-full max-w-md flex-col justify-between overflow-hidden rounded-3xl bg-[#083528] px-6 py-7 text-white shadow-2xl min-h-[600px]">
        {/* Top Call Header */}
        <div className="text-center">
          <p className="text-xs font-medium tracking-wider text-white/65">
            {t.callHeaderSubtitle}
          </p>
          <h2 className="mt-1.5 text-2xl font-bold">{t.callHeaderTitle}</h2>
          <p className="mt-1 font-mono text-sm text-[#86EFAC] tabular-nums">
            {t.callConnectedPrefix} · {formatCallTime(elapsedSeconds)}
          </p>
        </div>

        {/* Center Voice Wave + Live Caption + Call Actions */}
        <div className="my-6 flex flex-col items-center gap-5">
          <div className="relative flex items-center justify-center">
            <span
              className={`absolute h-28 w-28 rounded-full bg-white/15 ${
                isListening ? 'animate-mic-ripple' : ''
              }`}
            />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[#0E4D3B] ring-4 ring-white/15">
              <Headphones className="h-10 w-10 text-white" />
            </div>
          </div>

          <div className="w-full rounded-2xl bg-white/10 p-4 text-center text-[15px] leading-relaxed text-white">
            {isListening ? t.callListeningText : lastCaption}
          </div>

          {/* Disambiguation on Call */}
          {activeDisambiguation && (
            <div className="grid w-full grid-cols-2 gap-2.5">
              {activeDisambiguation.candidates.slice(0, 2).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onSelectCustomer(c)}
                  className="min-h-[48px] rounded-xl bg-[#D9581A] px-3 py-2 text-sm font-semibold text-white hover:bg-[#B34410]"
                >
                  {c.locality}
                </button>
              ))}
            </div>
          )}

          {/* Confirmation on Call */}
          {activeConfirmation && (
            <div className="flex w-full gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[48px] flex-1 rounded-xl border border-white/35 px-4 text-sm font-semibold text-white hover:bg-white/10"
              >
                {t.noCancelBtn}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="min-h-[48px] flex-[1.4] rounded-xl bg-[#157A3E] px-4 text-sm font-bold text-white hover:bg-[#116332]"
              >
                {t.yesSaveBtn}
              </button>
            </div>
          )}

          {/* Quick Spoken Call Phrases */}
          {!activeDisambiguation && !activeConfirmation && (
            <div className="w-full space-y-2">
              <p className="text-center text-xs text-white/70">
                {t.callTestPrompt}
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onQuickPhrase('Naya customer Ravi Kumar Lalbagh add karo.')}
                  className="min-h-[44px] rounded-xl bg-white/12 px-2 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  + Naya Customer
                </button>
                <button
                  type="button"
                  onClick={() => onQuickPhrase('Rahul Sharma ko 500 rupaye ka udhaar diya.')}
                  className="min-h-[44px] rounded-xl bg-white/12 px-2 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  Rahul ₹500
                </button>
                <button
                  type="button"
                  onClick={() => onQuickPhrase('Aaj kitni sale hui?')}
                  className="min-h-[44px] rounded-xl bg-white/12 px-2 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  {t.todaySaleCardTitle}?
                </button>
                <button
                  type="button"
                  onClick={() => onQuickPhrase('Dukaan mein kitna Maggi stock bacha hai?')}
                  className="min-h-[44px] rounded-xl bg-white/12 px-2 py-2 text-xs font-medium text-white hover:bg-white/20"
                >
                  Maggi?
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Telephony Controls */}
        <div className="flex items-center justify-around pt-2">
          <button
            type="button"
            onClick={onToggleMute}
            className="flex flex-col items-center gap-1.5"
          >
            <span
              className={`flex h-13 w-13 items-center justify-center rounded-full transition-colors ${
                isMuted ? 'bg-white text-[#083528]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </span>
            <span className="text-xs text-white/80">{isMuted ? t.callUnmuteBtn : t.callMuteBtn}</span>
          </button>

          <button
            type="button"
            onClick={onMicClick}
            className="flex flex-col items-center gap-1.5"
          >
            <span
              className={`flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg transition-transform active:scale-95 ${
                isListening ? 'bg-[#C42424]' : 'bg-[#D9581A] hover:bg-[#B34410]'
              }`}
            >
              <Mic className="h-7 w-7" />
            </span>
            <span className="text-xs font-semibold text-white">
              {isListening ? t.callListeningBtn : t.callSpeakBtn}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSpeaker}
            className="flex flex-col items-center gap-1.5"
          >
            <span
              className={`flex h-13 w-13 items-center justify-center rounded-full transition-colors ${
                isSpeakerOn ? 'bg-white text-[#083528]' : 'bg-white/15 text-white hover:bg-white/25'
              }`}
            >
              <Volume2 className="h-5 w-5" />
            </span>
            <span className="text-xs text-white/80">{t.callSpeakerBtn}</span>
          </button>

          <button
            type="button"
            onClick={onEndCall}
            className="flex flex-col items-center gap-1.5"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C42424] text-white hover:bg-[#A61C1C]">
              <PhoneOff className="h-6 w-6" />
            </span>
            <span className="text-xs text-white/80">{t.callEndBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

