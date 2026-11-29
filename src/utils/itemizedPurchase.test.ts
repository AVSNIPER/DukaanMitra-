import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateItemsTotal,
  formatItemsSummaryNote,
  formatPurchaseDayAndDate,
  resolveTransactionItems,
} from './itemizedPurchase';

test('formatPurchaseDayAndDate returns localized weekday name and date', () => {
  // 2026-11-28 is a Saturday
  const ts = new Date('2026-11-28T15:30:00Z').getTime();
  const en = formatPurchaseDayAndDate(ts, 'ENGLISH');
  const hi = formatPurchaseDayAndDate(ts, 'HINDI');
  const hinglish = formatPurchaseDayAndDate(ts, 'HINGLISH');

  assert.ok(en.dayName.length > 0);
  assert.ok(hi.dayName.length > 0);
  assert.ok(hinglish.fullLabel.includes(en.dateText));
  assert.match(en.isoDateInput, /^\d{4}-\d{2}-\d{2}$/);
});

test('calculateItemsTotal sums totalPrice across purchased items', () => {
  const total = calculateItemsTotal([
    { name: 'Aashirvaad Atta 5kg', quantity: 1, unit: 'bag', unitPrice: 245, totalPrice: 245 },
    { name: 'Maggi Noodles', quantity: 3, unit: 'packets', unitPrice: 14, totalPrice: 42 },
  ]);
  assert.equal(total, 287);
});

test('formatItemsSummaryNote formats item names, quantities, and rupee prices', () => {
  const summary = formatItemsSummaryNote([
    { name: 'Aashirvaad Atta 5kg', quantity: 1, unit: 'bag', unitPrice: 245, totalPrice: 245 },
    { name: 'Fortune Mustard Oil 1L', quantity: 2, unit: 'bottles', unitPrice: 165, totalPrice: 330 },
  ]);
  assert.ok(summary.includes('Aashirvaad Atta 5kg (₹245)'));
  assert.ok(summary.includes('Fortune Mustard Oil 1L (2 bottles × ₹165 = ₹330)'));
});

test('resolveTransactionItems preserves explicit items and derives items from note when missing', () => {
  const explicit = resolveTransactionItems({
    type: 'UDHAAR',
    amount: 410,
    note: 'Atta and Oil',
    items: [
      { name: 'Aashirvaad Atta 5kg', quantity: 1, unit: 'bags', unitPrice: 245, totalPrice: 245 },
      { name: 'Fortune Mustard Oil 1L', quantity: 1, unit: 'bottles', unitPrice: 165, totalPrice: 165 },
    ],
  });
  assert.equal(explicit.length, 2);
  assert.equal(calculateItemsTotal(explicit), 410);

  const derived = resolveTransactionItems({
    type: 'UDHAAR',
    amount: 900,
    note: 'Aashirvaad Atta 5kg, Mustard Oil, Toor Dal',
  });
  assert.equal(derived.length, 3);
  assert.equal(calculateItemsTotal(derived), 900);
  assert.equal(derived[0].name, 'Aashirvaad Atta 5kg');
  assert.equal(derived[0].totalPrice, 245);
});
