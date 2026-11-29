import type { Customer, KhataTransaction } from '../types';
import { formatInr, formatTimestamp } from './format';

export type KhataShareMessageType = 'REMINDER' | 'SUMMARY';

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
  transactions: Pick<KhataTransaction, 'type' | 'amount' | 'note' | 'timestamp'>[],
  messageType: KhataShareMessageType,
  storeName = 'Sharma Kirana Store',
  upiId = 'sharmakirana@upi'
): string {
  const effectiveType: KhataShareMessageType =
    messageType === 'REMINDER' && customer.balance > 0 ? 'REMINDER' : 'SUMMARY';

  if (effectiveType === 'REMINDER') {
    return (
      `Namaste ${customer.name} ji (${customer.locality}),\n` +
      `${storeName} se aapka kul udhaar baaki ${formatInr(customer.balance)} hai.\n` +
      `Kripya suvidha anusar Cash ya UPI (${upiId}) par jama kar dein.\n` +
      `Dhanyawad! — DukaanMitra Khata`
    );
  }

  const recentLines = transactions
    .slice(0, 3)
    .map((tx) => {
      const sign = tx.type === 'UDHAAR' ? '+' : '-';
      const label = tx.type === 'UDHAAR' ? 'Udhaar' : 'Jama';
      const noteText = tx.note?.trim() ? ` (${tx.note.trim()})` : '';
      return `• ${formatTimestamp(tx.timestamp)} — ${label} ${sign}${formatInr(tx.amount)}${noteText}`;
    })
    .join('\n');

  const balanceLine =
    customer.balance > 0 ? formatInr(customer.balance) : '₹0 (Hisab Clear)';

  return (
    `Namaste ${customer.name} ji (${customer.locality}),\n` +
    `${storeName} — Aapka Khata Balance Summary:\n` +
    `Kul Baaki Balance: ${balanceLine}\n` +
    (recentLines ? `\nHaal ke Len-Den:\n${recentLines}\n` : '\n') +
    (customer.balance > 0 ? `UPI: ${upiId}\n` : '') +
    `Dhanyawad! — DukaanMitra Khata`
  );
}

export function buildWhatsAppShareUrl(phone: string, message: string): string {
  const waPhone = normalizeIndianWhatsAppPhone(phone);
  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}
