import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LANGUAGE_OPTIONS,
  getLanguageOption,
  getTranslations,
} from './i18n.ts';

test('LANGUAGE_OPTIONS includes Hindi, English, Hinglish, and regional Indian languages', () => {
  const codes = LANGUAGE_OPTIONS.map((l) => l.code);
  assert.ok(codes.includes('HINDI'));
  assert.ok(codes.includes('ENGLISH'));
  assert.ok(codes.includes('HINGLISH'));
  assert.ok(codes.includes('MARATHI'));
  assert.ok(codes.includes('PUNJABI'));
  assert.ok(codes.includes('BHOJPURI'));
  assert.ok(codes.includes('TAMIL'));
  assert.ok(codes.includes('TELUGU'));
});

test('getTranslations returns distinct script UI strings for Hindi, English, and regional languages', () => {
  const hi = getTranslations('HINDI');
  const en = getTranslations('ENGLISH');
  const hinglish = getTranslations('HINGLISH');
  const mr = getTranslations('MARATHI');
  const pa = getTranslations('PUNJABI');
  const bho = getTranslations('BHOJPURI');
  const ta = getTranslations('TAMIL');
  const te = getTranslations('TELUGU');

  // Hindi full interface checks
  assert.equal(hi.navHome, 'होम');
  assert.equal(hi.navKhata, 'खाता (उधार)');
  assert.equal(hi.khataTitle, 'स्मार्ट डिजिटल खाता');
  assert.equal(hi.speakToDukaanMitraBtn, 'दुकानमित्र से बोलें');

  // English full interface checks
  assert.equal(en.navHome, 'Home');
  assert.equal(en.navKhata, 'Khata Book');
  assert.equal(en.navStock, 'Inventory');
  assert.equal(en.addNewCustomerBtn, 'Add New Customer');
  assert.equal(en.totalUdhaarToCollectTitle, 'Total Credit Due (To Collect)');

  // Hinglish checks
  assert.equal(hinglish.navKhata, 'Khata');
  assert.equal(hinglish.addNewCustomerBtn, 'Naya Grahak Jodein');

  // Regional language checks
  assert.notEqual(mr.heroTitle, hi.heroTitle);
  assert.notEqual(pa.heroTitle, hi.heroTitle);
  assert.notEqual(bho.heroTitle, hi.heroTitle);
  assert.notEqual(ta.heroTitle, en.heroTitle);
  assert.notEqual(te.heroTitle, en.heroTitle);

  assert.equal(getLanguageOption('MARATHI').speechLocale, 'mr-IN');
  assert.equal(getLanguageOption('TAMIL').speechLocale, 'ta-IN');
  assert.equal(getLanguageOption('HINDI').speechLocale, 'hi-IN');
  assert.equal(getLanguageOption('ENGLISH').speechLocale, 'en-IN');
});
