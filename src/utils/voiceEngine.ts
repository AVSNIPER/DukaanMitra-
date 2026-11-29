import type {
  AppLanguage,
  Customer,
  ParsedIntent,
  Product,
} from '../types';

export const WELCOME_INTRO_SPEECH =
  'Welcome to DukaanMitra app! Namaste Amit Kushwaha ji, DukaanMitra mein aapka swagat hai. Batayein, aaj dukaan ke liye kya karna hai?';

export const GREETINGS: Record<AppLanguage, string> = {
  HINGLISH:
    'Welcome to DukaanMitra app! Namaste! DukaanMitra mein aapka swagat hai. Batayein, aaj dukaan ke liye kya karna hai?',
  HINDI:
    'Welcome to DukaanMitra app! नमस्ते! दुकानमित्र ऐप में आपका स्वागत है। बताइए, आज दुकान के लिए क्या करना है?',
  ENGLISH:
    'Welcome to DukaanMitra app! Namaste! Welcome to DukaanMitra. Tell me, how can I help with your shop today?',
  MARATHI:
    'Welcome to DukaanMitra app! नमस्कार! दुकानमित्र ॲप मध्ये तुमचे स्वागत आहे. सांगा, आज दुकानासाठी काय करायचे आहे?',
  PUNJABI:
    'Welcome to DukaanMitra app! ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ! ਦੁਕਾਨਮਿੱਤਰ ਐਪ ਵਿੱਚ ਤੁਹਾਡਾ ਸੁਆਗਤ ਹੈ। ਦੱਸੋ, ਅੱਜ ਦੁਕਾਨ ਲਈ ਕੀ ਕਰਨਾ ਹੈ?',
  BHOJPURI:
    'Welcome to DukaanMitra app! प्रणाम! दुकानमित्र ऐप में राउर स्वागत बा। बताईं, आज दुकान खातिर का करे के बा?',
  TAMIL:
    'Welcome to DukaanMitra app! வணக்கம்! DukaanMitra செயலிற்கு நல்வரவு. இன்று உங்கள் கடைக்கு என்ன உதவி வேண்டும்?',
  TELUGU:
    'Welcome to DukaanMitra app! నమస్కారం! DukaanMitra యాప్ కి స్వాగతం. ఈరోజు మీ దుకాణం కోసం ఏమి చేయాలో చెప్పండి?',
};

export function getWelcomeIntroSpeech(language: AppLanguage = 'HINGLISH'): string {
  return GREETINGS[language] || WELCOME_INTRO_SPEECH;
}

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

  // Detect "Mic se bol kar kisi ka name add karna" / ADD_CUSTOMER intent
  const isAddCustomerIntent =
    [
      'naya customer',
      'new customer',
      'naya grahak',
      'naya khata',
      'naam add',
      'name add',
      'naam jodo',
      'naam jod',
      'naam likho',
      'customer add',
      'customer jodo',
      'grahak jodo',
      'khata kholo',
      'khata banao',
      'नया ग्राहक',
      'नया कस्टमर',
      'नाम जोड़ो',
      'नाम जोड़ो',
      'नाम ऐड',
    ].some((k) => lower.includes(k) || raw.includes(k)) ||
    (/\b(?:add|jodo|jod)\b/i.test(lower) &&
      /\b(?:customer|grahak|naam|name)\b/i.test(lower) &&
      !lower.includes('udhaar') &&
      !lower.includes('udhar'));

  if (isAddCustomerIntent) {
    const details = parseSpokenCustomerDetails(raw, customers);
    return {
      intent: 'ADD_CUSTOMER',
      customerName: details.name || null,
      localityHint: details.locality || null,
      phoneHint: details.phone || null,
      amount: details.initialBalance > 0 ? details.initialBalance : null,
    };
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
      normalized.trim().match(/^([A-Za-z]+(?:\s+[A-Za-z]+)?)\s+(?:ko|ka|ke|ne)\b/i)?.[1] ??
      extractCandidateNameFromSentence(normalized);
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

function toTitleCaseWords(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (/^[a-zA-Z]/.test(w) ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w))
    .join(' ');
}

function generateUniquePlaceholderPhone(existingCustomers: Customer[], seedText: string): string {
  const existingPhones = new Set(existingCustomers.map((c) => c.phone));
  let hash = 0;
  for (let i = 0; i < seedText.length; i++) {
    hash = (hash * 31 + seedText.charCodeAt(i)) % 90000;
  }
  for (let offset = 0; offset < 1000; offset++) {
    const suffix = String(10000 + ((hash + offset) % 90000)).padStart(5, '0');
    const candidate = `98100${suffix}`;
    if (!existingPhones.has(candidate)) {
      return candidate;
    }
  }
  return '9810099999';
}

function extractCandidateNameFromSentence(text: string): string | null {
  const details = parseSpokenCustomerDetails(text, []);
  return details.name || null;
}

const COMMON_SURNAMES = new Set([
  'sharma',
  'verma',
  'gupta',
  'kushwaha',
  'yadav',
  'tiwari',
  'singh',
  'kumar',
  'kumari',
  'devi',
  'patel',
  'joshi',
  'mehta',
  'khan',
  'ali',
  'lal',
  'das',
  'rao',
  'reddy',
  'nair',
  'iyer',
  'mishra',
  'pandey',
  'chauhan',
  'thakur',
  'jain',
  'agarwal',
  'agrawal',
  'bansal',
  'garg',
  'goyal',
  'saxena',
  'srivastava',
  'dubey',
  'trivedi',
  'chaudhary',
  'choudhary',
  'maurya',
  'pal',
  'saini',
  'kashyap',
  'prajapati',
  'paswan',
  'ansari',
  'sheikh',
  'pathan',
  'siddiqui',
  'qureshi',
  'malik',
  'gill',
  'sandhu',
  'kaur',
  'deshmukh',
  'patil',
  'pawar',
  'shinde',
  'jadhav',
  'kulkarni',
  'chavan',
  'naidu',
  'choudhury',
  'roy',
  'ghosh',
  'bose',
  'sen',
  'mukherjee',
  'banerjee',
  'chatterjee',
  'ji',
  'bhai',
  'bhabhi',
  'chacha',
  'uncle',
  'aunty',
]);

/**
 * Parses a spoken customer name (and optional locality/mohalla, 10-digit phone, and opening balance)
 * from any Hindi, Hinglish, or English voice utterance.
 * Works both for full commands ("Naya customer Ravi Kumar Lalbagh add karo",
 * "Naya customer Deepak Kushwaha Gandhi Nagar add kar do")
 * and direct mic dictation inside the Add Customer modal ("Deepak Kushwaha, Gandhi Nagar").
 */
export function parseSpokenCustomerDetails(
  raw: string,
  existingCustomers: Customer[] = []
): {
  name: string;
  locality: string;
  phone: string;
  initialBalance: number;
} {
  let working = normalizeDevanagari(raw).trim();

  // 1. Extract 10-digit mobile number if spoken (even with spaces/hyphens like 98765 43210)
  let phone = '';
  const tenDigitMatch = working.match(/\b([6-9]\d{4}[\s-]?\d{5})\b/);
  if (tenDigitMatch) {
    phone = tenDigitMatch[1].replace(/\D/g, '');
    working = working.replace(tenDigitMatch[0], ' ');
  }

  // 2. Preserve Sector / Ward / Phase / Block / Gali numbers before extracting opening balance
  let locality = '';
  const numberedLocPattern =
    /\b((?:Sector|Ward|Phase|Block|Gali|Street|Lane|Pocket|Plot|Flat)\s*[-\s]?\s*[A-Za-z0-9]+)\b/i;
  const numberedLocMatch = working.match(numberedLocPattern);
  if (numberedLocMatch) {
    locality = toTitleCaseWords(numberedLocMatch[1].replace(/\s+/g, ' '));
    working = working.replace(numberedLocMatch[0], ' ');
  }

  // 3. Extract any remaining numeric amount for opening balance
  let initialBalance = 0;
  const amountMatches = [...working.matchAll(/\b(\d{1,6})\b/g)]
    .map((m) => Number(m[1]))
    .filter((n) => Number.isFinite(n) && n > 0 && n <= 500000);
  if (amountMatches.length > 0) {
    initialBalance = amountMatches[0];
    working = working.replace(/\b\d{1,6}\b/g, ' ');
  }

  // 4. Extract multi-word locality / mohalla if present (e.g., "Gandhi Nagar", "Station Road", "Patel Chowk", "Main Bazaar", "Civil Lines", "Nehru Colony")
  if (!locality) {
    const localityPattern =
      /\b([A-Za-z\u0900-\u097F]+\s+(?:Road|Nagar|Colony|Chowk|Bazaar|Bazar|Market|Lines|Gali|Mohalla|Vihar|Pur|Pura|Puram|Ganj|Bagh|Marg|Park|Enclave|Extension|Extn|Chauraha|Maidan|Naka|Peth|Wadi|Gaon|रोड|नगर|कॉलोनी|चौक|बाजार|मोहल्ला))\b/i;
    const locMatch = working.match(localityPattern);
    if (locMatch) {
      locality = toTitleCaseWords(locMatch[1]);
      working = working.replace(locMatch[0], ' ');
    }
  }

  // 5. Strip command filler words in Hindi, Hinglish, and English to isolate the person's name and any remaining locality tokens
  const stopWords = new Set([
    'naya',
    'naye',
    'nayi',
    'new',
    'customer',
    'grahak',
    'khata',
    'khaata',
    'mein',
    'me',
    'par',
    'pe',
    'ka',
    'ki',
    'ke',
    'ko',
    'ne',
    'se',
    'naam',
    'name',
    'add',
    'jodo',
    'jod',
    'jodiye',
    'karo',
    'kar',
    'do',
    'de',
    'dijiye',
    'likho',
    'likh',
    'banao',
    'kholo',
    'register',
    'save',
    'phone',
    'mobile',
    'number',
    'no',
    'mohalla',
    'address',
    'locality',
    'area',
    'wale',
    'wala',
    'rupaye',
    'rupaya',
    'rs',
    'inr',
    'udhaar',
    'udhar',
    'balance',
    'opening',
    'diya',
    'dena',
    'hai',
    'hain',
    'एक',
    'नया',
    'ग्राहक',
    'कस्टमर',
    'का',
    'को',
    'नाम',
    'खाता',
    'में',
    'जोड़ो',
    'जोड़ो',
    'करो',
    'कर',
    'दो',
    'लिखो',
    'मोबाइल',
    'नंबर',
  ]);

  const cleanPartTokens = (segment: string) =>
    segment
      .replace(/[.;:!?/\\()[\]"']/g, ' ')
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0 && !stopWords.has(t.toLowerCase()));

  let nameTokens: string[] = [];

  if (!locality && working.includes(',')) {
    const commaParts = working
      .split(',')
      .map((part) => cleanPartTokens(part))
      .filter((tokens) => tokens.length > 0);
    if (commaParts.length >= 2) {
      nameTokens = commaParts[0];
      locality = toTitleCaseWords(commaParts.slice(1).flat().join(' '));
    }
  }

  if (nameTokens.length === 0) {
    const cleanedTokens = cleanPartTokens(working.replace(/,/g, ' '));

    if (!locality && cleanedTokens.length >= 3) {
      // e.g. "Naya customer Ravi Kumar Lalbagh add karo" -> Name: "Ravi Kumar", Locality: "Lalbagh"
      nameTokens = cleanedTokens.slice(0, 2);
      locality = toTitleCaseWords(cleanedTokens.slice(2).join(' '));
    } else if (!locality && cleanedTokens.length === 2) {
      const secondLower = cleanedTokens[1].toLowerCase();
      const looksLikeLocalityWord =
        /(?:pur|pura|puram|ganj|bad|abad|garh|bagh|kot|gram|gaon|palli|pet|peth|wadi|nagar|vihar|colony|chowk|bazaar|bazar|market|marg|road|gali|mohalla)$/i.test(
          secondLower
        ) || !COMMON_SURNAMES.has(secondLower);
      if (looksLikeLocalityWord) {
        // e.g. "Naya customer Rahul Lalbagh add karo" or "Naya customer Amit Dadar add karo"
        nameTokens = [cleanedTokens[0]];
        locality = toTitleCaseWords(cleanedTokens[1]);
      } else {
        nameTokens = cleanedTokens;
      }
    } else {
      nameTokens = cleanedTokens.slice(0, 3);
    }
  }

  const rawName = nameTokens.join(' ');
  const name = toTitleCaseWords(rawName);

  if (!locality) {
    locality = 'Main Market';
  }
  if (!phone || phone.length !== 10) {
    phone = generateUniquePlaceholderPhone(existingCustomers, `${name}-${locality}`);
  }

  return {
    name,
    locality,
    phone,
    initialBalance,
  };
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
