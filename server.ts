import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Customer {
  id: number;
  customerCode: string;
  name: string;
  locality: string;
  phone: string;
  balance: number;
  createdAt: number;
  updatedAt: number;
}

interface KhataPurchasedItem {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

interface KhataTransaction {
  id: number;
  operationUuid: string;
  customerId: number;
  type: 'UDHAAR' | 'PAYMENT';
  amount: number;
  note: string;
  items?: KhataPurchasedItem[];
  source: 'VOICE' | 'CALL' | 'MANUAL';
  confirmationStatus: 'CONFIRMED';
  balanceAfter: number;
  timestamp: number;
}

interface Product {
  id: number;
  skuCode: string;
  name: string;
  hindiAliases: string;
  category: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  pricePerUnit: number;
  updatedAt: number;
}

interface Sale {
  id: number;
  operationUuid: string;
  amount: number;
  paymentMode: 'CASH' | 'UPI' | 'UDHAAR';
  customerName: string;
  itemsSummary: string;
  source: 'VOICE' | 'CALL' | 'MANUAL';
  confirmationStatus: 'CONFIRMED';
  timestamp: number;
}

interface DatabaseSchema {
  nextCustomerId: number;
  nextTxId: number;
  nextProductId: number;
  nextSaleId: number;
  customers: Customer[];
  transactions: KhataTransaction[];
  products: Product[];
  sales: Sale[];
}

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'dukaan_db.json');

function startOfDaysAgoMs(daysAgo: number): number {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function createSeedDatabase(): DatabaseSchema {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const todayNineAm = startOfDaysAgoMs(0) + 9 * 60 * 60 * 1000 + 15 * 60 * 1000;

  // Rahul Sharma (Gandhi Road) starts at ₹700 so adding ₹500 udhaar results in exact ₹1,200!
  const customers: Customer[] = [
    {
      id: 1,
      customerCode: 'CUST-101',
      name: 'Rahul Sharma',
      locality: 'Gandhi Road',
      phone: '9876543210',
      balance: 700,
      createdAt: now - 20 * dayMs,
      updatedAt: now - 2 * dayMs,
    },
    {
      id: 2,
      customerCode: 'CUST-102',
      name: 'Rahul Sharma',
      locality: 'Station Road',
      phone: '9823456781',
      balance: 350,
      createdAt: now - 18 * dayMs,
      updatedAt: now - 3 * dayMs,
    },
    {
      id: 3,
      customerCode: 'CUST-103',
      name: 'Priya Verma',
      locality: 'Shastri Nagar',
      phone: '9811223344',
      balance: 1450,
      createdAt: now - 25 * dayMs,
      updatedAt: now - 1 * dayMs,
    },
    {
      id: 4,
      customerCode: 'CUST-104',
      name: 'Suresh Gupta',
      locality: 'Main Bazaar',
      phone: '9765432109',
      balance: 920,
      createdAt: now - 15 * dayMs,
      updatedAt: now - 2 * dayMs,
    },
    {
      id: 5,
      customerCode: 'CUST-105',
      name: 'Suresh Gupta',
      locality: 'Civil Lines',
      phone: '9711002233',
      balance: 0,
      createdAt: now - 14 * dayMs,
      updatedAt: now - 1 * dayMs,
    },
    {
      id: 6,
      customerCode: 'CUST-106',
      name: 'Meena Devi',
      locality: 'Patel Chowk',
      phone: '9934567890',
      balance: 640,
      createdAt: now - 12 * dayMs,
      updatedAt: now - 1 * dayMs,
    },
    {
      id: 7,
      customerCode: 'CUST-107',
      name: 'Anil Yadav',
      locality: 'Subhash Nagar',
      phone: '9898765432',
      balance: 2100,
      createdAt: now - 30 * dayMs,
      updatedAt: now - 3 * dayMs,
    },
    {
      id: 8,
      customerCode: 'CUST-108',
      name: 'Ramesh Tiwari',
      locality: 'Nehru Colony',
      phone: '9654321098',
      balance: 480,
      createdAt: now - 10 * dayMs,
      updatedAt: now - 1 * dayMs,
    },
  ];

  const transactions: KhataTransaction[] = [
    {
      id: 1,
      operationUuid: 'seed-tx-1',
      customerId: 1,
      type: 'UDHAAR',
      amount: 900,
      note: 'Aashirvaad Atta 5kg, Mustard Oil, Toor Dal',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 900,
      timestamp: now - 5 * dayMs,
    },
    {
      id: 2,
      operationUuid: 'seed-tx-2',
      customerId: 1,
      type: 'PAYMENT',
      amount: 200,
      note: 'Cash jama',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 700,
      timestamp: now - 2 * dayMs,
    },
    {
      id: 3,
      operationUuid: 'seed-tx-3',
      customerId: 2,
      type: 'UDHAAR',
      amount: 350,
      note: 'Red Label Tea, Sugar, Parle-G',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 350,
      timestamp: now - 3 * dayMs,
    },
    {
      id: 4,
      operationUuid: 'seed-tx-4',
      customerId: 3,
      type: 'UDHAAR',
      amount: 1450,
      note: 'Monthly kirana rashan',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 1450,
      timestamp: now - 1 * dayMs,
    },
    {
      id: 5,
      operationUuid: 'seed-tx-5',
      customerId: 4,
      type: 'UDHAAR',
      amount: 920,
      note: 'Fortune Oil, Basmati Rice, Soap',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 920,
      timestamp: now - 2 * dayMs,
    },
    {
      id: 6,
      operationUuid: 'seed-tx-6',
      customerId: 5,
      type: 'UDHAAR',
      amount: 400,
      note: 'Milk, Bread, Butter',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 400,
      timestamp: now - 4 * dayMs,
    },
    {
      id: 7,
      operationUuid: 'seed-tx-7',
      customerId: 5,
      type: 'PAYMENT',
      amount: 400,
      note: 'UPI full settlement',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 0,
      timestamp: now - 1 * dayMs,
    },
    {
      id: 8,
      operationUuid: 'seed-tx-8',
      customerId: 6,
      type: 'UDHAAR',
      amount: 640,
      note: 'Toor Dal, Surf Excel, Tata Salt',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 640,
      timestamp: now - 1 * dayMs,
    },
    {
      id: 9,
      operationUuid: 'seed-tx-9',
      customerId: 7,
      type: 'UDHAAR',
      amount: 2100,
      note: 'Family rashan bulk order',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 2100,
      timestamp: now - 3 * dayMs,
    },
    {
      id: 10,
      operationUuid: 'seed-tx-10',
      customerId: 8,
      type: 'UDHAAR',
      amount: 480,
      note: 'Maggi, Biscuits, Tea',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      balanceAfter: 480,
      timestamp: now - 1 * dayMs,
    },
  ];

  // Maggi has 12 packets with minThreshold 15 -> triggers low-stock alert!
  const products: Product[] = [
    {
      id: 1,
      skuCode: 'SKU-001',
      name: 'Maggi Masala Noodles (70g)',
      hindiAliases: 'maggi,maggie,magi,noodles,मैगी',
      category: 'Snacks & Noodles',
      quantity: 12,
      unit: 'packets',
      minThreshold: 15,
      pricePerUnit: 14,
      updatedAt: now,
    },
    {
      id: 2,
      skuCode: 'SKU-002',
      name: 'Tata Salt (1 kg)',
      hindiAliases: 'tata salt,namak,salt,नमक,टाटा नमक',
      category: 'Staples',
      quantity: 28,
      unit: 'packets',
      minThreshold: 10,
      pricePerUnit: 28,
      updatedAt: now,
    },
    {
      id: 3,
      skuCode: 'SKU-003',
      name: 'Aashirvaad Atta (5 kg)',
      hindiAliases: 'aashirvaad,atta,aata,flour,आटा,आशीर्वाद',
      category: 'Staples',
      quantity: 6,
      unit: 'bags',
      minThreshold: 8,
      pricePerUnit: 245,
      updatedAt: now,
    },
    {
      id: 4,
      skuCode: 'SKU-004',
      name: 'Fortune Mustard Oil (1L)',
      hindiAliases: 'fortune,mustard oil,sarso tel,tel,oil,तेल,सरसों तेल',
      category: 'Cooking Oil',
      quantity: 18,
      unit: 'bottles',
      minThreshold: 8,
      pricePerUnit: 165,
      updatedAt: now,
    },
    {
      id: 5,
      skuCode: 'SKU-005',
      name: 'Parle-G Gold Biscuits',
      hindiAliases: 'parle,parle-g,parleg,biscuit,बिस्कुट,पारले जी',
      category: 'Biscuits & Tea',
      quantity: 42,
      unit: 'packets',
      minThreshold: 15,
      pricePerUnit: 10,
      updatedAt: now,
    },
    {
      id: 6,
      skuCode: 'SKU-006',
      name: 'Amul Taaza Milk (500ml)',
      hindiAliases: 'amul,milk,doodh,dudh,दूध,अमूल',
      category: 'Dairy',
      quantity: 5,
      unit: 'packets',
      minThreshold: 10,
      pricePerUnit: 27,
      updatedAt: now,
    },
    {
      id: 7,
      skuCode: 'SKU-007',
      name: 'Brooke Bond Red Label Tea (250g)',
      hindiAliases: 'red label,chai,chai patti,tea,चाय,चाय पत्ती',
      category: 'Biscuits & Tea',
      quantity: 14,
      unit: 'packets',
      minThreshold: 6,
      pricePerUnit: 140,
      updatedAt: now,
    },
    {
      id: 8,
      skuCode: 'SKU-008',
      name: 'Surf Excel Quick Wash (500g)',
      hindiAliases: 'surf,surf excel,detergent,washing powder,सर्फ',
      category: 'Household',
      quantity: 9,
      unit: 'packets',
      minThreshold: 6,
      pricePerUnit: 72,
      updatedAt: now,
    },
    {
      id: 9,
      skuCode: 'SKU-009',
      name: 'Toor Dal / Arhar (1 kg)',
      hindiAliases: 'toor dal,arhar,dal,दाल,अरहर दाल',
      category: 'Staples',
      quantity: 16,
      unit: 'kg',
      minThreshold: 10,
      pricePerUnit: 155,
      updatedAt: now,
    },
    {
      id: 10,
      skuCode: 'SKU-010',
      name: 'Colgate Strong Teeth (100g)',
      hindiAliases: 'colgate,toothpaste,manjan,paste,कोलगेट',
      category: 'Personal Care',
      quantity: 4,
      unit: 'tubes',
      minThreshold: 8,
      pricePerUnit: 65,
      updatedAt: now,
    },
  ];

  // Today's sales sum to EXACT ₹8,500 (₹5,200 Cash + ₹3,300 UPI)
  const sales: Sale[] = [
    {
      id: 1,
      operationUuid: 'seed-sale-1',
      amount: 1450,
      paymentMode: 'CASH',
      customerName: 'Walk-in Customer',
      itemsSummary: 'Aashirvaad Atta 5kg, Toor Dal 2kg, Tata Salt',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: todayNineAm,
    },
    {
      id: 2,
      operationUuid: 'seed-sale-2',
      amount: 1850,
      paymentMode: 'UPI',
      customerName: 'Sunita Joshi',
      itemsSummary: 'Fortune Oil 2L, Red Label Tea, Surf Excel',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: todayNineAm + 45 * 60_000,
    },
    {
      id: 3,
      operationUuid: 'seed-sale-3',
      amount: 980,
      paymentMode: 'CASH',
      customerName: 'Walk-in Customer',
      itemsSummary: 'Amul Milk x4, Parle-G x6, Maggi x8',
      source: 'VOICE',
      confirmationStatus: 'CONFIRMED',
      timestamp: todayNineAm + 95 * 60_000,
    },
    {
      id: 4,
      operationUuid: 'seed-sale-4',
      amount: 1450,
      paymentMode: 'UPI',
      customerName: 'Vikram Mehta',
      itemsSummary: 'Monthly Groceries, Colgate, Detergent',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: todayNineAm + 160 * 60_000,
    },
    {
      id: 5,
      operationUuid: 'seed-sale-5',
      amount: 2770,
      paymentMode: 'CASH',
      customerName: 'Counter Batch Bills',
      itemsSummary: 'Daily counter groceries (10 bills)',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: todayNineAm + 210 * 60_000,
    },
  ];

  // Past 6 days realistic kirana sales
  let saleId = 6;
  const pastTotals = [9600, 8100, 10400, 6800, 9150, 7200];
  pastTotals.forEach((total, idx) => {
    const daysAgo = idx + 1;
    const baseTs = startOfDaysAgoMs(daysAgo) + 12 * 60 * 60 * 1000;
    const cashPart = Math.round(total * 0.6);
    const upiPart = total - cashPart;
    sales.push({
      id: saleId++,
      operationUuid: `seed-sale-past-${daysAgo}-cash`,
      amount: cashPart,
      paymentMode: 'CASH',
      customerName: 'Counter Cash Summary',
      itemsSummary: 'Daily cash counter sales',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: baseTs,
    });
    sales.push({
      id: saleId++,
      operationUuid: `seed-sale-past-${daysAgo}-upi`,
      amount: upiPart,
      paymentMode: 'UPI',
      customerName: 'Counter UPI Summary',
      itemsSummary: 'Daily UPI QR collections',
      source: 'MANUAL',
      confirmationStatus: 'CONFIRMED',
      timestamp: baseTs + 60_000,
    });
  });

  return {
    nextCustomerId: 9,
    nextTxId: 11,
    nextProductId: 11,
    nextSaleId: saleId,
    customers,
    transactions,
    products,
    sales,
  };
}

function loadDatabase(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const seeded = createSeedDatabase();
    saveDatabase(seeded);
    return seeded;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (!Array.isArray(parsed.customers) || !Array.isArray(parsed.products)) {
      const seeded = createSeedDatabase();
      saveDatabase(seeded);
      return seeded;
    }
    return parsed;
  } catch {
    const seeded = createSeedDatabase();
    saveDatabase(seeded);
    return seeded;
  }
}

function saveDatabase(db: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, DB_PATH);
}

let db = loadDatabase();

function buildDashboardSnapshot(state: DatabaseSchema) {
  const startToday = startOfDaysAgoMs(0);
  const endToday = startToday + 24 * 60 * 60 * 1000 - 1;
  const todaySales = state.sales.filter((s) => s.timestamp >= startToday && s.timestamp <= endToday);
  const todaySummary = {
    totalAmount: todaySales.reduce((acc, s) => acc + s.amount, 0),
    cashAmount: todaySales.filter((s) => s.paymentMode === 'CASH').reduce((acc, s) => acc + s.amount, 0),
    upiAmount: todaySales.filter((s) => s.paymentMode === 'UPI').reduce((acc, s) => acc + s.amount, 0),
    udhaarAmount: todaySales.filter((s) => s.paymentMode === 'UDHAAR').reduce((acc, s) => acc + s.amount, 0),
    billCount: todaySales.length,
  };

  const todayPayments = state.transactions
    .filter((t) => t.type === 'PAYMENT' && t.timestamp >= startToday)
    .reduce((acc, t) => acc + t.amount, 0);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const sevenDayChart = [];
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    const start = startOfDaysAgoMs(daysAgo);
    const end = start + 24 * 60 * 60 * 1000 - 1;
    const totalAmount = state.sales
      .filter((s) => s.timestamp >= start && s.timestamp <= end)
      .reduce((acc, s) => acc + s.amount, 0);
    const dt = new Date(start);
    sevenDayChart.push({
      dayLabel: daysAgo === 0 ? 'Today' : dayNames[dt.getDay()],
      dateLabel: `${dt.getDate()} ${monthNames[dt.getMonth()]}`,
      totalAmount,
      isToday: daysAgo === 0,
    });
  }

  const lowStockProducts = state.products
    .filter((p) => p.quantity <= p.minThreshold)
    .sort((a, b) => a.quantity - b.quantity);

  const insights: string[] = [];
  const pastSix = sevenDayChart.filter((d) => !d.isToday);
  const avgPast = pastSix.reduce((acc, d) => acc + d.totalAmount, 0) / Math.max(pastSix.length, 1);
  if (avgPast > 0) {
    const diffPct = Math.round(((todaySummary.totalAmount - avgPast) / avgPast) * 100);
    if (diffPct >= 0) {
      insights.push(
        `Aaj ki sale pichle 6 din ke average (₹${Math.round(avgPast).toLocaleString('en-IN')}) se ${diffPct}% zyada hai.`
      );
    } else {
      insights.push(
        `Aaj ki sale 6-din ke average (₹${Math.round(avgPast).toLocaleString('en-IN')}) se ${Math.abs(diffPct)}% kam hai — shaam ke rush mein badh sakti hai.`
      );
    }
  }
  if (todaySummary.totalAmount > 0) {
    const upiPct = Math.round((todaySummary.upiAmount / todaySummary.totalAmount) * 100);
    insights.push(`Aaj ${100 - upiPct}% Cash aur ${upiPct}% UPI/QR se payment aaya hai.`);
  }
  const sortedByDebt = [...state.customers].sort((a, b) => b.balance - a.balance);
  if (sortedByDebt[0] && sortedByDebt[0].balance > 0) {
    const top = sortedByDebt[0];
    insights.push(
      `Sabse zyada udhaar ${top.name} (${top.locality}) par hai: ₹${top.balance.toLocaleString('en-IN')}. WhatsApp reminder bhej sakte hain.`
    );
  }
  if (lowStockProducts.length > 0) {
    const names = lowStockProducts
      .slice(0, 3)
      .map((p) => p.name.split(' (')[0])
      .join(', ');
    insights.push(`${lowStockProducts.length} items kam stock mein hain (${names}) — distributor ko order dein.`);
  }

  return {
    customers: [...state.customers].sort((a, b) => b.balance - a.balance || a.name.localeCompare(b.name)),
    transactions: [...state.transactions].sort((a, b) => b.timestamp - a.timestamp),
    products: [...state.products].sort((a, b) => {
      const aLow = a.quantity <= a.minThreshold ? 0 : 1;
      const bLow = b.quantity <= b.minThreshold ? 0 : 1;
      return aLow - bLow || a.name.localeCompare(b.name);
    }),
    sales: [...state.sales].sort((a, b) => b.timestamp - a.timestamp),
    todaySummary,
    todayPayments,
    totalUdhaar: state.customers.reduce((acc, c) => acc + (c.balance > 0 ? c.balance : 0), 0),
    lowStockCount: lowStockProducts.length,
    sevenDayChart,
    insights,
  };
}

function executeKhataTransaction(params: {
  customerId: number;
  type: 'UDHAAR' | 'PAYMENT';
  amount: number;
  note?: string;
  items?: KhataPurchasedItem[];
  timestamp?: number;
  source?: 'VOICE' | 'CALL' | 'MANUAL';
  operationUuid?: string;
}) {
  const { customerId, type, amount, note, items, source = 'VOICE' } = params;
  const opUuid = params.operationUuid || crypto.randomUUID();

  if (!Number.isFinite(amount) || amount <= 0 || amount > 500000) {
    return { ok: false as const, status: 400, error: 'Amount ₹1 se ₹5,00,000 ke beech hona chahiye.' };
  }

  const customer = db.customers.find((c) => c.id === customerId);
  if (!customer) {
    return { ok: false as const, status: 404, error: 'Customer database mein nahi mila.' };
  }

  const existingTx = db.transactions.find((t) => t.operationUuid === opUuid);
  if (existingTx) {
    return {
      ok: true as const,
      duplicateSkipped: true,
      customer,
      newBalance: customer.balance,
      message: 'Yeh transaction pehle hi save ho chuka hai (duplicate suraksha).',
    };
  }

  const updatedBalance =
    type === 'UDHAAR' ? customer.balance + amount : Math.max(0, customer.balance - amount);
  const now = Date.now();
  const txTimestamp =
    typeof params.timestamp === 'number' && Number.isFinite(params.timestamp) && params.timestamp > 0
      ? params.timestamp
      : now;
  customer.balance = updatedBalance;
  customer.updatedAt = now;

  const cleanItems = Array.isArray(items)
    ? items
        .filter((it) => it && typeof it.name === 'string' && it.name.trim().length > 0)
        .map((it) => {
          const qty = Math.max(1, Number(it.quantity) || 1);
          const unitPrice = Math.max(0, Number(it.unitPrice) || 0);
          const totalPrice =
            typeof it.totalPrice === 'number' && it.totalPrice > 0
              ? it.totalPrice
              : Math.round(qty * unitPrice);
          return {
            name: it.name.trim(),
            quantity: qty,
            unit: String(it.unit || 'pcs').trim(),
            unitPrice,
            totalPrice,
          };
        })
    : undefined;

  db.transactions.push({
    id: db.nextTxId++,
    operationUuid: opUuid,
    customerId: customer.id,
    type,
    amount,
    note: note?.trim() || (type === 'UDHAAR' ? 'Kirana udhaar' : 'Payment received'),
    ...(cleanItems && cleanItems.length > 0 ? { items: cleanItems } : {}),
    source,
    confirmationStatus: 'CONFIRMED',
    balanceAfter: updatedBalance,
    timestamp: txTimestamp,
  });

  saveDatabase(db);

  const formattedAmt = Math.round(amount).toLocaleString('en-IN');
  const formattedBal = Math.round(updatedBalance).toLocaleString('en-IN');
  const message =
    type === 'UDHAAR'
      ? `Ho gaya! ₹${formattedAmt} ka udhaar successfully add kar diya. Ab total baaki ₹${formattedBal} hai.`
      : `Ho gaya! ₹${formattedAmt} ka payment jama kar diya. Ab total baaki ₹${formattedBal} hai.`;

  return { ok: true as const, duplicateSkipped: false, customer, newBalance: updatedBalance, message };
}

function executeSaleRecord(params: {
  amount: number;
  paymentMode: 'CASH' | 'UPI' | 'UDHAAR';
  customerName?: string;
  itemsSummary?: string;
  source?: 'VOICE' | 'CALL' | 'MANUAL';
  operationUuid?: string;
}) {
  const { amount, paymentMode, customerName, itemsSummary, source = 'MANUAL' } = params;
  const opUuid = params.operationUuid || crypto.randomUUID();
  if (!Number.isFinite(amount) || amount <= 0 || amount > 500000) {
    return { ok: false as const, status: 400, error: 'Sale amount ₹1 se ₹5,00,000 ke beech hona chahiye.' };
  }
  const existing = db.sales.find((s) => s.operationUuid === opUuid);
  if (existing) {
    return { ok: true as const, duplicateSkipped: true, message: 'Yeh sale pehle hi record ho chuki hai.' };
  }
  db.sales.push({
    id: db.nextSaleId++,
    operationUuid: opUuid,
    amount,
    paymentMode,
    customerName: customerName?.trim() || 'Walk-in Customer',
    itemsSummary: itemsSummary?.trim() || 'Counter kirana items',
    source,
    confirmationStatus: 'CONFIRMED',
    timestamp: Date.now(),
  });
  saveDatabase(db);
  const snap = buildDashboardSnapshot(db);
  return {
    ok: true as const,
    duplicateSkipped: false,
    message: `Ho gaya! ₹${Math.round(amount).toLocaleString('en-IN')} (${paymentMode}) ki sale save ho gayi. Aaj ki total sale ab ₹${Math.round(snap.todaySummary.totalAmount).toLocaleString('en-IN')} hai.`,
  };
}

function executeStockUpdate(params: {
  productId: number;
  newQuantity: number;
  newMinThreshold?: number;
}) {
  const product = db.products.find((p) => p.id === params.productId);
  if (!product) {
    return { ok: false as const, status: 404, error: 'Product inventory mein nahi mila.' };
  }
  if (!Number.isFinite(params.newQuantity) || params.newQuantity < 0) {
    return { ok: false as const, status: 400, error: 'Stock quantity 0 se kam nahi ho sakti.' };
  }
  product.quantity = Math.round(params.newQuantity);
  if (typeof params.newMinThreshold === 'number' && params.newMinThreshold >= 0) {
    product.minThreshold = Math.round(params.newMinThreshold);
  }
  product.updatedAt = Date.now();
  saveDatabase(db);

  const isLow = product.quantity <= product.minThreshold;
  const lowNote = isLow
    ? ` Kam Stock Alert: Minimum ${product.minThreshold} ${product.unit} rakhna zaroori hai.`
    : '';
  return {
    ok: true as const,
    product,
    message: `Ho gaya! ${product.name} ka stock update karke ${product.quantity} ${product.unit} kar diya.${lowNote}`,
  };
}

const geminiKey = process.env.GEMINI_API_KEY;
const geminiClient =
  geminiKey && geminiKey !== 'MY_GEMINI_API_KEY'
    ? new GoogleGenAI({
        apiKey: geminiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, geminiReady: Boolean(geminiClient) });
  });

  app.get('/api/state', (_req: Request, res: Response) => {
    res.json(buildDashboardSnapshot(db));
  });

  app.post('/api/customers', (req: Request, res: Response) => {
    const name = String(req.body?.name ?? '').trim();
    const locality = String(req.body?.locality ?? '').trim();
    const phone = String(req.body?.phone ?? '').replace(/\D/g, '');
    const initialBalance = Number(req.body?.initialBalance ?? 0);

    if (name.length < 2) {
      res.status(400).json({ error: 'Customer ka sahi naam daalein.' });
      return;
    }
    if (locality.length < 2) {
      res.status(400).json({ error: 'Duplicate se bachne ke liye mohalla/locality zaroori hai.' });
      return;
    }
    if (phone.length !== 10) {
      res.status(400).json({ error: '10 digit ka valid mobile number daalein.' });
      return;
    }
    if (!Number.isFinite(initialBalance) || initialBalance < 0) {
      res.status(400).json({ error: 'Opening balance negative nahi ho sakta.' });
      return;
    }

    const byPhone = db.customers.find((c) => c.phone === phone);
    if (byPhone) {
      res.status(409).json({
        error: `Yeh phone number pehle se ${byPhone.name} (${byPhone.locality}) ke naam par registered hai.`,
      });
      return;
    }

    const byNameLocality = db.customers.find(
      (c) =>
        c.name.toLowerCase() === name.toLowerCase() &&
        c.locality.toLowerCase() === locality.toLowerCase()
    );
    if (byNameLocality) {
      res.status(409).json({
        error: `${name} (${locality}) pehle se khata mein maujood hain (${byNameLocality.phone}).`,
      });
      return;
    }

    const now = Date.now();
    const id = db.nextCustomerId++;
    const customer: Customer = {
      id,
      customerCode: `CUST-${100 + id}`,
      name,
      locality,
      phone,
      balance: initialBalance,
      createdAt: now,
      updatedAt: now,
    };
    db.customers.push(customer);
    if (initialBalance > 0) {
      db.transactions.push({
        id: db.nextTxId++,
        operationUuid: `opening-${crypto.randomUUID()}`,
        customerId: id,
        type: 'UDHAAR',
        amount: initialBalance,
        note: 'Opening balance',
        source: 'MANUAL',
        confirmationStatus: 'CONFIRMED',
        balanceAfter: initialBalance,
        timestamp: now,
      });
    }
    saveDatabase(db);
    res.status(201).json({ customer, snapshot: buildDashboardSnapshot(db) });
  });

  app.patch('/api/customers/:id', (req: Request, res: Response) => {
    const customerId = Number(req.params.id);
    const customer = db.customers.find((c) => c.id === customerId);
    if (!customer) {
      res.status(404).json({ error: 'Customer database mein nahi mila.' });
      return;
    }

    const name = String(req.body?.name ?? '').trim();
    const locality = String(req.body?.locality ?? '').trim();
    const phone = String(req.body?.phone ?? '').replace(/\D/g, '');

    if (name.length < 2) {
      res.status(400).json({ error: 'Customer ka sahi naam daalein (kam se kam 2 akshar).' });
      return;
    }
    if (locality.length < 2) {
      res.status(400).json({ error: 'Address / Mohalla (Locality) sahi se daalein.' });
      return;
    }
    if (phone.length !== 10) {
      res.status(400).json({ error: '10 digit ka valid mobile number daalein.' });
      return;
    }

    const byPhone = db.customers.find((c) => c.id !== customerId && c.phone === phone);
    if (byPhone) {
      res.status(409).json({
        error: `Yeh phone number pehle se ${byPhone.name} (${byPhone.locality}) ke naam par registered hai.`,
      });
      return;
    }

    const byNameLocality = db.customers.find(
      (c) =>
        c.id !== customerId &&
        c.name.toLowerCase() === name.toLowerCase() &&
        c.locality.toLowerCase() === locality.toLowerCase()
    );
    if (byNameLocality) {
      res.status(409).json({
        error: `${name} (${locality}) pehle se khata mein maujood hain (${byNameLocality.phone}).`,
      });
      return;
    }

    customer.name = name;
    customer.locality = locality;
    customer.phone = phone;
    customer.updatedAt = Date.now();

    saveDatabase(db);
    res.json({ customer, snapshot: buildDashboardSnapshot(db) });
  });

  app.delete('/api/customers/:id', (req: Request, res: Response) => {
    const customerId = Number(req.params.id);
    const index = db.customers.findIndex((c) => c.id === customerId);
    if (index === -1) {
      res.status(404).json({ error: 'Customer database mein nahi mila.' });
      return;
    }

    const [deletedCustomer] = db.customers.splice(index, 1);
    db.transactions = db.transactions.filter((t) => t.customerId !== customerId);

    saveDatabase(db);
    res.json({
      deletedCustomer,
      snapshot: buildDashboardSnapshot(db),
    });
  });

  app.post('/api/khata/transaction', (req: Request, res: Response) => {
    const result = executeKhataTransaction({
      customerId: Number(req.body?.customerId),
      type: req.body?.type === 'PAYMENT' ? 'PAYMENT' : 'UDHAAR',
      amount: Number(req.body?.amount),
      note: req.body?.note,
      items: Array.isArray(req.body?.items) ? req.body.items : undefined,
      timestamp: req.body?.timestamp ? Number(req.body.timestamp) : undefined,
      source: req.body?.source || 'VOICE',
      operationUuid: req.body?.operationUuid,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({
      ...result,
      snapshot: buildDashboardSnapshot(db),
    });
  });

  app.post('/api/products', (req: Request, res: Response) => {
    const name = String(req.body?.name ?? '').trim();
    const hindiAliases = String(req.body?.hindiAliases ?? '').trim();
    const category = String(req.body?.category ?? 'General Kirana').trim();
    const quantity = Number(req.body?.quantity ?? 0);
    const unit = String(req.body?.unit ?? 'packets').trim();
    const minThreshold = Number(req.body?.minThreshold ?? 5);
    const pricePerUnit = Number(req.body?.pricePerUnit ?? 0);

    if (name.length < 2) {
      res.status(400).json({ error: 'Product ka sahi naam daalein.' });
      return;
    }
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isFinite(pricePerUnit) || pricePerUnit <= 0) {
      res.status(400).json({ error: 'Stock quantity aur price valid hone chahiye.' });
      return;
    }

    const id = db.nextProductId++;
    const product: Product = {
      id,
      skuCode: `SKU-${String(id).padStart(3, '0')}`,
      name,
      hindiAliases: hindiAliases || name.toLowerCase(),
      category: category || 'General Kirana',
      quantity: Math.round(quantity),
      unit: unit || 'packets',
      minThreshold: Math.max(0, Math.round(minThreshold)),
      pricePerUnit,
      updatedAt: Date.now(),
    };
    db.products.push(product);
    saveDatabase(db);
    res.status(201).json({ product, snapshot: buildDashboardSnapshot(db) });
  });

  app.patch('/api/products/:id', (req: Request, res: Response) => {
    const productId = Number(req.params.id);
    const result = executeStockUpdate({
      productId,
      newQuantity: Number(req.body?.quantity),
      newMinThreshold:
        req.body?.minThreshold !== undefined ? Number(req.body.minThreshold) : undefined,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ...result, snapshot: buildDashboardSnapshot(db) });
  });

  app.post('/api/sales', (req: Request, res: Response) => {
    const mode =
      req.body?.paymentMode === 'UPI' || req.body?.paymentMode === 'UDHAAR'
        ? req.body.paymentMode
        : 'CASH';
    const result = executeSaleRecord({
      amount: Number(req.body?.amount),
      paymentMode: mode,
      customerName: req.body?.customerName,
      itemsSummary: req.body?.itemsSummary,
      source: req.body?.source || 'MANUAL',
      operationUuid: req.body?.operationUuid,
    });
    if (!result.ok) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ ...result, snapshot: buildDashboardSnapshot(db) });
  });

  // Safe Idempotent Batch Sync for Offline Queue
  app.post('/api/sync', (req: Request, res: Response) => {
    const operations = Array.isArray(req.body?.operations) ? req.body.operations : [];
    let syncedCount = 0;
    let duplicateCount = 0;

    for (const op of operations) {
      if (op.operationType === 'ADD_UDHAAR' || op.operationType === 'RECORD_PAYMENT') {
        const r = executeKhataTransaction({
          customerId: Number(op.payload?.customerId),
          type: op.operationType === 'RECORD_PAYMENT' ? 'PAYMENT' : 'UDHAAR',
          amount: Number(op.payload?.amount),
          note: op.payload?.note,
          items: Array.isArray(op.payload?.items) ? op.payload.items : undefined,
          timestamp: op.payload?.timestamp ? Number(op.payload.timestamp) : undefined,
          source: op.payload?.source || 'VOICE',
          operationUuid: op.operationUuid,
        });
        if (r.ok) {
          if (r.duplicateSkipped) duplicateCount++;
          else syncedCount++;
        }
      } else if (op.operationType === 'ADD_SALE') {
        const r = executeSaleRecord({
          amount: Number(op.payload?.amount),
          paymentMode: op.payload?.paymentMode || 'CASH',
          customerName: op.payload?.customerName,
          itemsSummary: op.payload?.itemsSummary,
          source: op.payload?.source || 'VOICE',
          operationUuid: op.operationUuid,
        });
        if (r.ok) {
          if (r.duplicateSkipped) duplicateCount++;
          else syncedCount++;
        }
      } else if (op.operationType === 'UPDATE_STOCK') {
        const r = executeStockUpdate({
          productId: Number(op.payload?.productId),
          newQuantity: Number(op.payload?.newQuantity),
          newMinThreshold: op.payload?.newMinThreshold,
        });
        if (r.ok) syncedCount++;
      }
    }

    res.json({
      syncedCount,
      duplicateCount,
      snapshot: buildDashboardSnapshot(db),
    });
  });

  // Server-side Gemini NLU endpoint using @google/genai gemini-4-hydrogen
  app.post('/api/voice/parse', async (req: Request, res: Response) => {
    const utterance = String(req.body?.utterance ?? '').trim();
    const pendingStateHint = String(req.body?.pendingStateHint ?? 'IDLE');
    if (!utterance) {
      res.status(400).json({ error: 'Empty utterance' });
      return;
    }

    if (!geminiClient) {
      res.json({ usedGemini: false, parsed: null });
      return;
    }

    try {
      const customerList = db.customers.map((c) => `${c.name} (${c.locality})`).join(', ');
      const productList = db.products.map((p) => p.name).join(', ');

      const response = await geminiClient.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: utterance,
        config: {
          systemInstruction:
            `You are the NLU intent parser for DukaanMitra, a voice-first AI business partner for Indian kirana stores. ` +
            `Understand Hindi (Devanagari & Romanized), English, Hinglish, and regional Indian accents/phrasings (UP, Bihar, Maharashtra, Punjab, South India). ` +
            `Known customers: ${customerList}. Known products: ${productList}. Current dialog state: ${pendingStateHint}. ` +
            `Convert spoken Hindi numbers (paanch sau -> 500, dedh sau -> 150, dhai sau -> 250, ek hazaar -> 1000). ` +
            `If the user wants to add/register a new customer name in the khata (e.g. "Naya customer Deepak Kushwaha Gandhi Nagar add kar do" or "Vikas Verma ka naam jodo"), set intent="ADD_CUSTOMER", customerName="Deepak Kushwaha", localityHint="Gandhi Nagar". ` +
            `If dialog state is AWAITING_CONFIRMATION and user corrects an amount (e.g. "nahi 5000 nahi 500 hai"), set intent="CORRECT_AMOUNT" and amount=500.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              intent: {
                type: Type.STRING,
                description:
                  'One of: ADD_CUSTOMER, ADD_UDHAAR, RECORD_PAYMENT, CHECK_SALES, CHECK_STOCK, UPDATE_STOCK, CHECK_BALANCE, ADD_SALE, DISAMBIGUATE, CONFIRM, CANCEL, CORRECT_AMOUNT, END_CONVERSATION, UNKNOWN',
              },
              customerName: { type: Type.STRING, nullable: true },
              localityHint: { type: Type.STRING, nullable: true },
              phoneHint: { type: Type.STRING, nullable: true },
              amount: { type: Type.NUMBER, nullable: true },
              productName: { type: Type.STRING, nullable: true },
              quantity: { type: Type.INTEGER, nullable: true },
              stockDeltaMode: { type: Type.STRING, nullable: true },
              paymentMode: { type: Type.STRING, nullable: true },
              confidence: { type: Type.NUMBER },
            },
            required: ['intent'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      const parsed = rawText ? JSON.parse(rawText) : null;
      res.json({ usedGemini: true, parsed });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gemini request failed';
      res.json({ usedGemini: false, error: msg, parsed: null });
    }
  });

  // Vite dev middleware or static dist serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`DukaanMitra server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
