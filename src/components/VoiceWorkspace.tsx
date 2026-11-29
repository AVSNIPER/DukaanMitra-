import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Keyboard,
  Mic,
  MicOff,
  RotateCcw,
  Send,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  Customer,
  DisambiguationRequest,
  NavTab,
  PendingConfirmation,
  VoiceMessage,
  WorkflowStage,
} from '../types';
import { formatInr, formatPhone } from '../utils/format';
import { getTranslations } from '../utils/i18n';
import { WorkflowStepper } from './WorkflowStepper';

interface VoiceWorkspaceProps {
  messages: VoiceMessage[];
  isListening: boolean;
  isProcessing: boolean;
  partialTranscript: string;
  activeDisambiguation: DisambiguationRequest | null;
  activeConfirmation: PendingConfirmation | null;
  workflowStage: WorkflowStage;
  showManualInput: boolean;
  ttsEnabled: boolean;
  isOffline: boolean;
  infoBanner: string | null;
  language?: AppLanguage;
  onMicClick: () => void;
  onSubmitText: (text: string) => void;
  onSelectCustomer: (customer: Customer) => void;
  onConfirm: () => void;
  onCorrectAmount: (newAmount: number) => void;
  onCancel: () => void;
  onSimulateNoise: () => void;
  onToggleTts: () => void;
  onToggleManualInput: () => void;
  onNewSession: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenCustomerCreationForm?: (draft: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => void;
  onCloseMobile?: () => void;
}

export function VoiceWorkspace({
  messages,
  isListening,
  isProcessing,
  partialTranscript,
  activeDisambiguation,
  activeConfirmation,
  workflowStage,
  showManualInput,
  ttsEnabled,
  isOffline,
  infoBanner,
  language = 'HINGLISH',
  onMicClick,
  onSubmitText,
  onSelectCustomer,
  onConfirm,
  onCorrectAmount,
  onCancel,
  onSimulateNoise,
  onToggleTts,
  onToggleManualInput,
  onNewSession,
  onNavigateTab,
  onOpenCustomerCreationForm,
  onCloseMobile,
}: VoiceWorkspaceProps) {
  const t = getTranslations(language);
  const [textInput, setTextInput] = useState('');
  const [editingAmount, setEditingAmount] = useState(false);
  const [correctedValue, setCorrectedValue] = useState('');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages.length, activeDisambiguation, activeConfirmation, partialTranscript]);

  useEffect(() => {
    if (showManualInput) {
      inputRef.current?.focus();
    }
  }, [showManualInput]);

  useEffect(() => {
    setEditingAmount(false);
    if (!activeConfirmation) {
      setCorrectedValue('');
    } else if (activeConfirmation.kind === 'KHATA' || activeConfirmation.kind === 'SALE') {
      setCorrectedValue(String(Math.round(activeConfirmation.amount)));
    } else if (activeConfirmation.kind === 'NEW_CUSTOMER') {
      setCorrectedValue(String(Math.round(activeConfirmation.initialBalance)));
    } else {
      setCorrectedValue(String(activeConfirmation.newQuantity));
    }
  }, [activeConfirmation]);

  const handleSend = () => {
    const clean = textInput.trim();
    if (!clean) return;
    onSubmitText(clean);
    setTextInput('');
  };

  const quickChips = activeDisambiguation
    ? activeDisambiguation.candidates.map((c) => `${c.locality} wale`)
    : activeConfirmation
      ? [t.chipConfirmSave, t.chipChangeAmount, t.chipCancel]
      : [t.chipAskSale, t.chipAskMaggi, t.chipTestNoise];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#E3DFD5] bg-white">
      {/* Assistant Header */}
      <div className="flex items-center justify-between gap-3 bg-[#0E4D3B] px-4 py-3.5 text-white">
        <div className="min-w-0">
          <h2 className="truncate text-base font-bold leading-snug">{t.assistantHeaderTitle}</h2>
          <p className="truncate text-xs text-white/80">
            {isOffline ? t.assistantOfflineSub : t.assistantOnlineSub}
          </p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTts}
            aria-label={ttsEnabled ? 'Mute voice reply' : 'Enable voice reply'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/15"
          >
            {ttsEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>
          <button
            type="button"
            onClick={onNewSession}
            aria-label="Restart conversation"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/15"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close voice sheet"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/90 transition-colors hover:bg-white/15 lg:hidden"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* 6-step workflow indicator for write operations */}
      {(activeConfirmation || activeDisambiguation || workflowStage !== 'IDLE') && (
        <div className="border-b border-[#E3DFD5] bg-[#F7F6F2] px-3 py-2">
          <WorkflowStepper stage={workflowStage} language={language} />
        </div>
      )}

      {/* Optional Mic Info Banner */}
      {infoBanner && (
        <div className="flex items-start gap-2.5 border-b border-[#B45309]/25 bg-[#FEF3E2] px-4 py-2.5 text-xs text-[#78350F]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#B45309]" />
          <p>{infoBanner}</p>
        </div>
      )}

      {/* Transcript Scroll Area */}
      <div
        ref={scrollRef}
        className="flex-1 space-y-3 overflow-y-auto bg-[#F7F6F2] p-4"
      >
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[90%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                msg.isUser
                  ? 'rounded-br-sm bg-[#0E4D3B] text-white'
                  : msg.isWarning
                    ? 'rounded-bl-sm border border-[#B45309]/30 bg-[#FEF3E2] text-[#78350F]'
                    : 'rounded-bl-sm border border-[#E3DFD5] bg-white text-[#171C19]'
              }`}
            >
              <p className="whitespace-pre-line">{msg.text}</p>

              {/* Inline Live Rich Cards */}
              {msg.richCard?.salesSummary && (
                <div className="mt-3 rounded-xl bg-[#E7F6EC] p-3 text-[#171C19]">
                  <p className="text-xs font-medium text-[#157A3E]">{t.richTodayTotalSale}</p>
                  <p className="mt-0.5 font-mono text-2xl font-bold tabular-nums">
                    {formatInr(msg.richCard.salesSummary.totalAmount)}
                  </p>
                  <p className="mt-1 text-xs text-[#535D57] tabular-nums">
                    Cash {formatInr(msg.richCard.salesSummary.cashAmount)} · UPI{' '}
                    {formatInr(msg.richCard.salesSummary.upiAmount)} ·{' '}
                    {msg.richCard.salesSummary.billCount} {t.billsCountSuffix}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigateTab('sales');
                      onCloseMobile?.();
                    }}
                    className="mt-2 text-xs font-semibold text-[#0E4D3B] hover:underline"
                  >
                    {t.openSalesDashboardLink}
                  </button>
                </div>
              )}

              {msg.richCard?.productStock && (() => {
                const p = msg.richCard.productStock;
                const isLow = p.quantity <= p.minThreshold;
                return (
                  <div
                    className={`mt-3 rounded-xl p-3 text-[#171C19] ${
                      isLow ? 'bg-[#FDECEC]' : 'bg-[#E8F3EE]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold">{p.name}</p>
                      {isLow && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#C42424] shrink-0">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          {t.lowStockBadge}
                        </span>
                      )}
                    </div>
                    <p
                      className={`mt-1 font-mono text-xl font-bold tabular-nums ${
                        isLow ? 'text-[#C42424]' : 'text-[#0E4D3B]'
                      }`}
                    >
                      {p.quantity} {p.unit} {t.availableSuffix}
                    </p>
                    <p className="mt-0.5 text-xs text-[#535D57] tabular-nums">
                      {t.minAlertLabel}: {p.minThreshold} {p.unit} · {t.rateLabel}: {formatInr(p.pricePerUnit)}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateTab('stock');
                        onCloseMobile?.();
                      }}
                      className="mt-2 text-xs font-semibold text-[#0E4D3B] hover:underline"
                    >
                      {t.openStockRegisterLink}
                    </button>
                  </div>
                );
              })()}

              {msg.richCard?.customerBalance && (() => {
                const c = msg.richCard.customerBalance;
                return (
                  <div className="mt-3 rounded-xl bg-[#E8F3EE] p-3 text-[#171C19]">
                    <div className="flex items-center gap-1.5 text-sm font-semibold">
                      <CheckCircle2 className="h-4 w-4 text-[#157A3E]" />
                      <span>
                        {c.name} · {c.locality}
                      </span>
                    </div>
                    <p className="mt-1 font-mono text-xl font-bold text-[#0E4D3B] tabular-nums">
                      {t.totalPendingLabel}: {formatInr(c.balance)}
                    </p>
                    <p className="mt-0.5 text-xs text-[#535D57]">
                      {formatPhone(c.phone)} · {t.khataSyncedLabel}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigateTab('khata');
                        onCloseMobile?.();
                      }}
                      className="mt-2 text-xs font-semibold text-[#0E4D3B] hover:underline"
                    >
                      {t.openKhataLedgerLink}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        ))}

        {/* Duplicate Customer Disambiguation Picker */}
        {activeDisambiguation && (
          <div className="rounded-2xl border-2 border-[#0E4D3B] bg-white p-4">
            <p className="text-sm font-bold text-[#0E4D3B]">
              {t.disambiguateTitle}
            </p>
            <p className="mt-0.5 text-xs text-[#535D57]">
              {t.disambiguateSub}
            </p>
            <div className="mt-3 space-y-2">
              {activeDisambiguation.candidates.map((customer) => (
                <button
                  key={customer.id}
                  type="button"
                  onClick={() => onSelectCustomer(customer)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-3 rounded-xl bg-[#E8F3EE] px-3.5 py-2.5 text-left transition-colors hover:bg-[#D9ECE4]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0E4D3B]">
                      <User className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#171C19]">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-[#535D57]">
                        {customer.locality} · {formatPhone(customer.phone)}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-bold text-[#0E4D3B] tabular-nums">
                    {formatInr(customer.balance)}
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={onCancel}
                className="px-3 py-1.5 text-xs font-semibold text-[#535D57] hover:text-[#171C19]"
              >
                {t.cancelActionBtn}
              </button>
            </div>
          </div>
        )}

        {/* Explicit Transaction Confirmation Card */}
        {activeConfirmation && (
          <div className="rounded-2xl border-2 border-[#D9581A] bg-white p-4">
            <p className="text-xs font-bold text-[#D9581A]">
              {t.confirmBeforeSaveTitle}
            </p>

            {activeConfirmation.kind === 'KHATA' && (
              <div className="mt-2 space-y-1">
                <p className="text-base font-bold text-[#171C19]">
                  {activeConfirmation.customer.name} ({activeConfirmation.customer.locality})
                </p>
                <p
                  className={`font-mono text-2xl font-bold tabular-nums ${
                    activeConfirmation.txType === 'UDHAAR'
                      ? 'text-[#C42424]'
                      : 'text-[#157A3E]'
                  }`}
                >
                  {activeConfirmation.txType === 'UDHAAR' ? t.udhaarAddPrefix : t.paymentReceivedPrefix}
                  {formatInr(activeConfirmation.amount)}
                </p>
                <p className="text-xs text-[#535D57] tabular-nums">
                  {t.currentPendingLabel}: {formatInr(activeConfirmation.customer.balance)} → {t.afterSaveLabel}:{' '}
                  {formatInr(
                    activeConfirmation.txType === 'UDHAAR'
                      ? activeConfirmation.customer.balance + activeConfirmation.amount
                      : Math.max(0, activeConfirmation.customer.balance - activeConfirmation.amount)
                  )}
                </p>
              </div>
            )}

            {activeConfirmation.kind === 'SALE' && (
              <div className="mt-2 space-y-1">
                <p className="text-base font-bold text-[#171C19]">
                  {t.todaySaleConfirmPrefix} ({activeConfirmation.paymentMode})
                </p>
                <p className="font-mono text-2xl font-bold text-[#157A3E] tabular-nums">
                  {formatInr(activeConfirmation.amount)}
                </p>
              </div>
            )}

            {activeConfirmation.kind === 'STOCK' && (
              <div className="mt-2 space-y-1">
                <p className="text-base font-bold text-[#171C19]">
                  {activeConfirmation.product.name}
                </p>
                <p className="font-mono text-2xl font-bold text-[#0E4D3B] tabular-nums">
                  {activeConfirmation.product.quantity} → {activeConfirmation.newQuantity}{' '}
                  {activeConfirmation.product.unit}
                </p>
              </div>
            )}

            {activeConfirmation.kind === 'NEW_CUSTOMER' && (
              <div className="mt-2 space-y-1.5">
                <p className="text-base font-bold text-[#0E4D3B]">
                  + {activeConfirmation.name} ({activeConfirmation.locality})
                </p>
                <p className="font-mono text-xs text-[#535D57]">
                  Phone: {formatPhone(activeConfirmation.phone)}
                </p>
                <p className="font-mono text-xl font-bold text-[#171C19] tabular-nums">
                  Opening Udhaar: {formatInr(activeConfirmation.initialBalance)}
                </p>
                {onOpenCustomerCreationForm && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenCustomerCreationForm({
                        name: activeConfirmation.name,
                        locality: activeConfirmation.locality,
                        phone: activeConfirmation.phone,
                        initialBalance: activeConfirmation.initialBalance,
                      });
                      onCloseMobile?.();
                    }}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg border border-[#0E4D3B]/30 bg-[#E8F3EE] px-2.5 py-1 text-xs font-semibold text-[#0E4D3B] hover:bg-[#D9ECE4]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {language === 'HINDI'
                      ? 'ग्राहक फॉर्म में खोलें / विवरण बदलें'
                      : language === 'ENGLISH'
                        ? 'Open in Customer Creation Form'
                        : 'Customer Creation Form Mein Kholein'}
                  </button>
                )}
              </div>
            )}

            {/* Inline Amount / Quantity Correction Input */}
            {editingAmount && (
              <div className="mt-3 flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={correctedValue}
                  onChange={(e) => setCorrectedValue(e.target.value)}
                  placeholder={t.correctAmountPlaceholder}
                  className="min-h-[44px] flex-1 rounded-xl border border-[#E3DFD5] px-3 text-sm font-mono tabular-nums focus:border-[#0E4D3B] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    const num = Number(correctedValue);
                    if (Number.isFinite(num) && num > 0) {
                      onCorrectAmount(num);
                      setEditingAmount(false);
                    }
                  }}
                  className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-4 text-sm font-semibold text-white hover:bg-[#083528] whitespace-nowrap"
                >
                  {t.updateBtn}
                </button>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2.5">
              <button
                type="button"
                onClick={onCancel}
                className="min-h-[48px] flex-1 rounded-xl border border-[#E3DFD5] bg-white px-4 text-sm font-semibold text-[#535D57] transition-colors hover:bg-[#F7F6F2] whitespace-nowrap"
              >
                {t.noCancelBtn}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isProcessing}
                className="min-h-[48px] flex-[1.4] rounded-xl bg-[#157A3E] px-4 text-sm font-bold text-white transition-colors hover:bg-[#116332] whitespace-nowrap disabled:opacity-60"
              >
                {t.yesSaveBtn}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setEditingAmount((prev) => !prev)}
              className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-[#0E4D3B] hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" />
              {editingAmount ? t.cancelEditBtn : t.wrongAmountEditLink}
            </button>
          </div>
        )}
      </div>

      {/* Live Listening Banner */}
      {(isListening || partialTranscript) && (
        <div className="flex items-center gap-2.5 border-t border-[#D9581A]/20 bg-[#FFEFE6] px-4 py-2.5 text-sm font-medium text-[#B34410]">
          <Mic className="h-4 w-4 shrink-0 animate-pulse" />
          <span className="truncate">
            {partialTranscript ? `"${partialTranscript}"` : t.listeningBannerText}
          </span>
        </div>
      )}

      {/* Quick Context Chips */}
      <div className="flex items-center gap-2 border-t border-[#E3DFD5] bg-white px-3 py-2">
        {quickChips.slice(0, 3).map((chip) => (
          <button
            key={chip}
            type="button"
            onClick={() => {
              if (chip === t.chipTestNoise) onSimulateNoise();
              else onSubmitText(chip);
            }}
            className="min-h-[38px] flex-1 truncate rounded-lg bg-[#EFEDE7] px-2.5 py-1.5 text-xs font-semibold text-[#0E4D3B] transition-colors hover:bg-[#E3DFD5]"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Manual Text Fallback Bar */}
      {showManualInput && (
        <div className="flex items-center gap-2 border-t border-[#E3DFD5] bg-white px-3 py-2.5">
          <input
            ref={inputRef}
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSend();
            }}
            placeholder={t.manualInputPlaceholder}
            className="min-h-[46px] flex-1 rounded-xl border border-[#E3DFD5] bg-[#F7F6F2] px-3.5 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSend}
            aria-label="Send message"
            className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-[#0E4D3B] text-white transition-colors hover:bg-[#083528]"
          >
            <Send className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Bottom Voice Action Dock */}
      <div className="flex items-center gap-2.5 border-t border-[#E3DFD5] bg-white px-3.5 py-3">
        <button
          type="button"
          onClick={onToggleManualInput}
          className="inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-xl border border-[#E3DFD5] px-3.5 text-xs font-semibold text-[#0E4D3B] transition-colors hover:bg-[#F7F6F2] whitespace-nowrap"
        >
          <Keyboard className="h-4 w-4" />
          {showManualInput ? t.hideTypeBtn : t.typeBtn}
        </button>

        <button
          type="button"
          onClick={onMicClick}
          className={`inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold text-white transition-transform active:scale-[0.98] whitespace-nowrap ${
            isListening
              ? 'bg-[#C42424] hover:bg-[#A61C1C]'
              : 'bg-[#D9581A] hover:bg-[#B34410]'
          }`}
        >
          {isListening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          {isListening ? t.stopListeningBtn : t.speakActionBtn}
        </button>
      </div>
    </div>
  );
}

