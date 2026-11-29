import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageCircle,
  Mic,
  MicOff,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type {
  AppLanguage,
  Customer,
  KhataPurchasedItem,
  KhataTransaction,
  Product,
} from '../types';
import { formatInr, formatPhone } from '../utils/format';
import { validateCustomerDetails } from '../utils/customerValidation';
import { getTranslations, type UiTranslations } from '../utils/i18n';
import {
  calculateItemsTotal,
  formatItemsSummaryNote,
  formatPurchaseDayAndDate,
  resolveTransactionItems,
} from '../utils/itemizedPurchase';
import { startBrowserSpeechRecognition } from '../utils/speech';
import { parseSpokenCustomerDetails } from '../utils/voiceEngine';
import {
  buildKhataShareMessage,
  buildWhatsAppShareUrl,
  type KhataShareMessageType,
} from '../utils/whatsapp';

interface KhataModuleProps {
  customers: Customer[];
  transactions: KhataTransaction[];
  products?: Product[];
  totalUdhaar: number;
  todayPayments: number;
  language?: AppLanguage;
  voiceCustomerDraft?: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  } | null;
  onClearVoiceCustomerDraft?: () => void;
  onAddCustomer: (payload: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => Promise<{ ok: boolean; error?: string; customer?: Customer }>;
  onUpdateCustomer: (payload: {
    id: number;
    name: string;
    locality: string;
    phone: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onDeleteCustomer: (customerId: number) => Promise<{ ok: boolean; error?: string }>;
  onRecordKhataTx: (payload: {
    customerId: number;
    type: 'UDHAAR' | 'PAYMENT';
    amount: number;
    note: string;
    items?: KhataPurchasedItem[];
    timestamp?: number;
  }) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function KhataModule({
  customers,
  transactions,
  products = [],
  totalUdhaar,
  todayPayments,
  language = 'HINGLISH',
  voiceCustomerDraft = null,
  onClearVoiceCustomerDraft,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onRecordKhataTx,
  onNotify,
}: KhataModuleProps) {
  const t = getTranslations(language);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'due' | 'clear'>('all');
  const [showAddCustomer, setShowAddCustomer] = useState(Boolean(voiceCustomerDraft));
  const [autoStartAddVoice, setAutoStartAddVoice] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [txModal, setTxModal] = useState<{ customer: Customer; type: 'UDHAAR' | 'PAYMENT' } | null>(
    null
  );
  const [reminderCustomer, setReminderCustomer] = useState<Customer | null>(null);

  useEffect(() => {
    if (voiceCustomerDraft) {
      setSelectedId(null);
      setAutoStartAddVoice(false);
      setShowAddCustomer(true);
    }
  }, [voiceCustomerDraft]);

  const duplicateNameCounts = useMemo(() => {
    const map = new Map<string, number>();
    customers.forEach((c) => {
      const k = c.name.toLowerCase();
      map.set(k, (map.get(k) ?? 0) + 1);
    });
    return map;
  }, [customers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const matchesQ =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.locality.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.customerCode.toLowerCase().includes(q);
      const matchesFilter =
        filter === 'all' ? true : filter === 'due' ? c.balance > 0 : c.balance === 0;
      return matchesQ && matchesFilter;
    });
  }, [customers, search, filter]);

  const selectedCustomer = useMemo(
    () => customers.find((c) => c.id === selectedId) ?? null,
    [customers, selectedId]
  );

  const customerTxs = useMemo(
    () =>
      selectedCustomer
        ? transactions.filter((tx) => tx.customerId === selectedCustomer.id)
        : [],
    [transactions, selectedCustomer]
  );

  if (selectedCustomer) {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0E4D3B] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
              aria-label="Back to customers"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-xl font-bold">{selectedCustomer.name}</h2>
              <p className="text-xs text-white/80">
                {selectedCustomer.locality} · {formatPhone(selectedCustomer.phone)} ·{' '}
                {selectedCustomer.customerCode}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setEditingCustomer(selectedCustomer)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/25 whitespace-nowrap"
            >
              <Pencil className="h-4 w-4" />
              {t.editDetailsBtn}
            </button>
            <button
              type="button"
              onClick={() => setDeletingCustomer(selectedCustomer)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-300/40 bg-[#C42424] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#A61C1C] whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" />
              {t.deleteCustomerBtn}
            </button>
            <button
              type="button"
              onClick={() => setReminderCustomer(selectedCustomer)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-[#062814] transition-colors hover:bg-[#1EBE5D] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" />
              {t.shareWhatsAppBtn}
            </button>
          </div>
        </div>

        {/* Account Balance & Primary Actions */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#535D57]">{t.totalPendingBalanceTitle}</p>
              <p
                className={`mt-1 font-mono text-3xl font-bold tabular-nums ${
                  selectedCustomer.balance > 0 ? 'text-[#C42424]' : 'text-[#157A3E]'
                }`}
              >
                {formatInr(selectedCustomer.balance)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => setTxModal({ customer: selectedCustomer, type: 'UDHAAR' })}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#C42424] px-5 text-sm font-bold text-white hover:bg-[#A61C1C] whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                {t.udhaarGivenBtn}
              </button>
              <button
                type="button"
                onClick={() => setTxModal({ customer: selectedCustomer, type: 'PAYMENT' })}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white hover:bg-[#116332] whitespace-nowrap"
              >
                {t.paymentReceivedBtn}
              </button>
            </div>
          </div>
        </div>

        {/* Chronological Transaction & Day-wise Item Price Ledger */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DFD5] px-5 py-3.5">
            <div>
              <h3 className="text-base font-bold text-[#171C19]">
                {t.txHistoryTitle} ({customerTxs.length})
              </h3>
              <p className="text-xs text-[#535D57]">
                {language === 'HINDI'
                  ? 'किस दिन और तारीख को कौन-सा सामान खरीदा और हर वस्तु की कीमत (₹)'
                  : language === 'ENGLISH'
                    ? 'Which day the customer bought each item/substance & exact price (₹) per item'
                    : 'Kis din customer ne kaun-sa saaman kharida aur har saaman ki ₹ keemat'}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F3EE] px-3 py-1 text-xs font-semibold text-[#0E4D3B]">
              <ShoppingBag className="h-3.5 w-3.5" />
              {language === 'HINDI'
                ? 'दिन + सामान + ₹ कीमत'
                : language === 'ENGLISH'
                  ? 'Day + Item + ₹ Price'
                  : 'Din + Saaman + ₹ Price'}
            </span>
          </div>
          {customerTxs.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#535D57]">{t.noTransactionsText}</p>
          ) : (
            <div className="divide-y divide-[#EFEDE7]">
              {customerTxs.map((tx) => {
                const isUdhaar = tx.type === 'UDHAAR';
                const dayAndDate = formatPurchaseDayAndDate(tx.timestamp, language);
                const purchasedItems = isUdhaar ? resolveTransactionItems(tx, products) : [];

                return (
                  <div key={tx.id} className="px-5 py-4 space-y-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        {/* Prominent Day of Week & Date Badge */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F7F6F2] border border-[#E3DFD5] px-2.5 py-1 text-xs font-bold text-[#0E4D3B]">
                            <Calendar className="h-3.5 w-3.5 text-[#D9581A]" />
                            {dayAndDate.dayName} · {dayAndDate.dateText}
                          </span>
                          <span className="text-xs text-[#7B857F]">
                            {dayAndDate.timeText} · {tx.source} · {tx.confirmationStatus}
                          </span>
                        </div>

                        <p className="text-sm font-semibold text-[#171C19]">
                          {isUdhaar ? t.txUdhaarGivenLabel : t.txPaymentReceivedLabel} — {tx.note}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`font-mono text-base font-bold tabular-nums ${
                            isUdhaar ? 'text-[#C42424]' : 'text-[#157A3E]'
                          }`}
                        >
                          {isUdhaar ? '+' : '-'}
                          {formatInr(tx.amount)}
                        </p>
                        <p className="text-xs text-[#7B857F] tabular-nums">
                          Bal: {formatInr(tx.balanceAfter)}
                        </p>
                      </div>
                    </div>

                    {/* Itemized Substance / Object & Individual Rupee Price Breakdown */}
                    {isUdhaar && purchasedItems.length > 0 && (
                      <div className="rounded-xl border border-[#E3DFD5] bg-[#FAF9F6] overflow-hidden">
                        <div className="grid grid-cols-12 border-b border-[#E3DFD5] bg-[#EFEDE7]/70 px-3.5 py-2 text-[11px] font-bold uppercase tracking-wide text-[#535D57]">
                          <div className="col-span-6">
                            {language === 'HINDI'
                              ? 'खरीदा गया सामान (वस्तु)'
                              : language === 'ENGLISH'
                                ? 'Purchased Item / Substance'
                                : 'Kharida Gaya Saaman (Item)'}
                          </div>
                          <div className="col-span-3 text-center">
                            {language === 'HINDI'
                              ? 'मात्रा × दर'
                              : language === 'ENGLISH'
                                ? 'Qty × Rate'
                                : 'Qty × Rate'}
                          </div>
                          <div className="col-span-3 text-right">
                            {language === 'HINDI'
                              ? 'वस्तु कीमत (₹)'
                              : language === 'ENGLISH'
                                ? 'Item Price (₹)'
                                : 'Keemat (₹)'}
                          </div>
                        </div>
                        <div className="divide-y divide-[#EFEDE7]">
                          {purchasedItems.map((item, idx) => (
                            <div
                              key={`${tx.id}-item-${idx}`}
                              className="grid grid-cols-12 items-center px-3.5 py-2 text-xs"
                            >
                              <div className="col-span-6 font-semibold text-[#171C19] pr-2">
                                {item.name}
                              </div>
                              <div className="col-span-3 text-center font-mono text-[#535D57] tabular-nums">
                                {item.quantity} {item.unit} × {formatInr(item.unitPrice)}
                              </div>
                              <div className="col-span-3 text-right font-mono font-bold text-[#C42424] tabular-nums">
                                {formatInr(item.totalPrice)}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {txModal && (
          <KhataTxModal
            customer={txModal.customer}
            type={txModal.type}
            products={products}
            language={language}
            t={t}
            onClose={() => setTxModal(null)}
            onConfirm={async (amount, note, items, timestamp) => {
              await onRecordKhataTx({
                customerId: txModal.customer.id,
                type: txModal.type,
                amount,
                note,
                items,
                timestamp,
              });
              setTxModal(null);
            }}
          />
        )}

        {reminderCustomer && (
          <ReminderPreviewModal
            customer={reminderCustomer}
            transactions={customerTxs}
            t={t}
            onClose={() => setReminderCustomer(null)}
            onNotify={onNotify}
          />
        )}

        {editingCustomer && (
          <EditCustomerModal
            customer={editingCustomer}
            existingCustomers={customers}
            t={t}
            onClose={() => setEditingCustomer(null)}
            onRequestDelete={() => {
              const target = editingCustomer;
              setEditingCustomer(null);
              setDeletingCustomer(target);
            }}
            onSubmit={async (payload) => {
              const res = await onUpdateCustomer({
                id: editingCustomer.id,
                ...payload,
              });
              if (res.ok) setEditingCustomer(null);
              return res;
            }}
          />
        )}

        {deletingCustomer && (
          <DeleteCustomerModal
            customer={deletingCustomer}
            t={t}
            onClose={() => setDeletingCustomer(null)}
            onConfirmDelete={async () => {
              const res = await onDeleteCustomer(deletingCustomer.id);
              if (res.ok) {
                setDeletingCustomer(null);
                setSelectedId(null);
              }
              return res;
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C19]">{t.khataTitle}</h1>
          <p className="text-sm text-[#535D57]">
            {customers.length} {t.khataSubtitleSuffix}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setAutoStartAddVoice(true);
              setShowAddCustomer(true);
            }}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#D9581A] px-4 text-sm font-bold text-white transition-colors hover:bg-[#B34410] whitespace-nowrap"
          >
            <Mic className="h-4 w-4" />
            {language === 'HINDI'
              ? 'माइक से नाम जोड़ें'
              : language === 'ENGLISH'
                ? 'Add Name via Mic'
                : 'Mic se Naam Jodein'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoStartAddVoice(false);
              setShowAddCustomer(true);
            }}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#083528] whitespace-nowrap"
          >
            <UserPlus className="h-4 w-4" />
            {t.addNewCustomerBtn}
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#C42424]/20 bg-[#FDECEC] p-4">
          <p className="text-xs font-semibold text-[#C42424]">{t.totalUdhaarToCollectTitle}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#C42424] tabular-nums">
            {formatInr(totalUdhaar)}
          </p>
          <p className="mt-0.5 text-xs text-[#535D57]">
            {customers.filter((c) => c.balance > 0).length} {t.customersPendingSuffix}
          </p>
        </div>
        <div className="rounded-2xl border border-[#157A3E]/20 bg-[#E7F6EC] p-4">
          <p className="text-xs font-semibold text-[#157A3E]">{t.collectedTodayTitle}</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#157A3E] tabular-nums">
            {formatInr(todayPayments)}
          </p>
          <p className="mt-0.5 text-xs text-[#535D57]">{t.collectedTodaySub}</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B857F]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.khataSearchPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] bg-white pl-10 pr-4 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-[#EFEDE7] p-1">
          {(
            [
              ['all', `${t.filterAllPrefix} (${customers.length})`],
              ['due', t.filterDueLabel],
              ['clear', t.filterClearLabel],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === key
                  ? 'bg-white text-[#0E4D3B] shadow-xs'
                  : 'text-[#535D57] hover:text-[#171C19]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Customers List */}
      <div className="overflow-hidden rounded-2xl border border-[#E3DFD5] bg-white divide-y divide-[#EFEDE7]">
        {filtered.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-semibold text-[#171C19]">{t.noCustomerFoundTitle}</p>
            <p className="mt-1 text-xs text-[#535D57]">
              {t.noCustomerFoundSub}
            </p>
          </div>
        ) : (
          filtered.map((customer) => {
            const isDupName = (duplicateNameCounts.get(customer.name.toLowerCase()) ?? 0) > 1;
            const initials = customer.name
              .split(' ')
              .map((w) => w[0])
              .slice(0, 2)
              .join('')
              .toUpperCase();
            return (
              <button
                key={customer.id}
                type="button"
                onClick={() => setSelectedId(customer.id)}
                className="flex min-h-[72px] w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition-colors hover:bg-[#F7F6F2]"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8F3EE] text-sm font-bold text-[#0E4D3B]">
                    {initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[15px] font-semibold text-[#171C19]">
                      {customer.name}
                    </p>
                    <p className="truncate text-xs text-[#535D57]">
                      {customer.locality} · {formatPhone(customer.phone)}
                      {isDupName ? ` · ${t.sameNameBadge} (${customer.customerCode})` : ''}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <div className="text-right">
                    <p
                      className={`font-mono text-base font-bold tabular-nums ${
                        customer.balance > 0 ? 'text-[#C42424]' : 'text-[#157A3E]'
                      }`}
                    >
                      {formatInr(customer.balance)}
                    </p>
                    <p className="text-[11px] text-[#7B857F]">
                      {customer.balance > 0 ? t.dueBadge : t.clearBadge}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#7B857F]" />
                </div>
              </button>
            );
          })
        )}
      </div>

      {showAddCustomer && (
        <AddCustomerModal
          existingCustomers={customers}
          language={language}
          autoStartVoice={autoStartAddVoice}
          initialDraft={voiceCustomerDraft}
          t={t}
          onClose={() => {
            setShowAddCustomer(false);
            setAutoStartAddVoice(false);
            onClearVoiceCustomerDraft?.();
          }}
          onSubmit={async (payload) => {
            const res = await onAddCustomer(payload);
            if (res.ok) {
              setShowAddCustomer(false);
              setAutoStartAddVoice(false);
              onClearVoiceCustomerDraft?.();
            }
            return res;
          }}
        />
      )}
    </div>
  );
}

function AddCustomerModal({
  existingCustomers,
  language,
  autoStartVoice,
  initialDraft,
  t,
  onClose,
  onSubmit,
}: {
  existingCustomers: Customer[];
  language: AppLanguage;
  autoStartVoice?: boolean;
  initialDraft?: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  } | null;
  t: UiTranslations;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [name, setName] = useState(initialDraft?.name ?? '');
  const [locality, setLocality] = useState(initialDraft?.locality ?? '');
  const [phone, setPhone] = useState(initialDraft?.phone ?? '');
  const [opening, setOpening] = useState(
    initialDraft && initialDraft.initialBalance > 0 ? String(initialDraft.initialBalance) : ''
  );
  const [isListening, setIsListening] = useState(false);
  const [spokenBanner, setSpokenBanner] = useState<string | null>(
    initialDraft
      ? language === 'HINDI'
        ? `वॉयस कमांड से भरा गया: "${initialDraft.name}" (${initialDraft.locality})`
        : language === 'ENGLISH'
          ? `Pre-filled from voice command: "${initialDraft.name}" (${initialDraft.locality})`
          : `Voice command se pre-fill kiya gaya: "${initialDraft.name}" (${initialDraft.locality})`
      : null
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const stopVoiceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (initialDraft) {
      setName(initialDraft.name);
      setLocality(initialDraft.locality);
      setPhone(initialDraft.phone);
      setOpening(initialDraft.initialBalance > 0 ? String(initialDraft.initialBalance) : '');
      setSpokenBanner(
        language === 'HINDI'
          ? `वॉयस कमांड से भरा गया: "${initialDraft.name}" (${initialDraft.locality})`
          : language === 'ENGLISH'
            ? `Pre-filled from voice command: "${initialDraft.name}" (${initialDraft.locality})`
            : `Voice command se pre-fill kiya gaya: "${initialDraft.name}" (${initialDraft.locality})`
      );
    }
  }, [initialDraft, language]);

  const applySpokenText = (utterance: string) => {
    const parsed = parseSpokenCustomerDetails(utterance, existingCustomers);
    if (parsed.name) setName(parsed.name);
    if (parsed.locality) setLocality(parsed.locality);
    if (parsed.phone) setPhone(parsed.phone);
    if (parsed.initialBalance > 0) setOpening(String(parsed.initialBalance));
    setSpokenBanner(
      language === 'HINDI'
        ? `माइक से पहचाना गया: "${parsed.name}" (${parsed.locality})`
        : language === 'ENGLISH'
          ? `Detected from voice: "${parsed.name}" (${parsed.locality})`
          : `Mic se pehchana gaya: "${parsed.name}" (${parsed.locality})`
    );
    setError(null);
  };

  const toggleVoiceMic = () => {
    if (isListening) {
      stopVoiceRef.current?.();
      stopVoiceRef.current = null;
      setIsListening(false);
      return;
    }
    setError(null);
    setSpokenBanner(
      language === 'HINDI'
        ? 'सुन रहे हैं... ग्राहक का नाम और मोहल्ला बोलें'
        : language === 'ENGLISH'
          ? 'Listening... Speak customer name & locality'
          : 'Sun rahe hain... Customer ka naam aur mohalla bolein'
    );
    const stopFn = startBrowserSpeechRecognition({
      lang: language,
      onStart: () => setIsListening(true),
      onPartial: (partial) => {
        setSpokenBanner(`"${partial}"`);
      },
      onFinal: (finalText) => {
        setIsListening(false);
        applySpokenText(finalText);
      },
      onNoiseOrUnclear: () => {
        setIsListening(false);
        setSpokenBanner(
          language === 'HINDI'
            ? 'आवाज़ साफ़ नहीं आई — दोबारा माइक दबाएं या नीचे दिए उदाहरण पर टैप करें।'
            : 'Awaaz saaf nahi aayi — dobara Mic dabayein ya neeche Voice Sample par tap karein.'
        );
      },
      onEnd: () => setIsListening(false),
      onUnavailable: () => {
        setIsListening(false);
        setSpokenBanner(
          language === 'HINDI'
            ? 'ब्राउज़र माइक उपलब्ध नहीं है — नीचे दिए वॉयस उदाहरण पर टैप करें या टाइप करें।'
            : 'Browser mic permission uplabdh nahi hai — neeche Voice Sample par tap karein ya naam bolein.'
        );
      },
    });
    stopVoiceRef.current = stopFn;
  };

  useEffect(() => {
    if (autoStartVoice) {
      toggleVoiceMic();
    }
    return () => {
      stopVoiceRef.current?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async () => {
    setError(null);
    setSaving(true);
    const res = await onSubmit({
      name,
      locality,
      phone,
      initialBalance: Number(opening) || 0,
    });
    setSaving(false);
    if (!res.ok) setError(res.error || 'Customer save nahi ho saka.');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#171C19]">{t.addCustomerModalTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-[#535D57]">{t.addCustomerModalSub}</p>

        {/* Prominent Voice Mic Bar inside Add Customer Modal */}
        <div className="mt-3.5 rounded-xl border border-[#D9581A]/30 bg-[#FFEFE6] p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#B34410]">
                {language === 'HINDI'
                  ? 'माइक से बोलकर ग्राहक का नाम भरें'
                  : language === 'ENGLISH'
                    ? 'Speak Customer Name via Microphone'
                    : 'Mic se Bol kar Customer ka Naam Bharein'}
              </p>
              <p className="text-[11px] text-[#78350F]">
                {language === 'HINDI'
                  ? 'उदाहरण: "दीपक कुशवाहा गांधी नगर"'
                  : language === 'ENGLISH'
                    ? 'Example: "Deepak Kushwaha Gandhi Nagar"'
                    : 'Udaharan: "Deepak Kushwaha Gandhi Nagar"'}
              </p>
            </div>
            <button
              type="button"
              onClick={toggleVoiceMic}
              className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold text-white transition-colors ${
                isListening
                  ? 'bg-[#C42424] hover:bg-[#A61C1C]'
                  : 'bg-[#D9581A] hover:bg-[#B34410]'
              }`}
            >
              {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {isListening
                ? language === 'HINDI'
                  ? 'रुकें'
                  : 'Stop Mic'
                : language === 'HINDI'
                  ? 'माइक से बोलें'
                  : language === 'ENGLISH'
                    ? 'Speak Name'
                    : 'Mic se Bolein'}
            </button>
          </div>

          {spokenBanner && (
            <p className="rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-semibold text-[#0E4D3B]">
              {spokenBanner}
            </p>
          )}

          {/* Quick 1-Tap Spoken Voice Samples */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#78350F]">
              {language === 'HINDI' ? 'बोलकर टेस्ट करें:' : 'Voice Sample:'}
            </span>
            {[
              'Deepak Kushwaha Gandhi Nagar 9876501234',
              'Vikas Verma Station Road 9812304567',
              'Sunita Devi Civil Lines 250',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => applySpokenText(sample)}
                className="rounded-lg border border-[#D9581A]/30 bg-white px-2 py-1 text-[11px] font-semibold text-[#0E4D3B] hover:bg-[#E8F3EE]"
              >
                🎙️ {sample.split(' ').slice(0, 2).join(' ')}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3.5 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.customerNamePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder={t.localityPlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder={t.phonePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={opening}
            onChange={(e) => setOpening(e.target.value)}
            placeholder={t.openingBalancePlaceholder}
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          {error && <p className="text-xs font-medium text-[#C42424]">{error}</p>}
        </div>

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
          >
            {t.cancelActionBtn}
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528] disabled:opacity-60"
          >
            {saving ? t.savingText : t.saveCustomerBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditCustomerModal({
  customer,
  existingCustomers,
  t,
  onClose,
  onRequestDelete,
  onSubmit,
}: {
  customer: Customer;
  existingCustomers: Customer[];
  t: UiTranslations;
  onClose: () => void;
  onRequestDelete: () => void;
  onSubmit: (payload: {
    name: string;
    locality: string;
    phone: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [name, setName] = useState(customer.name);
  const [locality, setLocality] = useState(customer.locality);
  const [phone, setPhone] = useState(customer.phone);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setError(null);
    const check = validateCustomerDetails(
      { customerId: customer.id, name, locality, phone },
      existingCustomers
    );
    if (!check.ok) {
      setError(check.error);
      return;
    }
    setSaving(true);
    try {
      const res = await onSubmit({
        name: check.cleanName,
        locality: check.cleanLocality,
        phone: check.cleanPhone,
      });
      if (!res.ok) setError(res.error || 'Customer details update nahi ho sake.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit Customer Details"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-[#171C19]">{t.editCustomerModalTitle}</h3>
            <p className="text-xs text-[#535D57]">
              ID: {customer.customerCode} · {t.editCustomerModalSub}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close edit modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          <div>
            <label
              htmlFor="edit-customer-name"
              className="mb-1 block text-xs font-semibold text-[#535D57]"
            >
              {t.customerNamePlaceholder}
            </label>
            <input
              id="edit-customer-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.customerNamePlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-customer-locality"
              className="mb-1 block text-xs font-semibold text-[#535D57]"
            >
              {t.localityPlaceholder}
            </label>
            <input
              id="edit-customer-locality"
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder={t.localityPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-customer-phone"
              className="mb-1 block text-xs font-semibold text-[#535D57]"
            >
              {t.phonePlaceholder}
            </label>
            <input
              id="edit-customer-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder={t.phonePlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>

          {error && <p className="text-xs font-medium text-[#C42424]">{error}</p>}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onRequestDelete}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#C42424]/30 bg-[#FDECEC] px-3.5 text-xs font-semibold text-[#C42424] hover:bg-[#FACACA]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            {t.deleteCustomerBtn}
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
            >
              {t.cancelActionBtn}
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528] disabled:opacity-60"
            >
              {saving ? t.savingText : t.saveChangesBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteCustomerModal({
  customer,
  t,
  onClose,
  onConfirmDelete,
}: {
  customer: Customer;
  t: UiTranslations;
  onClose: () => void;
  onConfirmDelete: () => Promise<{ ok: boolean; error?: string }>;
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setError(null);
    setDeleting(true);
    try {
      const res = await onConfirmDelete();
      if (!res.ok) setError(res.error || 'Customer delete nahi ho saka.');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Delete Customer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#C42424]">{t.deleteConfirmTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delete modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-3 space-y-2.5 rounded-xl bg-[#FDECEC] p-4 text-sm text-[#171C19]">
          <p>
            {t.deleteConfirmBodyPrefix}{' '}
            <strong>
              {customer.name} ({customer.locality})
            </strong>{' '}
            {t.deleteConfirmBodySuffix}
          </p>
          <p className="font-mono text-xs font-semibold text-[#C42424]">
            Phone: {formatPhone(customer.phone)} · {t.currentPendingLabel}: {formatInr(customer.balance)}
          </p>
        </div>

        {error && <p className="mt-3 text-xs font-medium text-[#C42424]">{error}</p>}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
          >
            {t.cancelActionBtn}
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C42424] px-5 text-sm font-bold text-white hover:bg-[#A61C1C] disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? t.deletingText : t.yesDeleteBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

function KhataTxModal({
  customer,
  type,
  products,
  language,
  t,
  onClose,
  onConfirm,
}: {
  customer: Customer;
  type: 'UDHAAR' | 'PAYMENT';
  products: Product[];
  language: AppLanguage;
  t: UiTranslations;
  onClose: () => void;
  onConfirm: (
    amount: number,
    note: string,
    items?: KhataPurchasedItem[],
    timestamp?: number
  ) => Promise<void>;
}) {
  const todayInfo = formatPurchaseDayAndDate(Date.now(), language);
  const [purchaseDateStr, setPurchaseDateStr] = useState(todayInfo.isoDateInput);
  const [items, setItems] = useState<KhataPurchasedItem[]>([]);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemQty, setCustomItemQty] = useState('1');
  const [customItemUnit, setCustomItemUnit] = useState('pcs');
  const [customItemPrice, setCustomItemPrice] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [stepConfirm, setStepConfirm] = useState(false);
  const [saving, setSaving] = useState(false);

  const isUdhaar = type === 'UDHAAR';

  const selectedTimestamp = useMemo(() => {
    if (!purchaseDateStr) return Date.now();
    const now = new Date();
    const [y, m, d] = purchaseDateStr.split('-').map(Number);
    if (!y || !m || !d) return Date.now();
    const dt = new Date(y, m - 1, d, now.getHours(), now.getMinutes(), now.getSeconds());
    return Number.isNaN(dt.getTime()) ? Date.now() : dt.getTime();
  }, [purchaseDateStr]);

  const selectedDayInfo = useMemo(
    () => formatPurchaseDayAndDate(selectedTimestamp, language),
    [selectedTimestamp, language]
  );

  const syncItemsToAmount = (nextItems: KhataPurchasedItem[]) => {
    setItems(nextItems);
    const total = calculateItemsTotal(nextItems);
    if (total > 0) {
      setAmount(String(total));
    } else {
      setAmount('');
    }
  };

  const handleAddQuickProduct = (prod: Product) => {
    const shortName = prod.name.split(' (')[0];
    const existingIdx = items.findIndex(
      (it) => it.name.toLowerCase() === shortName.toLowerCase() && it.unitPrice === prod.pricePerUnit
    );
    if (existingIdx >= 0) {
      const next = items.map((it, idx) => {
        if (idx !== existingIdx) return it;
        const nextQty = it.quantity + 1;
        return {
          ...it,
          quantity: nextQty,
          totalPrice: nextQty * it.unitPrice,
        };
      });
      syncItemsToAmount(next);
    } else {
      const next: KhataPurchasedItem[] = [
        ...items,
        {
          name: shortName,
          quantity: 1,
          unit: prod.unit || 'pcs',
          unitPrice: prod.pricePerUnit,
          totalPrice: prod.pricePerUnit,
        },
      ];
      syncItemsToAmount(next);
    }
  };

  const handleAddCustomItem = () => {
    const cleanName = customItemName.trim();
    const qty = Math.max(1, Number(customItemQty) || 1);
    const unitPrice = Math.max(1, Number(customItemPrice) || 0);
    if (!cleanName || unitPrice <= 0) return;

    const next: KhataPurchasedItem[] = [
      ...items,
      {
        name: cleanName,
        quantity: qty,
        unit: customItemUnit.trim() || 'pcs',
        unitPrice,
        totalPrice: Math.round(qty * unitPrice),
      },
    ];
    syncItemsToAmount(next);
    setCustomItemName('');
    setCustomItemQty('1');
    setCustomItemPrice('');
  };

  const handleRemoveItem = (index: number) => {
    const next = items.filter((_, idx) => idx !== index);
    syncItemsToAmount(next);
  };

  const parsed = Number(amount) || 0;
  const effectiveNote =
    isUdhaar && items.length > 0 ? formatItemsSummaryNote(items, note) : note;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 overflow-y-auto"
    >
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#171C19]">
            {!stepConfirm
              ? isUdhaar
                ? t.recordUdhaarTitle
                : t.recordPaymentTitle
              : t.confirmBeforeSaveTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!stepConfirm ? (
          <div className="mt-3 space-y-3.5">
            <p className="text-xs text-[#535D57]">
              {customer.name} ({customer.locality}) · {t.currentPendingLabel}:{' '}
              {formatInr(customer.balance)}
            </p>

            {/* Day & Date Selector */}
            <div className="rounded-xl border border-[#E3DFD5] bg-[#FAF9F6] p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="khata-purchase-date"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#0E4D3B]"
                >
                  <Calendar className="h-3.5 w-3.5 text-[#D9581A]" />
                  {language === 'HINDI'
                    ? 'खरीदने का दिन और तारीख'
                    : language === 'ENGLISH'
                      ? 'Purchase Day & Date'
                      : 'Kharidne ka Din aur Tareekh'}
                </label>
                <span className="rounded-md bg-[#E8F3EE] px-2 py-0.5 text-xs font-bold text-[#0E4D3B]">
                  {selectedDayInfo.dayName}, {selectedDayInfo.dateText}
                </span>
              </div>
              <input
                id="khata-purchase-date"
                type="date"
                value={purchaseDateStr}
                onChange={(e) => setPurchaseDateStr(e.target.value)}
                className="mt-2 min-h-[40px] w-full rounded-lg border border-[#E3DFD5] bg-white px-3 text-sm font-medium text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
              />
            </div>

            {/* Itemized Substance / Object & Individual Rupee Price Builder (For Udhaar) */}
            {isUdhaar && (
              <div className="rounded-xl border border-[#E3DFD5] bg-[#FAF9F6] p-3.5 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-[#171C19]">
                    {language === 'HINDI'
                      ? 'कौन-सा सामान खरीदा और किस सामान की कीमत कितने ₹ है:'
                      : language === 'ENGLISH'
                        ? 'Which Item / Substance Bought & Price (₹) per Object:'
                        : 'Kaun-sa Saaman kharida aur har saaman ki ₹ keemat:'}
                  </p>
                  {items.length > 0 && (
                    <span className="font-mono text-xs font-bold text-[#C42424]">
                      {items.length} items = {formatInr(calculateItemsTotal(items))}
                    </span>
                  )}
                </div>

                {/* Quick Pick Shop Catalog Items with Real Rupee Prices */}
                {products.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {products.slice(0, 6).map((prod) => {
                      const shortName = prod.name.split(' (')[0];
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => handleAddQuickProduct(prod)}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E3DFD5] bg-white px-2.5 py-1 text-xs font-semibold text-[#171C19] transition-colors hover:border-[#0E4D3B] hover:bg-[#E8F3EE]"
                        >
                          <Plus className="h-3 w-3 text-[#0E4D3B]" />
                          <span>{shortName}</span>
                          <span className="font-mono font-bold text-[#D9581A]">
                            ₹{prod.pricePerUnit}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Custom Item Name + Qty + Unit Rate (₹) Builder Row */}
                <div className="grid grid-cols-12 gap-2">
                  <input
                    type="text"
                    aria-label="Purchased Item Name"
                    value={customItemName}
                    onChange={(e) => setCustomItemName(e.target.value)}
                    placeholder={
                      language === 'HINDI'
                        ? 'सामान का नाम (जैसे: चीनी 1kg)'
                        : language === 'ENGLISH'
                          ? 'Item name (e.g. Sugar 1kg)'
                          : 'Saaman ka naam (e.g. Cheeni 1kg)'
                    }
                    className="col-span-5 min-h-[40px] rounded-lg border border-[#E3DFD5] bg-white px-2.5 text-xs text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
                  />
                  <input
                    type="number"
                    aria-label="Item Quantity"
                    min={1}
                    value={customItemQty}
                    onChange={(e) => setCustomItemQty(e.target.value)}
                    placeholder="Qty"
                    className="col-span-2 min-h-[40px] rounded-lg border border-[#E3DFD5] bg-white px-2 font-mono text-xs text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
                  />
                  <input
                    type="number"
                    aria-label="Item Price in Rupees"
                    min={1}
                    value={customItemPrice}
                    onChange={(e) => setCustomItemPrice(e.target.value)}
                    placeholder="₹ Price"
                    className="col-span-3 min-h-[40px] rounded-lg border border-[#E3DFD5] bg-white px-2.5 font-mono text-xs text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomItem}
                    disabled={!customItemName.trim() || !(Number(customItemPrice) > 0)}
                    className="col-span-2 inline-flex min-h-[40px] items-center justify-center rounded-lg bg-[#0E4D3B] px-2 text-xs font-bold text-white hover:bg-[#083528] disabled:opacity-40"
                  >
                    + Add
                  </button>
                </div>

                {/* Added Items Breakdown List */}
                {items.length > 0 && (
                  <div className="divide-y divide-[#EFEDE7] rounded-lg border border-[#E3DFD5] bg-white">
                    {items.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-[#171C19]">{item.name}</span>
                          <span className="ml-2 font-mono text-[#535D57]">
                            ({item.quantity} {item.unit} × {formatInr(item.unitPrice)})
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-[#C42424]">
                            {formatInr(item.totalPrice)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveItem(idx)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[#7B857F] hover:bg-[#FDECEC] hover:text-[#C42424]"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t.amountPlaceholder}
              className="min-h-[48px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-base tabular-nums focus:border-[#0E4D3B] focus:outline-none"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.notePlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>
        ) : (
          <div className="mt-3 space-y-3 rounded-xl bg-[#F7F6F2] p-4">
            <div className="flex items-center justify-between text-xs font-bold text-[#0E4D3B]">
              <span>
                {selectedDayInfo.dayName}, {selectedDayInfo.dateText}
              </span>
              <span>{isUdhaar ? t.txUdhaarGivenLabel : t.txPaymentReceivedLabel}</span>
            </div>
            <p className="text-sm text-[#171C19]">
              {customer.name} ({customer.locality}) —{' '}
              <strong className="font-mono">{formatInr(parsed)}</strong>
            </p>
            {isUdhaar && items.length > 0 && (
              <div className="rounded-lg border border-[#E3DFD5] bg-white divide-y divide-[#EFEDE7]">
                {items.map((it, idx) => (
                  <div
                    key={`confirm-item-${idx}`}
                    className="flex items-center justify-between px-3 py-1.5 text-xs"
                  >
                    <span className="font-medium text-[#171C19]">
                      {it.name} ({it.quantity} × {formatInr(it.unitPrice)})
                    </span>
                    <span className="font-mono font-bold text-[#C42424]">
                      {formatInr(it.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
            )}
            <p
              className={`font-mono text-lg font-bold tabular-nums ${
                isUdhaar ? 'text-[#C42424]' : 'text-[#157A3E]'
              }`}
            >
              {t.afterSaveLabel}:{' '}
              {formatInr(
                isUdhaar ? customer.balance + parsed : Math.max(0, customer.balance - parsed)
              )}
            </p>
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => (stepConfirm ? setStepConfirm(false) : onClose())}
            className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
          >
            {stepConfirm ? t.changeAmountBtn : t.cancelActionBtn}
          </button>
          {!stepConfirm ? (
            <button
              type="button"
              disabled={parsed <= 0}
              onClick={() => setStepConfirm(true)}
              className="min-h-[44px] rounded-xl bg-[#D9581A] px-5 text-sm font-bold text-white hover:bg-[#B34410] disabled:opacity-50"
            >
              {t.verifyContinueBtn}
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await onConfirm(
                  parsed,
                  effectiveNote,
                  isUdhaar && items.length > 0 ? items : undefined,
                  selectedTimestamp
                );
                setSaving(false);
              }}
              className="min-h-[44px] rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white hover:bg-[#116332] disabled:opacity-60"
            >
              {saving ? t.savingText : t.yesSaveBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ReminderPreviewModal({
  customer,
  transactions,
  t,
  onClose,
  onNotify,
}: {
  customer: Customer;
  transactions: KhataTransaction[];
  t: UiTranslations;
  onClose: () => void;
  onNotify: (msg: string) => void;
}) {
  const [messageType, setMessageType] = useState<KhataShareMessageType>(
    customer.balance > 0 ? 'REMINDER' : 'SUMMARY'
  );
  const [channel, setChannel] = useState<'WhatsApp' | 'SMS'>('WhatsApp');

  const message = buildKhataShareMessage(customer, transactions, messageType);
  const whatsappUrl = buildWhatsAppShareUrl(customer.phone, message);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Share via WhatsApp"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-[#157A3E]" />
            <h3 className="text-lg font-bold text-[#171C19]">{t.shareWhatsAppBtn}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Message Type: Payment Reminder vs Balance Summary */}
        <div className="mt-3 flex gap-1 rounded-xl bg-[#EFEDE7] p-1">
          <button
            type="button"
            disabled={customer.balance <= 0}
            onClick={() => setMessageType('REMINDER')}
            className={`min-h-[38px] flex-1 rounded-lg text-xs font-semibold transition-colors disabled:opacity-45 ${
              messageType === 'REMINDER'
                ? 'bg-white text-[#0E4D3B] shadow-xs'
                : 'text-[#535D57]'
            }`}
          >
            {t.paymentReminderTab}
          </button>
          <button
            type="button"
            onClick={() => setMessageType('SUMMARY')}
            className={`min-h-[38px] flex-1 rounded-lg text-xs font-semibold transition-colors ${
              messageType === 'SUMMARY'
                ? 'bg-white text-[#0E4D3B] shadow-xs'
                : 'text-[#535D57]'
            }`}
          >
            {t.balanceSummaryTab}
          </button>
        </div>

        {/* Channel Selector */}
        <div className="mt-2.5 flex items-center justify-between text-xs text-[#535D57]">
          <span>
            To: <strong className="text-[#171C19]">{customer.name}</strong> ·{' '}
            {formatPhone(customer.phone)}
          </span>
          <div className="flex items-center gap-2">
            {(['WhatsApp', 'SMS'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setChannel(tab)}
                className={`font-semibold transition-colors ${
                  channel === tab
                    ? 'text-[#0E4D3B] underline underline-offset-4'
                    : 'text-[#7B857F] hover:text-[#171C19]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`mt-2.5 max-h-56 overflow-y-auto whitespace-pre-line rounded-xl border border-[#E3DFD5] p-3.5 text-sm leading-relaxed text-[#171C19] ${
            channel === 'WhatsApp' ? 'bg-[#E7F6EC]' : 'bg-[#F7F6F2]'
          }`}
        >
          {message}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(message).catch(() => {});
              onNotify(`${channel} message copied!`);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E3DFD5] px-3.5 text-xs font-semibold text-[#0E4D3B] hover:bg-[#F7F6F2]"
          >
            <Copy className="h-3.5 w-3.5" />
            {t.copyTextBtn}
          </button>

          {channel === 'WhatsApp' ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                onNotify(
                  `WhatsApp ${messageType === 'REMINDER' ? 'payment reminder' : 'balance summary'} ${customer.name} ke liye taiyaar hai.`
                );
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white transition-colors hover:bg-[#116332] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" />
              {t.shareWhatsAppBtn}
              <ExternalLink className="h-3.5 w-3.5 opacity-80" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                onNotify(
                  `SMS ${messageType === 'REMINDER' ? 'payment reminder' : 'balance summary'} preview ready: ${customer.name} (${formatPhone(customer.phone)}).`
                );
                onClose();
              }}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528] whitespace-nowrap"
            >
              {t.sendSmsPreviewBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

