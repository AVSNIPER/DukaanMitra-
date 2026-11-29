import test from 'node:test';
import assert from 'node:assert/strict';
import { validateCustomerDetails } from './customerValidation';

const sampleCustomers = [
  { id: 1, name: 'Rahul Sharma', locality: 'Gandhi Road', phone: '9876543210' },
  { id: 2, name: 'Rahul Sharma', locality: 'Station Road', phone: '9823456781' },
  { id: 3, name: 'Priya Verma', locality: 'Shastri Nagar', phone: '9811223344' },
];

test('allows updating a customer name, locality/address, or phone number when unique', () => {
  const res = validateCustomerDetails(
    {
      customerId: 1,
      name: 'Rahul Kumar Sharma',
      locality: 'MG Road, Shop No. 4',
      phone: '9876500000',
    },
    sampleCustomers
  );
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.cleanName, 'Rahul Kumar Sharma');
    assert.equal(res.cleanLocality, 'MG Road, Shop No. 4');
    assert.equal(res.cleanPhone, '9876500000');
  }
});

test('allows keeping the same customer phone when only changing name or address', () => {
  const res = validateCustomerDetails(
    {
      customerId: 1,
      name: 'Rahul S.',
      locality: 'Naya Bazar Lane 2',
      phone: '98765 43210',
    },
    sampleCustomers
  );
  assert.equal(res.ok, true);
});

test('rejects duplicate phone belonging to another customer', () => {
  const res = validateCustomerDetails(
    {
      customerId: 1,
      name: 'Rahul Sharma',
      locality: 'Gandhi Road',
      phone: '9811223344',
    },
    sampleCustomers
  );
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.match(res.error, /Priya Verma/);
  }
});

test('rejects duplicate name + address/locality belonging to another customer', () => {
  const res = validateCustomerDetails(
    {
      customerId: 1,
      name: 'Rahul Sharma',
      locality: 'Station Road',
      phone: '9876543210',
    },
    sampleCustomers
  );
  assert.equal(res.ok, false);
  if (!res.ok) {
    assert.match(res.error, /Station Road/);
  }
});

test('rejects invalid short name, short address, or non-10-digit phone', () => {
  assert.equal(
    validateCustomerDetails(
      { customerId: 1, name: 'R', locality: 'Gandhi Road', phone: '9876543210' },
      sampleCustomers
    ).ok,
    false
  );
  assert.equal(
    validateCustomerDetails(
      { customerId: 1, name: 'Rahul', locality: 'G', phone: '9876543210' },
      sampleCustomers
    ).ok,
    false
  );
  assert.equal(
    validateCustomerDetails(
      { customerId: 1, name: 'Rahul', locality: 'Gandhi Road', phone: '98765' },
      sampleCustomers
    ).ok,
    false
  );
});
