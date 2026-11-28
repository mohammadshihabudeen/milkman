import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  Timestamp,
  setDoc,
} from 'firebase/firestore';
import { db } from './firebase';
import type {
  User,
  Customer,
  CustomerFormData,
  MilkEntry,
  MilkEntryFormData,
  Payment,
  PaymentFormData,
  BorrowedMilk,
  BorrowedMilkFormData,
  AppSettings,
} from './types';

const toISO = (ts: unknown): string => {
  if (ts instanceof Timestamp) return ts.toDate().toISOString();
  if (typeof ts === 'string') return ts;
  return new Date().toISOString();
};

const cleanPayload = <T extends object>(obj: T): T => {
  const cleaned = { ...obj };
  for (const key in cleaned) {
    if (cleaned[key] === undefined) {
      delete cleaned[key];
    }
  }
  return cleaned;
};

// ─── Users ────────────────────────────────────────────────────────────────────
export async function getUserByUsername(username: string): Promise<User | null> {
  const q = query(collection(db, 'users'), where('username', '==', username));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return { id: d.id, ...(d.data() as Omit<User, 'id'>) };
}

// ─── Customers ────────────────────────────────────────────────────────────────
export async function getCustomers(tenantId: string): Promise<Customer[]> {
  const q = query(
    collection(db, 'customers'),
    where('tenantId', '==', tenantId),
    orderBy('houseNumber')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      id: d.id,
      tenantId: data.tenantId,
      name: data.name,
      houseNumber: data.houseNumber,
      phone: data.phone,
      milkRate: data.milkRate,
      morningQty: data.morningQty,
      eveningQty: data.eveningQty,
      openingBalance: data.openingBalance,
      active: data.active,
      createdAt: toISO(data.createdAt),
    } as Customer;
  });
}

export async function getCustomerById(id: string): Promise<Customer | null> {
  const snap = await getDoc(doc(db, 'customers', id));
  if (!snap.exists()) return null;
  const data = snap.data();
  return { id: snap.id, ...data, createdAt: toISO(data.createdAt) } as Customer;
}

export async function addCustomer(tenantId: string, data: CustomerFormData): Promise<string> {
  const ref = await addDoc(collection(db, 'customers'), cleanPayload({
    ...data,
    tenantId,
    createdAt: Timestamp.now(),
  }));
  return ref.id;
}

export async function updateCustomer(id: string, data: Partial<CustomerFormData>): Promise<void> {
  await updateDoc(doc(db, 'customers', id), cleanPayload(data));
}

export async function deleteCustomer(id: string): Promise<void> {
  await deleteDoc(doc(db, 'customers', id));
}

// ─── Milk Entries ─────────────────────────────────────────────────────────────
export async function getMilkEntriesForDate(
  tenantId: string,
  date: string
): Promise<MilkEntry[]> {
  const q = query(
    collection(db, 'milkEntries'),
    where('tenantId', '==', tenantId),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as MilkEntry;
  });
}

export async function getMilkEntriesForCustomer(
  tenantId: string,
  customerId: string,
  limit = 30
): Promise<MilkEntry[]> {
  const q = query(
    collection(db, 'milkEntries'),
    where('tenantId', '==', tenantId),
    where('customerId', '==', customerId),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.slice(0, limit).map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as MilkEntry;
  });
}

export async function getMilkEntriesForMonth(
  tenantId: string,
  yearMonth: string // 'YYYY-MM'
): Promise<MilkEntry[]> {
  const q = query(
    collection(db, 'milkEntries'),
    where('tenantId', '==', tenantId),
    where('date', '>=', `${yearMonth}-01`),
    where('date', '<=', `${yearMonth}-31`)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as MilkEntry;
  });
}

export async function saveMilkEntry(
  tenantId: string,
  customerId: string,
  date: string,
  formData: MilkEntryFormData,
  milkRate: number,
  existingId?: string
): Promise<void> {
  const totalLitres = formData.morningLitres + formData.eveningLitres;
  const amount = totalLitres * milkRate;
  const payload = cleanPayload({
    tenantId,
    customerId,
    date,
    morningLitres: formData.morningLitres,
    eveningLitres: formData.eveningLitres,
    totalLitres,
    amount,
    createdAt: Timestamp.now(),
  });
  if (existingId) {
    await updateDoc(doc(db, 'milkEntries', existingId), payload);
  } else {
    await addDoc(collection(db, 'milkEntries'), payload);
  }
}

// ─── Payments ─────────────────────────────────────────────────────────────────
export async function getPaymentsForCustomer(
  tenantId: string,
  customerId: string
): Promise<Payment[]> {
  const q = query(
    collection(db, 'payments'),
    where('tenantId', '==', tenantId),
    where('customerId', '==', customerId),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as Payment;
  });
}

export async function getPaymentsForDate(tenantId: string, date: string): Promise<Payment[]> {
  const q = query(
    collection(db, 'payments'),
    where('tenantId', '==', tenantId),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as Payment;
  });
}

export async function getPaymentsForMonth(
  tenantId: string,
  yearMonth: string
): Promise<Payment[]> {
  const q = query(
    collection(db, 'payments'),
    where('tenantId', '==', tenantId),
    where('date', '>=', `${yearMonth}-01`),
    where('date', '<=', `${yearMonth}-31`)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as Payment;
  });
}

export async function addPayment(tenantId: string, data: PaymentFormData): Promise<void> {
  await addDoc(collection(db, 'payments'), cleanPayload({
    ...data,
    tenantId,
    createdAt: Timestamp.now(),
  }));
}

// ─── Borrowed Milk ────────────────────────────────────────────────────────────
export async function getBorrowedMilk(tenantId: string): Promise<BorrowedMilk[]> {
  const q = query(
    collection(db, 'borrowedMilk'),
    where('tenantId', '==', tenantId),
    orderBy('date', 'desc')
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as BorrowedMilk;
  });
}

export async function getBorrowedMilkForDate(
  tenantId: string,
  date: string
): Promise<BorrowedMilk[]> {
  const q = query(
    collection(db, 'borrowedMilk'),
    where('tenantId', '==', tenantId),
    where('date', '==', date)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return { id: d.id, ...data, createdAt: toISO(data.createdAt) } as BorrowedMilk;
  });
}

export async function addBorrowedMilk(
  tenantId: string,
  data: BorrowedMilkFormData
): Promise<void> {
  const totalAmount = data.litres * data.rate;
  await addDoc(collection(db, 'borrowedMilk'), cleanPayload({
    ...data,
    totalAmount,
    tenantId,
    createdAt: Timestamp.now(),
  }));
}

export async function deleteBorrowedMilk(id: string): Promise<void> {
  await deleteDoc(doc(db, 'borrowedMilk', id));
}

// ─── Settings ─────────────────────────────────────────────────────────────────
export async function getSettings(tenantId: string): Promise<AppSettings | null> {
  const snap = await getDoc(doc(db, 'settings', tenantId));
  if (!snap.exists()) return null;
  return snap.data() as AppSettings;
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await setDoc(doc(db, 'settings', settings.tenantId), settings);
}

export async function getEntryCustomerOrder(tenantId: string): Promise<string[]> {
  const snap = await getDoc(doc(db, 'settings', tenantId));
  if (!snap.exists()) return [];
  const data = snap.data() as Partial<AppSettings>;
  return Array.isArray(data.entryCustomerOrder) ? data.entryCustomerOrder : [];
}

export async function saveEntryCustomerOrder(
  tenantId: string,
  entryCustomerOrder: string[]
): Promise<void> {
  await setDoc(
    doc(db, 'settings', tenantId),
    { tenantId, entryCustomerOrder },
    { merge: true }
  );
}

// ─── Balance Calculation ──────────────────────────────────────────────────────
export async function calculateCustomerBalance(
  customer: Customer,
  tenantId: string
): Promise<number> {
  const [entries, payments] = await Promise.all([
    getMilkEntriesForCustomer(tenantId, customer.id),
    getPaymentsForCustomer(tenantId, customer.id),
  ]);

  const totalMilkAmount = entries.reduce((s, e) => s + e.amount, 0);
  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);

  return customer.openingBalance + totalMilkAmount - totalPaid;
}
