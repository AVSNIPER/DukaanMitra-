import type {
  AppLanguage,
  KhataPurchasedItem,
  KhataTransaction,
  Product,
} from '../types';

const WEEKDAYS_BY_LANGUAGE: Record<AppLanguage, string[]> = {
  ENGLISH: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  HINGLISH: [
    'Ravivaar (Sunday)',
    'Somvaar (Monday)',
    'Mangalvaar (Tuesday)',
    'Budhvaar (Wednesday)',
    'Guruvaar (Thursday)',
    'Shukravaar (Friday)',
    'Shanivaar (Saturday)',
  ],
  HINDI: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  MARATHI: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  PUNJABI: ['ਐਤਵਾਰ', 'ਸੋਮਵਾਰ', 'ਮੰਗਲਵਾਰ', 'ਬੁੱਧਵਾਰ', 'ਵੀਰਵਾਰ', 'ਸ਼ੁੱਕਰਵਾਰ', 'ਸ਼ਨਿੱਚਰਵਾਰ'],
  BHOJPURI: ['एतवार', 'सोमवार', 'मंगल', 'बुध', 'बृहस्पति', 'शुक्र', 'शनिचर'],
  TAMIL: [
    'ஞாயிறु (Sunday)',
    'திங்கள் (Monday)',
    'செவ்வாய் (Tuesday)',
    'புதன் (Wednesday)',
    'வியாழன் (Thursday)',
    'வெள்ளி (Friday)',
    'சனி (Saturday)',
  ],
  TELUGU: [
    'ఆదివారం (Sunday)',
    'సోమవారం (Monday)',
    'మంగళవారం (Tuesday)',
    'బుధవారం (Wednesday)',
    'గురువారం (Thursday)',
    'శుక్రవారం (Friday)',
    'శనివారం (Saturday)',
  ],
};

export interface PurchaseDayAndDate {
  dayName: string;
  dateText: string;
  timeText: string;
  isoDateInput: string;
  fullLabel: string;
}

export function formatPurchaseDayAndDate(
  timestamp: number,
  language: AppLanguage = 'HINGLISH'
): PurchaseDayAndDate {
  const d = new Date(timestamp);
  const weekdayIdx = d.getDay();
  const names = WEEKDAYS_BY_LANGUAGE[language] ?? WEEKDAYS_BY_LANGUAGE.HINGLISH;
  const dayName = names[weekdayIdx] ?? WEEKDAYS_BY_LANGUAGE.ENGLISH[weekdayIdx];

  const dateText = d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const timeText = d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const isoDateInput = `${year}-${month}-${day}`;

  return {
    dayName,
    dateText,
    timeText,
    isoDateInput,
    fullLabel: `${dayName}, ${dateText} · ${timeText}`,
  };
}

export function calculateItemsTotal(items: KhataPurchasedItem[]): number {
  return items.reduce((sum, item) => {
    const lineTotal =
      typeof item.totalPrice === 'number' && item.totalPrice > 0
        ? item.totalPrice
        : Math.round((Number(item.quantity) || 1) * (Number(item.unitPrice) || 0));
    return sum + lineTotal;
  }, 0);
}

export function formatItemsSummaryNote(
  items: KhataPurchasedItem[],
  fallbackNote = ''
): string {
  if (!items || items.length === 0) {
    return fallbackNote.trim() || 'Kirana items';
  }
  const parts = items.map((item) => {
    const qty = Number(item.quantity) || 1;
    const unit = item.unit ? ` ${item.unit}` : '';
    const lineTotal =
      typeof item.totalPrice === 'number' && item.totalPrice > 0
        ? item.totalPrice
        : Math.round(qty * (Number(item.unitPrice) || 0));
    if (qty > 1) {
      return `${item.name} (${qty}${unit} × ₹${item.unitPrice} = ₹${lineTotal})`;
    }
    return `${item.name} (₹${lineTotal})`;
  });
  const extra = fallbackNote.trim();
  return extra ? `${parts.join(', ')} — ${extra}` : parts.join(', ');
}

const KNOWN_ITEM_RATES: Array<{
  keywords: string[];
  defaultName: string;
  unit: string;
  unitPrice: number;
}> = [
  { keywords: ['atta', 'aashirvaad', 'आटा'], defaultName: 'Aashirvaad Atta 5kg', unit: 'bags', unitPrice: 245 },
  { keywords: ['mustard', 'sarson', 'oil', 'tel', 'सरसों'], defaultName: 'Fortune Mustard Oil 1L', unit: 'bottles', unitPrice: 165 },
  { keywords: ['toor', 'arhar', 'dal', 'दाल'], defaultName: 'Tata Sampann Toor Dal 1kg', unit: 'packets', unitPrice: 160 },
  { keywords: ['surf', 'detergent', 'washing'], defaultName: 'Surf Excel Easy Wash 1kg', unit: 'packets', unitPrice: 135 },
  { keywords: ['rice', 'chawal', 'basmati', 'चावल'], defaultName: 'Basmati Rice 1kg', unit: 'kg', unitPrice: 90 },
  { keywords: ['sugar', 'cheeni', 'चीनी'], defaultName: 'Sugar (Cheeni) 1kg', unit: 'kg', unitPrice: 45 },
  { keywords: ['tea', 'chai', 'patti', 'चाय'], defaultName: 'Tata Tea Gold 250g', unit: 'packets', unitPrice: 115 },
  { keywords: ['milk', 'doodh', 'amul', 'दूध'], defaultName: 'Amul Taaza Milk 500ml', unit: 'pouches', unitPrice: 34 },
  { keywords: ['salt', 'namak', 'नमक'], defaultName: 'Tata Salt 1kg', unit: 'packets', unitPrice: 28 },
  { keywords: ['maggi', 'noodles', 'मैगी'], defaultName: 'Maggi 2-Minute Noodles', unit: 'packets', unitPrice: 14 },
  { keywords: ['parle', 'biscuit', 'बिस्कुट'], defaultName: 'Parle-G Gold Biscuits', unit: 'packets', unitPrice: 10 },
];

function matchCatalogOrKnownPrice(
  rawSegment: string,
  products: Product[]
): { name: string; unit: string; unitPrice: number } {
  const clean = rawSegment.trim();
  const lower = clean.toLowerCase();

  // First try shop product catalog
  for (const prod of products) {
    const prodLower = prod.name.toLowerCase();
    const shortProd = prodLower.split(' (')[0].trim();
    const firstWord = shortProd.split(' ')[0];
    if (
      prodLower === lower ||
      prodLower.includes(lower) ||
      lower.includes(shortProd) ||
      (firstWord.length >= 4 && lower.includes(firstWord))
    ) {
      return {
        name: clean,
        unit: prod.unit || 'pcs',
        unitPrice: prod.pricePerUnit,
      };
    }
  }

  // Fallback to known Indian kirana staples
  for (const known of KNOWN_ITEM_RATES) {
    if (known.keywords.some((kw) => lower.includes(kw))) {
      return {
        name: clean,
        unit: known.unit,
        unitPrice: known.unitPrice,
      };
    }
  }

  return {
    name: clean,
    unit: 'item',
    unitPrice: 100,
  };
}

/**
 * Resolves the itemized objects and their individual prices in ₹ for any KhataTransaction.
 * - If the transaction has explicit `items`, returns them directly.
 * - If the transaction is an `UDHAAR` entry with only a `note` string, derives each item and its price
 *   so that every item has a clear rupee price and the total matches `tx.amount`.
 */
export function resolveTransactionItems(
  tx: Pick<KhataTransaction, 'type' | 'amount' | 'note' | 'items'>,
  products: Product[] = []
): KhataPurchasedItem[] {
  if (tx.type !== 'UDHAAR') {
    return [];
  }

  if (Array.isArray(tx.items) && tx.items.length > 0) {
    return tx.items.map((item) => {
      const qty = Math.max(1, Number(item.quantity) || 1);
      const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
      const totalPrice =
        typeof item.totalPrice === 'number' && item.totalPrice > 0
          ? item.totalPrice
          : Math.round(qty * unitPrice);
      return {
        name: item.name.trim() || 'Kirana Item',
        quantity: qty,
        unit: item.unit || 'pcs',
        unitPrice,
        totalPrice,
      };
    });
  }

  const totalAmount = Math.max(0, Math.round(Number(tx.amount) || 0));
  if (totalAmount <= 0) return [];

  const rawNote = (tx.note || '').trim();
  const isVoiceSentenceNote = /rupaye\s+ka\s+udhaar/i.test(rawNote);
  const isGenericNote =
    !rawNote ||
    isVoiceSentenceNote ||
    /^voice udhaar/i.test(rawNote) ||
    /^opening khata/i.test(rawNote) ||
    /^opening balance/i.test(rawNote) ||
    /^manual udhaar/i.test(rawNote);

  if (isGenericNote) {
    return [
      {
        name: isVoiceSentenceNote
          ? 'Kirana Ration / General Items (Voice Entry)'
          : rawNote || 'Kirana Ration / General Items',
        quantity: 1,
        unit: 'bill',
        unitPrice: totalAmount,
        totalPrice: totalAmount,
      },
    ];
  }

  // Split comma / plus separated items from note (e.g., "Aashirvaad Atta 5kg, Mustard Oil, Toor Dal")
  const segments = rawNote
    .split(/[,+;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (segments.length <= 1) {
    return [
      {
        name: segments[0] || rawNote,
        quantity: 1,
        unit: 'pack',
        unitPrice: totalAmount,
        totalPrice: totalAmount,
      },
    ];
  }

  const baseMatches = segments.map((seg) => matchCatalogOrKnownPrice(seg, products));
  const baseSum = baseMatches.reduce((acc, m) => acc + m.unitPrice, 0);

  if (baseSum <= 0) {
    const evenShare = Math.floor(totalAmount / segments.length);
    return segments.map((seg, idx) => {
      const price =
        idx === segments.length - 1
          ? totalAmount - evenShare * (segments.length - 1)
          : evenShare;
      return {
        name: seg,
        quantity: 1,
        unit: 'item',
        unitPrice: price,
        totalPrice: price,
      };
    });
  }

  // Allocate totalAmount across the matched items so each item shows realistic unit rate & quantity
  const items: KhataPurchasedItem[] = [];
  let allocated = 0;

  for (let i = 0; i < baseMatches.length; i++) {
    const m = baseMatches[i];
    const isLast = i === baseMatches.length - 1;
    if (isLast) {
      const remaining = Math.max(1, totalAmount - allocated);
      const qty =
        m.unitPrice > 0 && remaining >= m.unitPrice && remaining % m.unitPrice === 0
          ? remaining / m.unitPrice
          : 1;
      const unitPrice = Math.round(remaining / qty);
      items.push({
        name: m.name,
        quantity: qty,
        unit: m.unit,
        unitPrice,
        totalPrice: remaining,
      });
    } else {
      const approxShare = Math.max(1, Math.round((m.unitPrice / baseSum) * totalAmount));
      // Snap to integer multiple of unitPrice if close, otherwise use 1 unit at approxShare or catalog price
      const catalogFits = allocated + m.unitPrice < totalAmount;
      const lineTotal = catalogFits ? m.unitPrice : approxShare;
      allocated += lineTotal;
      items.push({
        name: m.name,
        quantity: 1,
        unit: m.unit,
        unitPrice: lineTotal,
        totalPrice: lineTotal,
      });
    }
  }

  return items;
}
