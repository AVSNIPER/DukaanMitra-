import assert from 'node:assert/strict';
import test from 'node:test';
import {
  parseLocalHinglishIntent,
  parseSpokenCustomerDetails,
} from './voiceEngine';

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
