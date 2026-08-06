'use client';

import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomers, getMilkEntriesForDate, getPaymentsForDate, getMilkEntriesForMonth, getPaymentsForMonth, getMilkEntriesForCustomer, getPaymentsForCustomer, calculateCustomerBalance } from '@/lib/firestore';
import type { Customer } from '@/lib/types';

type Tab = 'today' | 'month' | 'ledger';

const today = format(new Date(), 'yyyy-MM-dd');
const yearMonth = format(new Date(), 'yyyy-MM');

export default function ReportsPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [tab, setTab] = useState<Tab>('today');
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedMonth, setSelectedMonth] = useState(yearMonth);

  // Today
  const [todayMilk, setTodayMilk] = useState(0);
  const [todayCollection, setTodayCollection] = useState(0);

  // Month
  const [monthMilk, setMonthMilk] = useState(0);
  const [monthIncome, setMonthIncome] = useState(0);
  const [monthPending, setMonthPending] = useState(0);

  // Ledger
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [ledgerDate, setLedgerDate] = useState(today);
  const [ledgerMilk, setLedgerMilk] = useState(0);
  const [ledgerPayments, setLedgerPayments] = useState(0);
  const [ledgerBalance, setLedgerBalance] = useState(0);

  useEffect(() => {
    if (!user) return;
    setLoading(true);

    if (tab === 'today') {
      Promise.all([
        getMilkEntriesForDate(user.tenantId, selectedDate),
        // Sum payments for today inline
      ]).then(([entries]) => {
        setTodayMilk(entries.reduce((s, e) => s + e.totalLitres, 0));
        setTodayCollection(entries.reduce((s, e) => s + e.amount, 0));
        setLoading(false);
      });
    } else if (tab === 'month') {
      Promise.all([
        getMilkEntriesForMonth(user.tenantId, selectedMonth),
        getPaymentsForMonth(user.tenantId, selectedMonth),
        getCustomers(user.tenantId),
      ]).then(async ([ents, pays, custs]) => {
        setMonthMilk(ents.reduce((s, e) => s + e.totalLitres, 0));
        setMonthIncome(pays.reduce((s, p) => s + p.amount, 0));
        const active = custs.filter((c) => c.active);
        const bals = await Promise.all(active.map((c) => calculateCustomerBalance(c, user.tenantId)));
        setMonthPending(bals.filter((b) => b > 0).reduce((s, b) => s + b, 0));
        setLoading(false);
      });
    } else if (tab === 'ledger') {
      getCustomers(user.tenantId).then((custs) => {
        setCustomers(custs.filter((c) => c.active));
        setLoading(false);
      });
    }
  }, [tab, user, selectedDate, selectedMonth]);

  useEffect(() => {
    if (!user || !selectedCustomer || tab !== 'ledger') return;
    (async () => {
      const [ents, pays] = await Promise.all([
        getMilkEntriesForDate(user.tenantId, ledgerDate),
        getPaymentsForDate(user.tenantId, ledgerDate),
      ]);
      const customerEnts = ents.filter((e) => e.customerId === selectedCustomer.id);
      const customerPays = pays.filter((p) => p.customerId === selectedCustomer.id);
      
      setLedgerMilk(customerEnts.reduce((s, e) => s + e.totalLitres, 0));
      setLedgerPayments(customerPays.reduce((s, p) => s + p.amount, 0));
      setLedgerBalance(await calculateCustomerBalance(selectedCustomer, user.tenantId));
    })();
  }, [selectedCustomer, ledgerDate, tab, user]);

  const loadLedger = (c: Customer) => {
    setSelectedCustomer(c);
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: 'today', label: t('todayReport') },
    { key: 'month', label: t('monthReport') },
    { key: 'ledger', label: t('ledger') },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-slate-900 mb-3">{t('reports')}</h1>
        <div className="flex gap-1 bg-slate-100 rounded-xl p-1">
          {tabs.map(({ key, label }) => (
            <button key={key} id={`tab-${key}`} onClick={() => setTab(key)}
              className={`flex-1 h-9 rounded-lg text-xs font-bold transition-colors ${tab === key ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-4">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : tab === 'today' ? (
          <div className="flex flex-col gap-4">
            <div className="card p-4 flex flex-col items-center gap-2">
              <p className="text-sm text-slate-500">{t('todayDate')}</p>
              <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-base font-bold text-slate-800 text-center outline-none focus:border-blue-400 bg-slate-50" />
            </div>
            <div className="grid grid-cols-1 gap-3">
              <StatCard label={t('totalMilk')} value={`${todayMilk.toFixed(1)} L`} cls="stat-card-blue" />
              <StatCard label={t('todayCollection')} value={`₹${todayCollection.toFixed(0)}`} cls="stat-card-green" />
            </div>
          </div>
        ) : tab === 'month' ? (
          <div className="flex flex-col gap-3">
            <div className="card p-4 flex flex-col items-center gap-2">
              <p className="text-sm text-slate-500">{t('monthReport')}</p>
              <input type="month" value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-base font-bold text-slate-800 text-center outline-none focus:border-blue-400 bg-slate-50" />
            </div>
            <StatCard label={t('totalMilk')} value={`${monthMilk.toFixed(1)} L`} cls="stat-card-blue" />
            <StatCard label={t('totalIncome')} value={`₹${monthIncome.toFixed(0)}`} cls="stat-card-green" />
            <StatCard label={t('pendingAmount')} value={`₹${monthPending.toFixed(0)}`} cls="stat-card-red" />
          </div>
        ) : (
          <div>
            {!selectedCustomer ? (
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-slate-500 mb-2">{t('selectCustomer')}</p>
                {customers.map((c) => (
                  <button key={c.id} id={`ledger-${c.id}`} onClick={() => loadLedger(c)}
                    className="card p-4 flex items-center gap-3 text-left tap-scale w-full">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <span className="text-blue-700 font-bold">{c.name.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-400">#{c.houseNumber}</p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between mb-2">
                  <h2 className="font-bold text-slate-900">{selectedCustomer.name}</h2>
                  <button id="back-ledger" onClick={() => setSelectedCustomer(null)} className="text-sm text-blue-600 font-semibold">{t('edit')}</button>
                </div>
                <div className="card p-4 flex flex-col items-center gap-2">
                  <p className="text-sm text-slate-500">{t('todayDate')}</p>
                  <input type="date" value={ledgerDate} onChange={(e) => setLedgerDate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-base font-bold text-slate-800 text-center outline-none focus:border-blue-400 bg-slate-50" />
                </div>
                <StatCard label={t('milkSupplied')} value={`${ledgerMilk.toFixed(1)} L`} cls="stat-card-blue" />
                <StatCard label={t('paymentsReceived')} value={`₹${ledgerPayments.toFixed(0)}`} cls="stat-card-green" />
                <div className={`rounded-2xl p-5 shadow-md ${ledgerBalance > 0 ? 'stat-card-red' : 'stat-card-green'}`}>
                  <p className="text-xs opacity-80 mb-1">{t('balance')}</p>
                  <p className="text-3xl font-bold">₹{Math.abs(ledgerBalance).toFixed(0)}</p>
                  <p className="text-xs opacity-75 mt-0.5">{ledgerBalance < 0 ? 'Advance paid' : ledgerBalance === 0 ? 'Cleared' : 'Pending'}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, cls }: { label: string; value: string; cls: string }) {
  return (
    <div className={`${cls} rounded-2xl p-5 shadow-md`}>
      <p className="text-xs opacity-80 mb-1">{label}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}
