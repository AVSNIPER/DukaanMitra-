import { useMemo, useState } from 'react';
import { AlertTriangle, Edit3, Mic, Plus, Search, X } from 'lucide-react';
import type { AppLanguage, Product } from '../types';
import { formatInr } from '../utils/format';
import { getTranslations, type UiTranslations } from '../utils/i18n';

interface InventoryModuleProps {
  products: Product[];
  language?: AppLanguage;
  onAddProduct: (payload: {
    name: string;
    hindiAliases: string;
    category: string;
    quantity: number;
    unit: string;
    minThreshold: number;
    pricePerUnit: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  onUpdateStock: (payload: {
    productId: number;
    quantity: number;
    minThreshold: number;
  }) => Promise<void>;
  onVoiceStockSearch: () => void;
}

export function InventoryModule({
  products,
  language = 'HINGLISH',
  onAddProduct,
  onUpdateStock,
  onVoiceStockSearch,
}: InventoryModuleProps) {
  const t = getTranslations(language);
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);

  const lowStockItems = useMemo(
    () => products.filter((p) => p.quantity <= p.minThreshold),
    [products]
  );

  const totalValue = useMemo(
    () => products.reduce((acc, p) => acc + p.quantity * p.pricePerUnit, 0),
    [products]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.hindiAliases.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesLow = !lowOnly || p.quantity <= p.minThreshold;
      return matchesQ && matchesLow;
    });
  }, [products, search, lowOnly]);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#171C19]">{t.stockTitle}</h1>
          <p className="text-sm text-[#535D57] tabular-nums">
            {products.length} {t.productsCountLabel} · {t.totalStockValueLabel}: {formatInr(totalValue)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 text-sm font-semibold text-white hover:bg-[#083528] whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          {t.addNewProductBtn}
        </button>
      </div>

      {/* Low Stock Alert Strip */}
      {lowStockItems.length > 0 && (
        <button
          type="button"
          onClick={() => setLowOnly((v) => !v)}
          className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#C42424]/30 bg-[#FDECEC] px-4 py-3.5 text-left transition-colors hover:bg-[#FADCDC]"
        >
          <div className="flex items-start gap-3 min-w-0">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C42424]" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#C42424]">
                {lowStockItems.length} {t.lowStockAlertBannerSuffix}
              </p>
              <p className="truncate text-xs text-[#171C19]">
                {lowStockItems
                  .slice(0, 4)
                  .map((i) => `${i.name.split(' (')[0]} (${i.quantity} ${i.unit})`)
                  .join(' · ')}
              </p>
            </div>
          </div>
          <span className="shrink-0 text-xs font-bold text-[#C42424] whitespace-nowrap">
            {lowOnly ? t.showAllItemsLink : t.filterLowStockLink}
          </span>
        </button>
      )}

      {/* Search + Voice Search + Filter Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7B857F]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.stockSearchPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] bg-white pl-10 pr-4 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={onVoiceStockSearch}
            aria-label="Voice stock search"
            title="Voice stock search"
            className="inline-flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl bg-[#D9581A] text-white hover:bg-[#B34410]"
          >
            <Mic className="h-5 w-5" />
          </button>
        </div>

        <div className="flex items-center gap-1 rounded-xl bg-[#EFEDE7] p-1">
          <button
            type="button"
            onClick={() => setLowOnly(false)}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap ${
              !lowOnly ? 'bg-white text-[#0E4D3B] shadow-xs' : 'text-[#535D57]'
            }`}
          >
            {t.allItemsTabPrefix} ({products.length})
          </button>
          <button
            type="button"
            onClick={() => setLowOnly(true)}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap ${
              lowOnly ? 'bg-white text-[#C42424] shadow-xs' : 'text-[#535D57]'
            }`}
          >
            {t.lowStockTabPrefix} ({lowStockItems.length})
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {filtered.map((product) => {
          const isLow = product.quantity <= product.minThreshold;
          const pct = Math.min(
            100,
            Math.max(
              6,
              product.minThreshold > 0
                ? Math.round((product.quantity / (product.minThreshold * 2)) * 100)
                : 100
            )
          );
          return (
            <button
              key={product.id}
              type="button"
              onClick={() => setEditing(product)}
              className={`flex flex-col justify-between gap-3 rounded-2xl border bg-white p-4 text-left transition-colors hover:bg-[#FAF9F6] ${
                isLow ? 'border-[#C42424]/45' : 'border-[#E3DFD5]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold text-[#171C19]">{product.name}</p>
                  <p className="mt-0.5 text-xs text-[#535D57]">
                    {product.category} · {t.rateLabel} {formatInr(product.pricePerUnit)} · {t.minAlertLabel}{' '}
                    {product.minThreshold} {product.unit}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p
                    className={`font-mono text-lg font-bold tabular-nums ${
                      isLow ? 'text-[#C42424]' : 'text-[#0E4D3B]'
                    }`}
                  >
                    {product.quantity} {product.unit}
                  </p>
                  {isLow ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#C42424]">
                      <AlertTriangle className="h-3 w-3" />
                      {t.lowStockBadge}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-[#157A3E]">{t.stockOkBadge}</span>
                  )}
                </div>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#EFEDE7]">
                <div
                  className={`h-full rounded-full ${isLow ? 'bg-[#C42424]' : 'bg-[#0E4D3B]'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#7B857F]">{product.skuCode}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#0E4D3B]">
                  <Edit3 className="h-3.5 w-3.5" />
                  {t.updateStockLimitLink}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {showAdd && (
        <AddProductModal
          t={t}
          onClose={() => setShowAdd(false)}
          onSubmit={async (payload) => {
            const res = await onAddProduct(payload);
            if (res.ok) setShowAdd(false);
            return res;
          }}
        />
      )}

      {editing && (
        <UpdateStockModal
          product={editing}
          t={t}
          onClose={() => setEditing(null)}
          onConfirm={async (qty, minThreshold) => {
            await onUpdateStock({ productId: editing.id, quantity: qty, minThreshold });
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function AddProductModal({
  t,
  onClose,
  onSubmit,
}: {
  t: UiTranslations;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    hindiAliases: string;
    category: string;
    quantity: number;
    unit: string;
    minThreshold: number;
    pricePerUnit: number;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [name, setName] = useState('');
  const [aliases, setAliases] = useState('');
  const [category, setCategory] = useState('Staples');
  const [qty, setQty] = useState('20');
  const [unit, setUnit] = useState('packets');
  const [minThreshold, setMinThreshold] = useState('10');
  const [price, setPrice] = useState('45');
  const [error, setError] = useState<string | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-[#171C19]">{t.addNewProductBtn}</h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Product Name * (e.g. Sugar / Chini 1kg)"
            className="min-h-[44px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="text"
            value={aliases}
            onChange={(e) => setAliases(e.target.value)}
            placeholder="Hindi / Voice Keywords (e.g. chini, shakkar, sugar)"
            className="min-h-[44px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            placeholder="Category (Staples, Snacks, Dairy...)"
            className="min-h-[44px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              min={0}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder="Quantity"
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm"
            />
            <input
              type="text"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              placeholder="Unit (packets/kg)"
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-3.5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="number"
              min={0}
              value={minThreshold}
              onChange={(e) => setMinThreshold(e.target.value)}
              placeholder="Min Alert Limit"
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm"
            />
            <input
              type="number"
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (₹)"
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm"
            />
          </div>
          {error && <p className="text-xs text-[#C42424]">{error}</p>}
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
            onClick={async () => {
              const res = await onSubmit({
                name,
                hindiAliases: aliases,
                category,
                quantity: Number(qty) || 0,
                unit,
                minThreshold: Number(minThreshold) || 5,
                pricePerUnit: Number(price) || 10,
              });
              if (!res.ok) setError(res.error || 'Product add nahi ho saka.');
            }}
            className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528]"
          >
            {t.saveProductBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

function UpdateStockModal({
  product,
  t,
  onClose,
  onConfirm,
}: {
  product: Product;
  t: UiTranslations;
  onClose: () => void;
  onConfirm: (qty: number, minThreshold: number) => Promise<void>;
}) {
  const [qty, setQty] = useState(String(product.quantity));
  const [minT, setMinT] = useState(String(product.minThreshold));
  const [stepConfirm, setStepConfirm] = useState(false);

  const parsedQty = Math.max(0, Number(qty) || 0);
  const parsedMin = Math.max(0, Number(minT) || 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-[#171C19]">
          {stepConfirm ? t.confirmBeforeSaveTitle : product.name}
        </h3>

        {!stepConfirm ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-[#535D57]">
              {product.quantity} {product.unit} {t.availableSuffix}
            </p>
            <div className="grid grid-cols-4 gap-2">
              {[-5, -1, +5, +10].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setQty(String(Math.max(0, parsedQty + d)))}
                  className="min-h-[40px] rounded-xl bg-[#E8F3EE] font-mono text-sm font-bold text-[#0E4D3B] hover:bg-[#D5EAE1]"
                >
                  {d > 0 ? `+${d}` : d}
                </button>
              ))}
            </div>
            <div>
              <label className="text-xs font-medium text-[#535D57]">
                {t.newQuantityLabel} ({product.unit})
              </label>
              <input
                type="number"
                min={0}
                value={qty}
                onChange={(e) => setQty(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-base tabular-nums"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-[#535D57]">
                {t.minAlertLimitLabel}
              </label>
              <input
                type="number"
                min={0}
                value={minT}
                onChange={(e) => setMinT(e.target.value)}
                className="mt-1 min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-base tabular-nums"
              />
            </div>
          </div>
        ) : (
          <div className="mt-3 space-y-2 rounded-xl bg-[#F7F6F2] p-4 text-sm">
            <p className="text-[#171C19]">
              <strong>{product.name}</strong>:{' '}
              <span className="font-mono font-bold">
                {product.quantity} → {parsedQty} {product.unit}
              </span>{' '}
              ({t.minAlertLabel}: <span className="font-mono font-bold">{parsedMin}</span>)
            </p>
            {parsedQty <= parsedMin && (
              <p className="text-xs font-semibold text-[#C42424]">
                {t.lowStockBadge}: {parsedQty} &le; {parsedMin}
              </p>
            )}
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
              onClick={() => setStepConfirm(true)}
              className="min-h-[44px] rounded-xl bg-[#D9581A] px-5 text-sm font-bold text-white hover:bg-[#B34410]"
            >
              {t.verifyUpdateBtn}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onConfirm(parsedQty, parsedMin)}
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

