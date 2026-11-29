import { useMemo, useState } from 'react';
import { Banknote, Plus, QrCode, TrendingUp, X } from 'lucide-react';
import type { AppLanguage, DailySalesSummary, DayChartPoint, Sale } from '../types';
import { formatInr, formatTimestamp } from '../utils/format';
import { getTranslations, type UiTranslations } from '../utils/i18n';

interface SalesDashboardModuleProps {
  todaySummary: DailySalesSummary;
  sevenDayChart: DayChartPoint[];
  sales: Sale[];
  insights: string[];
  language?: AppLanguage;
  onAddSale: (payload: {
    amount: number;
    paymentMode: 'CASH' | 'UPI';
    itemsSummary: string;
  }) => Promise<void>;
}

export function SalesDashboardModule({
  todaySummary,
  sevenDayChart,
  sales,
  insights,
  language = 'HINGLISH',
  onAddSale,
}: SalesDashboardModuleProps) {
  const t = getTranslations(language);
  const [selectedDayIdx, setSelectedDayIdx] = useState<number>(
    Math.max(0, sevenDayChart.length - 1)
  );
  const [showAddSale, setShowAddSale] = useState(false);

  const safeIdx = Math.min(selectedDayIdx, Math.max(0, sevenDayChart.length - 1));
  const selectedDay = sevenDayChart[safeIdx];
  const maxChartVal = useMemo(
    () => Math.max(1, ...sevenDayChart.map((d) => d.totalAmount)),
    [sevenDayChart]
  );
  const sevenDayTotal = useMemo(
    () => sevenDayChart.reduce((acc, d) => acc + d.totalAmount, 0),
    [sevenDayChart]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C19]">{t.salesTitle}</h1>
          <p className="text-sm text-[#535D57]">
            {t.salesSubtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddSale(true)}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 text-sm font-semibold text-white hover:bg-[#083528] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          {t.addNewSaleBtn}
        </button>
      </div>

      {/* Today's Total Sales Hero Card */}
      <div className="rounded-2xl bg-[#0E4D3B] p-6 text-white">
        <p className="text-sm font-medium text-white/80">{t.richTodayTotalSale}</p>
        <p className="mt-1 font-mono text-4xl font-bold tabular-nums">
          {formatInr(todaySummary.totalAmount)}
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl bg-white/12 px-4 py-3">
            <Banknote className="h-5 w-5 text-[#86EFAC]" />
            <div>
              <p className="text-xs text-white/75">{t.cashSaleLabel}</p>
              <p className="font-mono text-lg font-bold tabular-nums">
                {formatInr(todaySummary.cashAmount)}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white/12 px-4 py-3">
            <QrCode className="h-5 w-5 text-[#FDE68A]" />
            <div>
              <p className="text-xs text-white/75">{t.upiSaleLabel}</p>
              <p className="font-mono text-lg font-bold tabular-nums">
                {formatInr(todaySummary.upiAmount)}
              </p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs text-white/80 tabular-nums">
          {todaySummary.billCount} {t.billsTodayLabel} · {t.sevenDayTotalLabel}: {formatInr(sevenDayTotal)}
        </p>
      </div>

      {/* 7-Day Bar Chart + Insights */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#171C19]">{t.sevenDayTrendTitle}</h2>
              {selectedDay && (
                <p className="text-xs text-[#535D57]">
                  {selectedDay.dayLabel} ({selectedDay.dateLabel})
                </p>
              )}
            </div>
            {selectedDay && (
              <p
                className={`font-mono text-xl font-bold tabular-nums ${
                  selectedDay.isToday ? 'text-[#D9581A]' : 'text-[#0E4D3B]'
                }`}
              >
                {formatInr(selectedDay.totalAmount)}
              </p>
            )}
          </div>

          <div className="mt-5 grid h-44 grid-cols-7 items-end gap-2 border-b border-[#EFEDE7] pb-2">
            {sevenDayChart.map((pt, idx) => {
              const heightPct = Math.max(10, Math.round((pt.totalAmount / maxChartVal) * 100));
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={pt.dateLabel}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  aria-label={`${pt.dayLabel} sales ${formatInr(pt.totalAmount)}`}
                  className="group flex h-full flex-col items-center justify-end gap-1.5"
                >
                  <div
                    className={`w-full max-w-[38px] rounded-t-lg transition-all ${
                      isSelected
                        ? 'bg-[#D9581A]'
                        : pt.isToday
                          ? 'bg-[#0E4D3B]'
                          : 'bg-[#0E4D3B]/30 group-hover:bg-[#0E4D3B]/55'
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-2">
            {sevenDayChart.map((pt, idx) => {
              const isSelected = idx === safeIdx;
              return (
                <button
                  key={pt.dateLabel}
                  type="button"
                  onClick={() => setSelectedDayIdx(idx)}
                  className={`rounded-lg py-1.5 text-center text-xs transition-colors ${
                    isSelected
                      ? 'bg-[#E8F3EE] font-bold text-[#0E4D3B]'
                      : pt.isToday
                        ? 'font-semibold text-[#171C19]'
                        : 'text-[#535D57]'
                  }`}
                >
                  {pt.dayLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Business Insights */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5 lg:col-span-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#0E4D3B]" />
            <h2 className="text-base font-bold text-[#171C19]">{t.dukaanInsightsTitle}</h2>
          </div>
          <div className="mt-3 divide-y divide-[#EFEDE7]">
            {insights.map((line, i) => (
              <p key={i} className="py-3 text-sm leading-relaxed text-[#535D57] first:pt-1 last:pb-0">
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Sales Ledger */}
      <div className="overflow-hidden rounded-2xl border border-[#E3DFD5] bg-white">
        <div className="border-b border-[#E3DFD5] px-5 py-3.5">
          <h2 className="text-base font-bold text-[#171C19]">
            {t.recentSalesTitle} ({sales.length})
          </h2>
        </div>
        <div className="divide-y divide-[#EFEDE7]">
          {sales.slice(0, 15).map((sale) => (
            <div key={sale.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#171C19]">
                  {sale.itemsSummary}
                </p>
                <p className="mt-0.5 text-xs text-[#7B857F]">
                  {sale.paymentMode} · {sale.source} · {formatTimestamp(sale.timestamp)}
                </p>
              </div>
              <p className="shrink-0 font-mono text-base font-bold text-[#157A3E] tabular-nums">
                {formatInr(sale.amount)}
              </p>
            </div>
          ))}
        </div>
      </div>

      {showAddSale && (
        <AddSaleModal
          t={t}
          onClose={() => setShowAddSale(false)}
          onConfirm={async (amount, paymentMode, itemsSummary) => {
            await onAddSale({ amount, paymentMode, itemsSummary });
            setShowAddSale(false);
          }}
        />
      )}
    </div>
  );
}

function AddSaleModal({
  t,
  onClose,
  onConfirm,
}: {
  t: UiTranslations;
  onClose: () => void;
  onConfirm: (amount: number, mode: 'CASH' | 'UPI', items: string) => Promise<void>;
}) {
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<'CASH' | 'UPI'>('CASH');
  const [items, setItems] = useState('');
  const [stepConfirm, setStepConfirm] = useState(false);

  const parsed = Number(amount) || 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#171C19]">
            {stepConfirm ? t.confirmSaleTitle : t.addNewSaleBtn}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!stepConfirm ? (
          <div className="mt-4 space-y-3">
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={t.amountPlaceholder}
              className="min-h-[48px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-base tabular-nums"
            />
            <div className="flex gap-1 rounded-xl bg-[#EFEDE7] p-1">
              {(['CASH', 'UPI'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`min-h-[40px] flex-1 rounded-lg text-sm font-semibold ${
                    mode === m ? 'bg-white text-[#0E4D3B] shadow-xs' : 'text-[#535D57]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <input
              type="text"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder={t.notePlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm"
            />
          </div>
        ) : (
          <div className="mt-4 rounded-xl bg-[#F7F6F2] p-4 text-sm text-[#171C19]">
            {t.todaySaleConfirmPrefix}: <strong className="font-mono">{formatInr(parsed)}</strong> (
            {mode})
          </div>
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => (stepConfirm ? setStepConfirm(false) : onClose())}
            className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
          >
            {stepConfirm ? t.backBtn : t.cancelActionBtn}
          </button>
          {!stepConfirm ? (
            <button
              type="button"
              disabled={parsed <= 0}
              onClick={() => setStepConfirm(true)}
              className="min-h-[44px] rounded-xl bg-[#D9581A] px-5 text-sm font-bold text-white hover:bg-[#B34410] disabled:opacity-50"
            >
              {t.verifySaleBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onConfirm(parsed, mode, items.trim() || 'Counter kirana sale')}
              className="min-h-[44px] rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white hover:bg-[#116332]"
            >
              {t.yesSaveBtn}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

