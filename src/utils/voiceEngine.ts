import type {
  AppLanguage,
  Customer,
  ParsedIntent,
  Product,
} from '../types';

export const GREETINGS: Record<AppLanguage, string> = {
  HINGLISH:
    'Namaste! DukaanMitra mein aapka swagat hai. Batayein, aaj dukaan ke liye kya karna hai?',
  HINDI:
    'नमस्ते! दुकानमित्र में आपका स्वागत है। बताइए, आज दुकान के लिए क्या करना है?',
  ENGLISH:
    'Namaste! Welcome to DukaanMitra. Tell me, how can I help with your shop today?',
  MARATHI:
    'नमस्कार! दुकानमित्र मध्ये तुमचे स्वागत आहे. सांगा, आज दुकानासाठी काय करायचे आहे?',
  PUNJABI:
    'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਦੁਕਾਨਮਿੱਤਰ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਦੱਸੋ, ਅੱਜ ਦੁਕਾਨ ਲਈ ਕੀ ਕਰਨਾ ਹੈ?',
  BHOJPURI:
    'प्रणाम! दुकानमित्र में राउर स्वागत बा। बताईं, आज दुकान खातिर का करे के बा?',
  TAMIL:
    'வணக்கம்! DukaanMitra-விற்கு நல்வரவு. இன்று உங்கள் கடைக்கு என்ன உதவி வேண்டும்?',
  TELUGU:
    'నమస్కారం! DukaanMitra కి స్వాగతం. ఈరోజు మీ దుకాణం కోసం ఏమి చేయాలో చెప్పండి?',
};

export const NOISE_RETRY_MESSAGE = 'Maaf kijiye, thoda shor hai. Kripya dobara boliye.';
export const NOISE_FALLBACK_MESSAGE =
  'Lagta hai dukaan mein kaafi shor hai. Koi baat nahi — aap neeche type karke bhi bata sakte hain.';
export const FOLLOW_UP_MESSAGE = 'Aur kuch madad chahiye?';

function normalizeDevanagari(input: string): string {
  const map: Array<[string, string]> = [
    ['राहुल शर्मा', 'Rahul Sharma'],
    ['राहुल', 'Rahul'],
    ['प्रिया वर्मा', 'Priya Verma'],
    ['प्रिया', 'Priya'],
    ['सुरेश गुप्ता', 'Suresh Gupta'],
    ['सुरेश', 'Suresh'],
    ['मीना देवी', 'Meena Devi'],
    ['अनिल यादव', 'Anil Yadav'],
    ['रमेश तिवारी', 'Ramesh Tiwari'],
    ['गांधी रोड', 'Gandhi Road'],
    ['स्टेशन रोड', 'Station Road'],
    ['मैगी', 'Maggi'],
    ['नमक', 'Tata Salt'],
    ['आटा', 'Atta'],
    ['तेल', 'Oil'],
    ['दूध', 'Milk'],
    ['चाय', 'Tea'],
    ['उधार', 'udhaar'],
    ['जमा', 'jama'],
    ['सेल', 'sale'],
    ['बिक्री', 'sale'],
    ['स्टॉक', 'stock'],
    ['बचा', 'bacha'],
    ['आज', 'aaj'],
    ['कितनी', 'kitni'],
    ['कितना', 'kitna'],
    ['रुपये', 'rupaye'],
    ['रुपए', 'rupaye'],
    ['बाकी', 'baaki'],
    ['को', 'ko'],
    ['ने', 'ne'],
  ];
  let out = input;
  for (const [k, v] of map) {
    out = out.split(k).join(v);
  }
  return out;
}

export function extractSpokenAmount(text: string): number | null {
  const lower = text.toLowerCase().replace(/,/g, '');
  const matches = [...lower.matchAll(/\b(\d+(?:\.\d{1,2})?)\b/g)]
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n < 1_000_000);
  if (matches.length > 0) {
    return matches[matches.length - 1];
  }
  const phrases: Array<[string, number]> = [
    ['do hazaar', 2000],
    ['ek hazaar', 1000],
    ['hazaar', 1000],
    ['hazar', 1000],
    ['paanch sau', 500],
    ['panch sau', 500],
    ['chaar sau', 400],
    ['char sau', 400],
    ['teen sau', 300],
    ['dhai sau', 250],
    ['do sau', 200],
    ['dedh sau', 150],
    ['ek sau', 100],
    ['sau', 100],
    ['pachaas', 50],
    ['pachas', 50],
  ];
  for (const [phrase, val] of phrases) {
    if (lower.includes(phrase)) return val;
  }
  return null;
}

export function parseLocalHinglishIntent(
  raw: string,
  customers: Customer[],
  products: Product[]
): ParsedIntent {
  const normalized = normalizeDevanagari(raw);
  const lower = normalized.toLowerCase();
  const amount = extractSpokenAmount(normalized);

  if (
    ['bas dhanyawad', 'bye', 'band karo', 'nahi aur kuch nahi', 'thank you', 'shukriya', 'no thanks'].some((k) =>
      lower.includes(k)
    )
  ) {
    return { intent: 'END_CONVERSATION' };
  }

  const isSalesQuery =
    ['sale', 'bikri', 'dhanda', 'kamai', 'becha'].some((k) => lower.includes(k)) &&
    ['kitni', 'kitna', 'total', 'aaj', 'today', 'check', 'batao', 'hui', 'hua'].some((k) =>
      lower.includes(k)
    ) &&
    amount === null;
  if (isSalesQuery) {
    return { intent: 'CHECK_SALES' };
  }

  if (
    amount !== null &&
    ['sale', 'bikri'].some((k) => lower.includes(k)) &&
    !lower.includes('udhaar') &&
    !lower.includes('udhar')
  ) {
    const mode = ['upi', 'online', 'paytm', 'phonepe', 'gpay'].some((k) => lower.includes(k))
      ? 'UPI'
      : 'CASH';
    return { intent: 'ADD_SALE', amount, paymentMode: mode };
  }

  const matchedProduct = products.find((p) => {
    const firstWord = p.name.toLowerCase().split(' ')[0];
    const aliases = p.hindiAliases
      .toLowerCase()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return lower.includes(firstWord) || aliases.some((a) => lower.includes(a));
  });

  if (
    matchedProduct &&
    amount !== null &&
    ['add', 'badha', 'update', 'set', 'daal', 'aaya', 'stock'].some((k) => lower.includes(k))
  ) {
    const mode = ['add', 'aur', 'aaya', 'badha'].some((k) => lower.includes(k)) ? 'ADD' : 'SET';
    return {
      intent: 'UPDATE_STOCK',
      productName: matchedProduct.name,
      quantity: Math.round(amount),
      stockDeltaMode: mode,
    };
  }

  const isStockQuery =
    Boolean(matchedProduct) ||
    ['stock', 'bacha', 'bache', 'inventory', 'packet', 'available', 'kam stock', 'low stock'].some((k) =>
      lower.includes(k)
    );
  if (isStockQuery && !lower.includes('udhaar') && !lower.includes('udhar') && !lower.includes('jama')) {
    return {
      intent: 'CHECK_STOCK',
      productName: matchedProduct?.name ?? (lower.includes('kam') || lower.includes('low') ? 'low' : null),
    };
  }

  const fullMatch = customers.find((c) => lower.includes(c.name.toLowerCase()));
  const firstMatch =
    fullMatch ||
    customers.find((c) => {
      const first = c.name.toLowerCase().split(' ')[0];
      return first.length >= 3 && new RegExp(`\\b${first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower);
    });
  const customerName = firstMatch?.name ?? null;
  const localityHint =
    customers.map((c) => c.locality).find((loc) => lower.includes(loc.toLowerCase())) ?? null;
  const phoneTokens = [...lower.matchAll(/\b\d{4,10}\b/g)].map((m) => m[0]);
  const phoneHint = phoneTokens.find((p) => Number(p) !== amount) ?? null;

  const isPayment =
    ['jama', 'payment', 'wapas', 'diya hai', 'diye', 'de diye', 'paid', 'pay kiya', 'chukta', 'mila', 'mile', 'received'].some(
      (k) => lower.includes(k)
    ) &&
    !lower.includes('udhaar') &&
    !lower.includes('udhar');

  if (isPayment && (customerName || amount !== null)) {
    return {
      intent: 'RECORD_PAYMENT',
      customerName,
      localityHint,
      phoneHint,
      amount,
    };
  }

  const isUdhaar =
    ['udhaar', 'udhar', 'credit', 'khata', 'likh', 'add kar', 'diya', 'dena'].some((k) =>
      lower.includes(k)
    ) && amount !== null;
  if (isUdhaar) {
    const fallbackName =
      normalized.trim().match(/^([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(?:ko|ka|ke|ne)\b/i)?.[1] ?? null;
    return {
      intent: 'ADD_UDHAAR',
      customerName: customerName || fallbackName,
      localityHint,
      phoneHint,
      amount,
    };
  }

  const isBalanceQuery =
    ['baaki', 'baki', 'balance', 'hisaab', 'hisab', 'kitna udhaar', 'kitna udhar'].some((k) =>
      lower.includes(k)
    ) && amount === null;
  if (isBalanceQuery) {
    return {
      intent: 'CHECK_BALANCE',
      customerName,
      localityHint,
      phoneHint,
    };
  }

  return { intent: 'UNKNOWN' };
}

export function findMatchingCustomers(
  nameQuery: string,
  localityHint: string | null | undefined,
  phoneHint: string | null | undefined,
  customers: Customer[]
): Customer[] {
  const clean = nameQuery.trim().toLowerCase();
  if (!clean) return [];
  let matches = customers.filter((c) => {
    const full = c.name.toLowerCase();
    const first = full.split(' ')[0];
    return (
      full === clean ||
      full.includes(clean) ||
      clean.includes(full) ||
      clean === first ||
      clean.split(' ').some((part) => part.length >= 3 && full.includes(part))
    );
  });
  if (matches.length > 1 && localityHint) {
    const locLower = localityHint.toLowerCase();
    const narrowed = matches.filter(
      (c) => c.locality.toLowerCase().includes(locLower) || locLower.includes(c.locality.toLowerCase())
    );
    if (narrowed.length > 0) matches = narrowed;
  }
  if (matches.length > 1 && phoneHint) {
    const digits = phoneHint.replace(/\D/g, '');
    const narrowed = matches.filter((c) => c.phone.endsWith(digits) || c.phone === digits);
    if (narrowed.length > 0) matches = narrowed;
  }
  return matches;
}

export function findMatchingProduct(query: string, products: Product[]): Product | null {
  const clean = query.trim().toLowerCase();
  if (!clean) return null;
  return (
    products.find((p) => {
      const aliases = p.hindiAliases
        .toLowerCase()
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean);
      const first = p.name.toLowerCase().split(' ')[0];
      return (
        p.name.toLowerCase().includes(clean) ||
        clean.includes(first) ||
        aliases.some((a) => clean.includes(a) || a.includes(clean))
      );
    }) ?? null
  );
}
