// ─── User ────────────────────────────────────────────────────────────────────
export interface User {
  id: string;
  username: string;
  passwordHash: string;
  tenantId: string;
  name: string;
  active: boolean;
}

export interface AuthUser {
  tenantId: string;
  username: string;
  name: string;
}

// ─── Customer ─────────────────────────────────────────────────────────────────
export interface Customer {
  id: string;
  tenantId: string;
  name: string;
  houseNumber: string;
  phone?: string;
  milkRate: number;
  morningQty: number;
  eveningQty: number;
  openingBalance: number;
  active: boolean;
  createdAt: string; // ISO string
}

export type CustomerFormData = Omit<Customer, 'id' | 'tenantId' | 'createdAt'>;

// ─── Milk Entry ───────────────────────────────────────────────────────────────
export interface MilkEntry {
  id: string;
  tenantId: string;
  customerId: string;
  date: string; // YYYY-MM-DD
  morningLitres: number;
  eveningLitres: number;
  totalLitres: number;
  amount: number;
  createdAt: string;
}

export type MilkEntryFormData = {
  morningLitres: number;
  eveningLitres: number;
};

// ─── Payment ──────────────────────────────────────────────────────────────────
export type PaymentType = 'daily' | 'weekly' | 'monthly' | 'partial' | 'advance';

export interface Payment {
  id: string;
  tenantId: string;
  customerId: string;
  date: string; // YYYY-MM-DD
  amount: number;
  type: PaymentType;
  notes?: string;
  createdAt: string;
}

export type PaymentFormData = Omit<Payment, 'id' | 'tenantId' | 'createdAt'>;

// ─── Borrowed Milk ────────────────────────────────────────────────────────────
export interface BorrowedMilk {
  id: string;
  tenantId: string;
  ownerName: string;
  date: string; // YYYY-MM-DD
  litres: number;
  rate: number;
  totalAmount: number;
  notes?: string;
  createdAt: string;
}

export type BorrowedMilkFormData = Omit<BorrowedMilk, 'id' | 'tenantId' | 'totalAmount' | 'createdAt'>;

// ─── Settings ─────────────────────────────────────────────────────────────────
export type Language = 'ta' | 'en';

export interface AppSettings {
  tenantId: string;
  language: Language;
  defaultMilkRate: number;
  entryCustomerOrder?: string[];
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface DashboardStats {
  totalCustomers: number;
  todayMilkLitres: number;
  todayCollection: number;
  pendingAmount: number;
}
