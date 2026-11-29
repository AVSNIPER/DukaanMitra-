import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageCircle,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { Customer, KhataTransaction } from '../types';
import { formatInr, formatPhone, formatTimestamp } from '../utils/format';
import { validateCustomerDetails } from '../utils/customerValidation';
import {
  buildKhataShareMessage,
  buildWhatsAppShareUrl,
  type KhataShareMessageType,
} from '../utils/whatsapp';

interface KhataModuleProps {
  customers: Customer[];
  transactions: KhataTransaction[];
  totalUdhaar: number;
  todayPayments: number;
  onAddCustomer: (payload: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => Promise<{ ok: boolean; error?: string }>;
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
  }) => Promise<void>;
  onNotify: (msg: string) => void;
}

export function KhataModule({
  customers,
  transactions,
  totalUdhaar,
  todayPayments,
  onAddCustomer,
  onUpdateCustomer,
  onDeleteCustomer,
  onRecordKhataTx,
  onNotify,
}: KhataModuleProps) {
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'due' | 'clear'>('all');
  const [showAddCustomer, setShowAddCustomer] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [deletingCustomer, setDeletingCustomer] = useState<Customer | null>(null);
  const [txModal, setTxModal] = useState<{ customer: Customer; type: 'UDHAAR' | 'PAYMENT' } | null>(
    null
  );
  const [reminderCustomer, setReminderCustomer] = useState<Customer | null>(null);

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
        ? transactions.filter((t) => t.customerId === selectedCustomer.id)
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
              Edit Details
            </button>
            <button
              type="button"
              onClick={() => setDeletingCustomer(selectedCustomer)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-red-300/40 bg-[#C42424] px-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#A61C1C] whitespace-nowrap"
            >
              <Trash2 className="h-4 w-4" />
              Delete Customer
            </button>
            <button
              type="button"
              onClick={() => setReminderCustomer(selectedCustomer)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#25D366] px-4 text-sm font-bold text-[#062814] transition-colors hover:bg-[#1EBE5D] whitespace-nowrap"
            >
              <MessageCircle className="h-4 w-4" />
              Share via WhatsApp
            </button>
          </div>
        </div>

        {/* Account Balance & Primary Actions */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#535D57]">Kul Baaki Udhaar</p>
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
                Udhaar Diya (+₹)
              </button>
              <button
                type="button"
                onClick={() => setTxModal({ customer: selectedCustomer, type: 'PAYMENT' })}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white hover:bg-[#116332] whitespace-nowrap"
              >
                Payment Jama (-₹)
              </button>
            </div>
          </div>
        </div>

        {/* Chronological Transaction Ledger */}
        <div className="rounded-2xl border border-[#E3DFD5] bg-white overflow-hidden">
          <div className="border-b border-[#E3DFD5] px-5 py-3.5">
            <h3 className="text-base font-bold text-[#171C19]">
              Len-Den History ({customerTxs.length})
            </h3>
          </div>
          {customerTxs.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#535D57]">Abhi koi transaction nahi hai.</p>
          ) : (
            <div className="divide-y divide-[#EFEDE7]">
              {customerTxs.map((tx) => {
                const isUdhaar = tx.type === 'UDHAAR';
                return (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#171C19]">
                        {isUdhaar ? 'Udhaar Diya' : 'Payment Jama'} — {tx.note}
                      </p>
                      <p className="mt-0.5 text-xs text-[#7B857F]">
                        {formatTimestamp(tx.timestamp)} · {tx.source} · {tx.confirmationStatus}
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
                );
              })}
            </div>
          )}
        </div>

        {txModal && (
          <KhataTxModal
            customer={txModal.customer}
            type={txModal.type}
            onClose={() => setTxModal(null)}
            onConfirm={async (amount, note) => {
              await onRecordKhataTx({
                customerId: txModal.customer.id,
                type: txModal.type,
                amount,
                note,
              });
              setTxModal(null);
            }}
          />
        )}

        {reminderCustomer && (
          <ReminderPreviewModal
            customer={reminderCustomer}
            transactions={customerTxs}
            onClose={() => setReminderCustomer(null)}
            onNotify={onNotify}
          />
        )}

        {editingCustomer && (
          <EditCustomerModal
            customer={editingCustomer}
            existingCustomers={customers}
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
          <h1 className="text-2xl font-bold text-[#171C19]">Smart Digital Khata</h1>
          <p className="text-sm text-[#535D57]">
            {customers.length} Customers · Duplicate-Safe Account Ledger
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddCustomer(true)}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0E4D3B] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#083528] whitespace-nowrap"
        >
          <UserPlus className="h-4 w-4" />
          Naya Grahak Jodein
        </button>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#C42424]/20 bg-[#FDECEC] p-4">
          <p className="text-xs font-semibold text-[#C42424]">Kul Udhaar Baaki (To Collect)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#C42424] tabular-nums">
            {formatInr(totalUdhaar)}
          </p>
          <p className="mt-0.5 text-xs text-[#535D57]">
            {customers.filter((c) => c.balance > 0).length} customers par baaki hai
          </p>
        </div>
        <div className="rounded-2xl border border-[#157A3E]/20 bg-[#E7F6EC] p-4">
          <p className="text-xs font-semibold text-[#157A3E]">Aaj Jama Hua (Collected Today)</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#157A3E] tabular-nums">
            {formatInr(todayPayments)}
          </p>
          <p className="mt-0.5 text-xs text-[#535D57]">Cash / UPI khata payments</p>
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
            placeholder="Naam, mohalla ya phone number se khojein..."
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] bg-white pl-10 pr-4 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl bg-[#EFEDE7] p-1">
          {(
            [
              ['all', `Sabhi (${customers.length})`],
              ['due', 'Baaki Wale'],
              ['clear', 'Clear (₹0)'],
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
            <p className="text-sm font-semibold text-[#171C19]">Koi customer nahi mila</p>
            <p className="mt-1 text-xs text-[#535D57]">
              Search badlein ya naya customer add karein.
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
                      {isDupName ? ` · Same Name (${customer.customerCode})` : ''}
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
                      {customer.balance > 0 ? 'Baaki' : 'Clear'}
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
          onClose={() => setShowAddCustomer(false)}
          onSubmit={async (payload) => {
            const res = await onAddCustomer(payload);
            if (res.ok) setShowAddCustomer(false);
            return res;
          }}
        />
      )}
    </div>
  );
}

function AddCustomerModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    locality: string;
    phone: string;
    initialBalance: number;
  }) => Promise<{ ok: boolean; error?: string }>;
}) {
  const [name, setName] = useState('');
  const [locality, setLocality] = useState('');
  const [phone, setPhone] = useState('');
  const [opening, setOpening] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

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
          <h3 className="text-lg font-bold text-[#171C19]">Naya Customer Jodein</h3>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#535D57] hover:bg-[#F7F6F2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-xs text-[#535D57]">
          Duplicate records se bachne ke liye Mohalla/Locality aur unique 10-digit phone number
          zaroori hai.
        </p>

        <div className="mt-4 space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Customer Ka Naam * (e.g. Deepak Sharma)"
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="text"
            value={locality}
            onChange={(e) => setLocality(e.target.value)}
            placeholder="Mohalla / Locality * (e.g. Gandhi Road)"
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-Digit Mobile Number *"
            className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-sm focus:border-[#0E4D3B] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            value={opening}
            onChange={(e) => setOpening(e.target.value)}
            placeholder="Purana Baaki (Optional ₹)"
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
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528] disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Customer'}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditCustomerModal({
  customer,
  existingCustomers,
  onClose,
  onRequestDelete,
  onSubmit,
}: {
  customer: Customer;
  existingCustomers: Customer[];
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
            <h3 className="text-lg font-bold text-[#171C19]">Edit Customer Details</h3>
            <p className="text-xs text-[#535D57]">
              ID: {customer.customerCode} · Naam, Address / Mohalla ya Phone Number badlein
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
              Customer Ka Naam *
            </label>
            <input
              id="edit-customer-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Customer Ka Naam *"
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-customer-locality"
              className="mb-1 block text-xs font-semibold text-[#535D57]"
            >
              Address / Mohalla (Locality) *
            </label>
            <input
              id="edit-customer-locality"
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              placeholder="Address / Mohalla (e.g. Gandhi Road, Shop 4) *"
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm text-[#171C19] focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="edit-customer-phone"
              className="mb-1 block text-xs font-semibold text-[#535D57]"
            >
              10-Digit Mobile Number *
            </label>
            <input
              id="edit-customer-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-Digit Mobile Number *"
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
            Delete Customer
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="min-h-[44px] rounded-xl bg-[#0E4D3B] px-5 text-sm font-bold text-white hover:bg-[#083528] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function DeleteCustomerModal({
  customer,
  onClose,
  onConfirmDelete,
}: {
  customer: Customer;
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
          <h3 className="text-lg font-bold text-[#C42424]">Customer Khata Delete Karein?</h3>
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
            Kya aap sach mein{' '}
            <strong>
              {customer.name} ({customer.locality})
            </strong>{' '}
            ka naam aur khata record delete karna chahte hain?
          </p>
          <p className="font-mono text-xs font-semibold text-[#C42424]">
            Phone: {formatPhone(customer.phone)} · Current Balance: {formatInr(customer.balance)}
          </p>
        </div>

        {error && <p className="mt-3 text-xs font-medium text-[#C42424]">{error}</p>}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl border border-[#E3DFD5] px-4 text-sm font-semibold text-[#535D57]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={handleConfirm}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#C42424] px-5 text-sm font-bold text-white hover:bg-[#A61C1C] disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? 'Deleting...' : 'Haan, Delete Karein'}
          </button>
        </div>
      </div>
    </div>
  );
}

function KhataTxModal({
  customer,
  type,
  onClose,
  onConfirm,
}: {
  customer: Customer;
  type: 'UDHAAR' | 'PAYMENT';
  onClose: () => void;
  onConfirm: (amount: number, note: string) => Promise<void>;
}) {
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [stepConfirm, setStepConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const parsed = Number(amount) || 0;
  const isUdhaar = type === 'UDHAAR';

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-lg font-bold text-[#171C19]">
          {!stepConfirm
            ? isUdhaar
              ? 'Udhaar Likhna'
              : 'Payment Jama Karna'
            : 'Save Karne Se Pehle Confirm Karein'}
        </h3>

        {!stepConfirm ? (
          <div className="mt-3 space-y-3">
            <p className="text-xs text-[#535D57]">
              {customer.name} ({customer.locality}) · Abhi Baaki: {formatInr(customer.balance)}
            </p>
            <input
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Amount (₹) *"
              className="min-h-[48px] w-full rounded-xl border border-[#E3DFD5] px-3.5 font-mono text-base tabular-nums focus:border-[#0E4D3B] focus:outline-none"
            />
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (e.g. Atta, Oil, Cash Jama)"
              className="min-h-[46px] w-full rounded-xl border border-[#E3DFD5] px-3.5 text-sm focus:border-[#0E4D3B] focus:outline-none"
            />
          </div>
        ) : (
          <div className="mt-3 space-y-2 rounded-xl bg-[#F7F6F2] p-4">
            <p className="text-sm text-[#171C19]">
              {customer.name} ({customer.locality}) ke khata mein{' '}
              <strong className="font-mono">{formatInr(parsed)}</strong>{' '}
              {isUdhaar ? 'udhaar add' : 'payment jama'} karna hai?
            </p>
            <p
              className={`font-mono text-lg font-bold tabular-nums ${
                isUdhaar ? 'text-[#C42424]' : 'text-[#157A3E]'
              }`}
            >
              Naya Total Baaki:{' '}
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
            {stepConfirm ? 'Amount Badlein' : 'Cancel'}
          </button>
          {!stepConfirm ? (
            <button
              type="button"
              disabled={parsed <= 0}
              onClick={() => setStepConfirm(true)}
              className="min-h-[44px] rounded-xl bg-[#D9581A] px-5 text-sm font-bold text-white hover:bg-[#B34410] disabled:opacity-50"
            >
              Verify & Continue
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={async () => {
                setSaving(true);
                await onConfirm(parsed, note);
                setSaving(false);
              }}
              className="min-h-[44px] rounded-xl bg-[#157A3E] px-5 text-sm font-bold text-white hover:bg-[#116332] disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Haan, Save Karein'}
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
  onClose,
  onNotify,
}: {
  customer: Customer;
  transactions: KhataTransaction[];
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
            <h3 className="text-lg font-bold text-[#171C19]">Share via WhatsApp</h3>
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
            Payment Reminder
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
            Balance Summary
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
              onNotify(`${channel} message copy ho gaya!`);
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E3DFD5] px-3.5 text-xs font-semibold text-[#0E4D3B] hover:bg-[#F7F6F2]"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Text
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
              Share via WhatsApp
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
              Send SMS Preview
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
