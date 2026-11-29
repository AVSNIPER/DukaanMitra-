import type { Customer } from '../types';

export type CustomerValidationResult =
  | {
      ok: true;
      cleanName: string;
      cleanLocality: string;
      cleanPhone: string;
    }
  | {
      ok: false;
      error: string;
    };

export function validateCustomerDetails(
  input: {
    customerId?: number;
    name: string;
    locality: string;
    phone: string;
  },
  existingCustomers: Pick<Customer, 'id' | 'name' | 'locality' | 'phone'>[]
): CustomerValidationResult {
  const cleanName = input.name.trim();
  const cleanLocality = input.locality.trim();
  const cleanPhone = input.phone.replace(/\D/g, '');

  if (cleanName.length < 2) {
    return { ok: false, error: 'Customer ka sahi naam daalein (kam se kam 2 akshar).' };
  }
  if (cleanLocality.length < 2) {
    return { ok: false, error: 'Address / Mohalla (Locality) sahi se daalein.' };
  }
  if (cleanPhone.length !== 10) {
    return { ok: false, error: '10 digit ka valid mobile number daalein.' };
  }

  const otherCustomers = existingCustomers.filter((c) => c.id !== input.customerId);

  const byPhone = otherCustomers.find((c) => c.phone === cleanPhone);
  if (byPhone) {
    return {
      ok: false,
      error: `Yeh phone number pehle se ${byPhone.name} (${byPhone.locality}) ke naam par registered hai.`,
    };
  }

  const byNameLocality = otherCustomers.find(
    (c) =>
      c.name.toLowerCase() === cleanName.toLowerCase() &&
      c.locality.toLowerCase() === cleanLocality.toLowerCase()
  );
  if (byNameLocality) {
    return {
      ok: false,
      error: `${cleanName} (${cleanLocality}) pehle se khata mein maujood hain (${byNameLocality.phone}).`,
    };
  }

  return {
    ok: true,
    cleanName,
    cleanLocality,
    cleanPhone,
  };
}
