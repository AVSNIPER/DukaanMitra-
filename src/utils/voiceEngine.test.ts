import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WELCOME_INTRO_SPEECH,
  getWelcomeIntroSpeech,
  parseLocalHinglishIntent,
  parseSpokenCustomerDetails,
} from './voiceEngine';

test('getWelcomeIntroSpeech starts with "Welcome to DukaanMitra app!" across all languages', () => {
  assert.ok(WELCOME_INTRO_SPEECH.startsWith('Welcome to DukaanMitra app!'));
  assert.ok(getWelcomeIntroSpeech('HINGLISH').startsWith('Welcome to DukaanMitra app!'));
  assert.ok(getWelcomeIntroSpeech('HINDI').startsWith('Welcome to DukaanMitra app!'));
  assert.ok(getWelcomeIntroSpeech('ENGLISH').startsWith('Welcome to DukaanMitra app!'));
});

test('parseSpokenCustomerDetails extracts customer name, locality, phone, and balance from Hinglish command', () => {
  const details = parseSpokenCustomerDetails(
    'Naya customer Deepak Kushwaha Gandhi Nagar phone 9876501234 khata mein add kar do',
    []
  );
  assert.equal(details.name, 'Deepak Kushwaha');
  assert.equal(details.locality, 'Gandhi Nagar');
  assert.equal(details.phone, '9876501234');
  assert.equal(details.initialBalance, 0);
});

test('parseSpokenCustomerDetails works when only a person name is spoken into the mic', () => {
  const details = parseSpokenCustomerDetails('Vikas Verma ka naam khata mein jodo', []);
  assert.equal(details.name, 'Vikas Verma');
  assert.equal(details.locality, 'Main Market');
  assert.equal(details.phone.length, 10);
});

test('parseLocalHinglishIntent detects ADD_CUSTOMER intent from natural voice commands', () => {
  const parsed = parseLocalHinglishIntent(
    'Naya customer Sunita Sharma Station Road khata mein add kar do',
    [],
    []
  );
  assert.equal(parsed.intent, 'ADD_CUSTOMER');
  assert.equal(parsed.customerName, 'Sunita Sharma');
  assert.equal(parsed.localityHint, 'Station Road');
});

test('parseLocalHinglishIntent handles "Naya customer [Name] [Locality] add karo" with 1-word and numbered localities', () => {
  const oneWordLoc = parseLocalHinglishIntent(
    'Naya customer Ravi Kumar Lalbagh add karo',
    [],
    []
  );
  assert.equal(oneWordLoc.intent, 'ADD_CUSTOMER');
  assert.equal(oneWordLoc.customerName, 'Ravi Kumar');
  assert.equal(oneWordLoc.localityHint, 'Lalbagh');

  const numberedSector = parseLocalHinglishIntent(
    'Naya customer Priya Patel Sector 15 add karo',
    [],
    []
  );
  assert.equal(numberedSector.intent, 'ADD_CUSTOMER');
  assert.equal(numberedSector.customerName, 'Priya Patel');
  assert.equal(numberedSector.localityHint, 'Sector 15');

  const firstNameLocality = parseLocalHinglishIntent(
    'Naya customer Amit Dadar add karo',
    [],
    []
  );
  assert.equal(firstNameLocality.intent, 'ADD_CUSTOMER');
  assert.equal(firstNameLocality.customerName, 'Amit');
  assert.equal(firstNameLocality.localityHint, 'Dadar');
});

