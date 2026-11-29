import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildKhataShareMessage,
  buildWhatsAppShareUrl,
  normalizeIndianWhatsAppPhone,
} from './whatsapp';

test('normalizeIndianWhatsAppPhone normalizes 10-digit, leading-zero, and +91 numbers', () => {
  assert.equal(normalizeIndianWhatsAppPhone('9811234567'), '919811234567');
  assert.equal(normalizeIndianWhatsAppPhone('09811234567'), '919811234567');
  assert.equal(normalizeIndianWhatsAppPhone('+91 98112-34567'), '919811234567');
});

test('buildKhataShareMessage generates payment reminder for positive balance with Amit Kushwaha store name', () => {
  const msg = buildKhataShareMessage(
    { name: 'Rahul Sharma', locality: 'Gandhi Road', balance: 700 },
    [],
    'REMINDER'
  );
  assert.match(msg, /Namaste Rahul Sharma ji \(Gandhi Road\),/);
  assert.match(msg, /Amit Kushwaha/);
  assert.match(msg, /₹700/);
  assert.match(msg, /amitkushwaha@upi/);
});

test('buildKhataShareMessage falls back to clear balance summary when balance is zero', () => {
  const msg = buildKhataShareMessage(
    { name: 'Anita Verma', locality: 'Main Market', balance: 0 },
    [
      {
        type: 'PAYMENT',
        amount: 300,
        note: 'Cash jama',
        timestamp: Date.now() - 3600_000,
      },
    ],
    'REMINDER'
  );
  assert.match(msg, /Aapka Khata Balance Summary:/);
  assert.match(msg, /₹0 \(Hisab Clear\)/);
  assert.match(msg, /Jama -₹300 \(Cash jama\)/);
  assert.doesNotMatch(msg, /UPI:/);
});

test('buildKhataShareMessage includes at most 3 recent transactions in balance summary', () => {
  const now = Date.now();
  const msg = buildKhataShareMessage(
    { name: 'Rahul Sharma', locality: 'Station Road', balance: 1200 },
    [
      { type: 'UDHAAR', amount: 500, note: 'Tx 1', timestamp: now - 1000 },
      { type: 'PAYMENT', amount: 200, note: 'Tx 2', timestamp: now - 2000 },
      { type: 'UDHAAR', amount: 300, note: 'Tx 3', timestamp: now - 3000 },
      { type: 'UDHAAR', amount: 400, note: 'Tx 4', timestamp: now - 4000 },
    ],
    'SUMMARY'
  );
  assert.match(msg, /Tx 1/);
  assert.match(msg, /Tx 2/);
  assert.match(msg, /Tx 3/);
  assert.doesNotMatch(msg, /Tx 4/);
  assert.match(msg, /UPI: amitkushwaha@upi/);
});

test('buildWhatsAppShareUrl creates valid wa.me URL with encoded text', () => {
  const url = buildWhatsAppShareUrl('9876543210', 'Namaste Rahul ji\nBaaki ₹500');
  assert.ok(url.startsWith('https://wa.me/919876543210?text='));
  assert.ok(url.includes(encodeURIComponent('Namaste Rahul ji\nBaaki ₹500')));
});
