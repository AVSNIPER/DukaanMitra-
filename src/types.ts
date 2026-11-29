export type AppLanguage =
  | 'HINGLISH'
  | 'HINDI'
  | 'ENGLISH'
  | 'MARATHI'
  | 'PUNJABI'
  | 'BHOJPURI'
  | 'TAMIL'
  | 'TELUGU';


export type NavTab = 'home' | 'khata' | 'stock' | 'sales';

export type WorkflowStage =
  | 'IDLE'
  | 'UNDERSTAND'
  | 'VALIDATE'
  | 'CONFIRM'
  | 'SAVE'
  | 'VERIFY'
  | 'RESPOND';

export interface Customer {
  id: number;
  customerCode: string;
  name: string;
  locality: string;
  phone: string;
  balance: number;
  createdAt: number;
  updatedAt: number;
}

export interface KhataPurchasedItem {
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
}

export interface KhataTransaction {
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

export interface Product {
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

export interface Sale {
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

export interface DailySalesSummary {
  totalAmount: number;
  cashAmount: number;
  upiAmount: number;
  udhaarAmount: number;
  billCount: number;
}

export interface DayChartPoint {
  dayLabel: string;
  dateLabel: string;
  totalAmount: number;
  isToday: boolean;
}

export interface AppSnapshot {
  customers: Customer[];
  transactions: KhataTransaction[];
  products: Product[];
  sales: Sale[];
  todaySummary: DailySalesSummary;
  todayPayments: number;
  totalUdhaar: number;
  lowStockCount: number;
  sevenDayChart: DayChartPoint[];
  insights: string[];
}

export interface QueuedOfflineOperation {
  operationUuid: string;
  operationType: 'ADD_UDHAAR' | 'RECORD_PAYMENT' | 'ADD_SALE' | 'UPDATE_STOCK';
  summary: string;
  createdAt: number;
  payload: Record<string, unknown>;
}

export interface ParsedIntent {
  intent:
    | 'ADD_CUSTOMER'
    | 'ADD_UDHAAR'
    | 'RECORD_PAYMENT'
    | 'CHECK_SALES'
    | 'CHECK_STOCK'
    | 'UPDATE_STOCK'
    | 'CHECK_BALANCE'
    | 'ADD_SALE'
    | 'DISAMBIGUATE'
    | 'CONFIRM'
    | 'CANCEL'
    | 'CORRECT_AMOUNT'
    | 'END_CONVERSATION'
    | 'UNKNOWN';
  customerName?: string | null;
  localityHint?: string | null;
  phoneHint?: string | null;
  amount?: number | null;
  productName?: string | null;
  quantity?: number | null;
  stockDeltaMode?: 'ADD' | 'SET' | null;
  paymentMode?: 'CASH' | 'UPI' | null;
  confidence?: number;
}

export interface DisambiguationRequest {
  intentType: 'ADD_UDHAAR' | 'RECORD_PAYMENT' | 'CHECK_BALANCE';
  amount?: number;
  note: string;
  candidates: Customer[];
}

export type PendingConfirmation =
  | {
      kind: 'KHATA';
      operationUuid: string;
      customer: Customer;
      txType: 'UDHAAR' | 'PAYMENT';
      amount: number;
      note: string;
      readbackPrompt: string;
    }
  | {
      kind: 'NEW_CUSTOMER';
      operationUuid: string;
      name: string;
      locality: string;
      phone: string;
      initialBalance: number;
      readbackPrompt: string;
    }
  | {
      kind: 'SALE';
      operationUuid: string;
      amount: number;
      paymentMode: 'CASH' | 'UPI';
      itemsSummary: string;
      readbackPrompt: string;
    }
  | {
      kind: 'STOCK';
      operationUuid: string;
      product: Product;
      newQuantity: number;
      readbackPrompt: string;
    };

export interface ChatRichCard {
  salesSummary?: DailySalesSummary;
  productStock?: Product;
  customerBalance?: Customer;
}

export interface VoiceMessage {
  id: string;
  isUser: boolean;
  text: string;
  timestamp: number;
  richCard?: ChatRichCard;
  isWarning?: boolean;
}
