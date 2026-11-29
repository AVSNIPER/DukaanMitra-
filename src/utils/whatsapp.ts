import type { Customer, KhataTransaction } from '../types';
import { formatInr } from './format';
import { formatPurchaseDayAndDate, resolveTransactionItems } from './itemizedPurchase';

export type KhataShareMessageType = 'REMINDER' | 'SUMMARY';

export const REGISTERED_SHOP_OWNER = 'Amit Kushwaha';
export const REGISTERED_STORE_NAME = 'Amit Kushwaha Kirana Store';
export const REGISTERED_UPI_ID = 'amitkushwaha@upi';

export function normalizeIndianWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `91${digits}`;
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return `91${digits.slice(1)}`;
  }
  return digits;
}

export function buildKhataShareMessage(
  customer: Pick<Customer, 'name' | 'locality' | 'balance'>,
  transactions: Pick<KhataTransaction, 'type' | 'amount' | 'note' | 'timestamp' | 'items'>[],
  messageType: KhataShareMessageType,
  storeName = REGISTERED_STORE_NAME,
  upiId = REGISTERED_UPI_ID
): string {
  const effectiveType: KhataShareMessageType =
    messageType === 'REMINDER' && customer.balance > 0 ? 'REMINDER' : 'SUMMARY';

  if (effectiveType === 'REMINDER') {
    return (
      `Namaste ${customer.name} ji (${customer.locality}),\n` +
      `${storeName} (${REGISTERED_SHOP_OWNER}) se aapka kul udhaar baaki ${formatInr(customer.balance)} hai.\n` +
      `Kripya suvidha anusar Cash ya UPI (${upiId}) par jama kar dein.\n` +
      `Dhanyawad! — ${REGISTERED_SHOP_OWNER} · DukaanMitra Khata`
    );
  }

  const recentLines = transactions
    .slice(0, 3)
    .map((tx) => {
      const sign = tx.type === 'UDHAAR' ? '+' : '-';
      const label = tx.type === 'UDHAAR' ? 'Udhaar' : 'Jama';
      const dayAndDate = formatPurchaseDayAndDate(tx.timestamp, 'ENGLISH');
      if (tx.type === 'UDHAAR') {
        const items = resolveTransactionItems(tx);
        const itemDetails =
          items.length > 0
            ? items
                .map((it) =>
                  it.quantity > 1
                    ? `${it.name}: ${it.quantity} × ${formatInr(it.unitPrice)} = ${formatInr(it.totalPrice)}`
                    : `${it.name}: ${formatInr(it.totalPrice)}`
                )
                .join(', ')
            : tx.note?.trim() || '';
        const suffix = itemDetails ? ` (${itemDetails})` : '';
        return `• ${dayAndDate.dayName}, ${dayAndDate.dateText} — ${label} ${sign}${formatInr(tx.amount)}${suffix}`;
      }
      const noteText = tx.note?.trim() ? ` (${tx.note.trim()})` : '';
      return `• ${dayAndDate.dayName}, ${dayAndDate.dateText} — ${label} ${sign}${formatInr(tx.amount)}${noteText}`;
    })
    .join('\n');

  const balanceLine =
    customer.balance > 0 ? formatInr(customer.balance) : '₹0 (Hisab Clear)';

  return (
    `Namaste ${customer.name} ji (${customer.locality}),\n` +
    `${storeName} (${REGISTERED_SHOP_OWNER}) — Aapka Khata Balance Summary:\n` +
    `Kul Baaki Balance: ${balanceLine}\n` +
    (recentLines ? `\nHaal ke Len-Den:\n${recentLines}\n` : '\n') +
    (customer.balance > 0 ? `UPI: ${upiId}\n` : '') +
    `Dhanyawad! — ${REGISTERED_SHOP_OWNER} · DukaanMitra Khata`
  );
}

export function buildWhatsAppShareUrl(phone: string, message: string): string {
  const waPhone = normalizeIndianWhatsAppPhone(phone);
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}
