'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { Search, Loader2, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomers, addPayment, calculateCustomerBalance } from '@/lib/firestore';
import type { Customer, PaymentType } from '@/lib/types';

const PAYMENT_TYPES: PaymentType[] = ['daily', 'weekly', 'monthly', 'partial', 'advance'];

function PaymentsPageContent() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const searchParams = useSearchParams();
  const preSelectedId = searchParams.get('customerId');

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [balances, setBalances] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [balance, setBalance] = useState(0);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<PaymentType>('daily');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    getCustomers(user.tenantId).then(async (custs) => {
      const active = custs.filter((c) => c.active);
      setCustomers(active);
      
      const bals: Record<string, number> = {};
      await Promise.all(
        active.map(async (c) => {
          bals[c.id] = await calculateCustomerBalance(c, user.tenantId);
        })
      );
      setBalances(bals);

      if (preSelectedId) {
        const found = active.find((c) => c.id === preSelectedId);
        if (found) {
          setSelectedCustomer(found);
          setBalance(bals[found.id] || 0);
        }
      }
    });
  }, [user, preSelectedId]);

  const selectCustomer = async (c: Customer, tenantId: string) => {
    setSelectedCustomer(c);
    setSearch('');
    const bal = await calculateCustomerBalance(c, tenantId);
    setBalance(bal);
    setBalances((prev) => ({ ...prev, [c.id]: bal }));
  };

  const filtered = useMemo(() => {
    if (!search) {
      return customers
        .filter((c) => (balances[c.id] || 0) > 0)
        .sort((a, b) => (balances[b.id] || 0) - (balances[a.id] || 0))
        .slice(0, 5);
    }
    const q = search.toLowerCase();
    return customers.filter((c) => c.name.toLowerCase().includes(q) || c.houseNumber.includes(q)).slice(0, 8);
  }, [customers, search, balances]);

  const handleSave = async () => {
    if (!user || !selectedCustomer || !amount) return;
    setSaving(true);
    try {
      await addPayment(user.tenantId, {
        customerId: selectedCustomer.id,
        date,
        amount: parseFloat(amount),
        type,
        notes: notes || undefined,
      });
      setSaved(true);
      setAmount('');
      setNotes('');
      const newBal = await calculateCustomerBalance(selectedCustomer, user.tenantId);
      setBalance(newBal);
      setBalances((prev) => ({ ...prev, [selectedCustomer.id]: newBal }));
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const paymentTypeLabel = (pt: PaymentType) => {
    const map: Record<PaymentType, string> = {
      daily: t('paymentTypeDaily'),
      weekly: t('paymentTypeWeekly'),
      monthly: t('paymentTypeMonthly'),
      partial: t('paymentTypePartial'),
      advance: t('paymentTypeAdvance'),
    };
    return map[pt];
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-slate-900">{t('collectPayment')}</h1>
      </div>

      <div className="px-4 py-4 flex flex-col gap-4">
        {/* Customer Search */}
        {!selectedCustomer ? (
          <div className="card p-4">
            <p className="text-sm font-semibold text-slate-600 mb-2">{t('selectCustomer')}</p>
            <div className="relative mb-2">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="payment-search"
                type="search"
                className="w-full h-11 pl-9 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400"
                placeholder={t('searchPlaceholder')}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {!search && filtered.length > 0 && (
              <p className="text-xs font-semibold text-slate-400 mb-2 mt-2">{t('pendingAmount')}</p>
            )}
            {filtered.map((c) => (
              <button
                key={c.id}
                id={`select-${c.id}`}
                onClick={() => selectCustomer(c, user!.tenantId)}
                className="w-full text-left px-3 py-3 rounded-xl hover:bg-blue-50 flex items-center gap-3 tap-scale"
              >
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-bold">{c.name.charAt(0)}</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-400">#{c.houseNumber}</p>
                </div>
                {!search && (balances[c.id] || 0) > 0 && (
                  <div className="ml-auto text-right">
                    <p className="font-bold text-red-500">₹{balances[c.id].toFixed(0)}</p>
                  </div>
                )}
              </button>
            ))}
          </div>
        ) : (
          <>
            {/* Selected customer card */}
            <div className={`rounded-2xl p-4 ${balance > 0 ? 'bg-red-500' : 'bg-green-500'} text-white`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm opacity-80">{selectedCustomer.name} · #{selectedCustomer.houseNumber}</p>
                  <p className="text-3xl font-bold mt-1">₹{Math.abs(balance).toFixed(0)}</p>
                  <p className="text-sm opacity-75">{balance < 0 ? 'Advance' : 'Pending'}</p>
                </div>
                <button id="change-customer" onClick={() => setSelectedCustomer(null)} className="text-xs bg-white/20 px-3 py-1.5 rounded-lg font-semibold">
                  {t('edit')}
                </button>
              </div>
            </div>

            {/* Payment form */}
            <div className="card p-4 flex flex-col gap-4">
              {/* Date */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('selectDate')}</label>
                <input id="payment-date" type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
              </div>

              {/* Amount */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('paymentAmount')}</label>
                <input id="payment-amount" type="number" step="0.01" min="0" value={amount} onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full h-14 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-2xl font-bold outline-none focus:border-blue-500 focus:bg-white transition-colors" />
              </div>

              {/* Type */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-2 block">{t('paymentType')}</label>
                <div className="flex flex-wrap gap-2">
                  {PAYMENT_TYPES.map((pt) => (
                    <button key={pt} id={`type-${pt}`} type="button" onClick={() => setType(pt)}
                      className={`px-3 py-2 rounded-xl text-sm font-semibold tap-scale transition-colors ${type === pt ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
                      {paymentTypeLabel(pt)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('paymentNotes')}</label>
                <input id="payment-notes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
              </div>

              <button id="save-payment" onClick={handleSave} disabled={saving || !amount}
                className={`w-full h-14 font-bold text-base rounded-2xl flex items-center justify-center gap-2 tap-scale transition-colors disabled:opacity-60 ${saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'}`}>
                {saving ? <Loader2 size={18} className="animate-spin" /> : saved ? <Check size={18} /> : null}
                {saved ? t('settingsSaved') : t('save')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <PaymentsPageContent />
    </Suspense>
  );
}
