'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Pencil, Trash2, Wallet, Milk } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import {
  getCustomerById,
  getMilkEntriesForCustomer,
  getPaymentsForCustomer,
  deleteCustomer,
  calculateCustomerBalance,
} from '@/lib/firestore';
import type { Customer, MilkEntry, Payment } from '@/lib/types';

interface Props {
  params: Promise<{ id: string }>;
}

export default function CustomerDetailPage({ params }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [entries, setEntries] = useState<MilkEntry[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [customerId, setCustomerId] = useState('');
  const [showMoreMilk, setShowMoreMilk] = useState(false);
  const [showMorePayments, setShowMorePayments] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { id } = await params;
      if (cancelled || !user) return;
      setCustomerId(id);
      const [cust, ents, pays] = await Promise.all([
        getCustomerById(id),
        getMilkEntriesForCustomer(user.tenantId, id, 50),
        getPaymentsForCustomer(user.tenantId, id),
      ]);
      if (cancelled) return;
      setCustomer(cust);
      setEntries(ents);
      setPayments(pays);
      if (cust) setBalance(await calculateCustomerBalance(cust, user.tenantId));
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [params, user]);

  const handleDelete = async () => {
    await deleteCustomer(customerId);
    router.replace('/customers');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!customer) return null;

  const lastPayment = payments[0];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 px-4 pt-12 pb-6">
        <div className="flex items-center justify-between mb-4">
          <button
            id="back-btn"
            onClick={() => router.back()}
            className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center tap-scale"
          >
            <ArrowLeft size={20} className="text-white" />
          </button>
          <div className="flex gap-2">
            <Link
              href={`/customers/${customerId}/edit`}
              id="edit-btn"
              className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center tap-scale"
            >
              <Pencil size={18} className="text-white" />
            </Link>
            <button
              id="delete-btn"
              onClick={() => setShowDeleteConfirm(true)}
              className="w-9 h-9 bg-red-500/80 rounded-xl flex items-center justify-center tap-scale"
            >
              <Trash2 size={18} className="text-white" />
            </button>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center">
            <span className="text-white text-2xl font-bold">{customer.name.charAt(0)}</span>
          </div>
          <div>
            <h1 className="text-white text-xl font-bold">{customer.name}</h1>
            <p className="text-blue-200 text-sm">#{customer.houseNumber}</p>
            {!customer.active && (
              <span className="text-xs bg-white/20 text-white px-2 py-0.5 rounded-full">
                {t('inactive')}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4">
        {/* Balance & last payment */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div
            className={`rounded-2xl p-4 ${balance > 0 ? 'bg-red-500' : 'bg-green-500'} text-white shadow-md`}
          >
            <p className="text-xs opacity-80 mb-1">{t('totalDue')}</p>
            <p className="text-2xl font-bold">₹{Math.abs(balance).toFixed(0)}</p>
            <p className="text-xs opacity-75">
              {balance < 0 ? 'Advance' : balance === 0 ? 'Clear' : 'Pending'}
            </p>
          </div>
          <div className="card p-4">
            <p className="text-xs text-slate-500 mb-1">{t('lastPayment')}</p>
            <p className="text-xl font-bold text-slate-800">
              {lastPayment ? `₹${lastPayment.amount}` : '—'}
            </p>
            <p className="text-xs text-slate-400">{lastPayment ? lastPayment.date : '—'}</p>
          </div>
        </div>

        {/* Details */}
        <div className="card p-4 mb-4">
          <div className="grid grid-cols-2 gap-y-3">
            <InfoRow label={t('milkRate')} value={`₹${customer.milkRate}/L`} />
            <InfoRow label={t('morning')} value={`${customer.morningQty} L`} />
            <InfoRow label={t('evening')} value={`${customer.eveningQty} L`} />
            <InfoRow label={t('openingBalance')} value={`₹${customer.openingBalance}`} />
            {customer.phone && <InfoRow label={t('phone')} value={customer.phone} />}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Link
            href={`/entry?customerId=${customerId}`}
            id="entry-link"
            className="card p-4 flex flex-col items-center gap-2 tap-scale"
          >
            <Milk size={24} className="text-blue-600" />
            <span className="text-sm font-semibold text-slate-700">{t('dailyEntry')}</span>
          </Link>
          <Link
            href={`/payments?customerId=${customerId}`}
            id="payment-link"
            className="card p-4 flex flex-col items-center gap-2 tap-scale"
          >
            <Wallet size={24} className="text-green-600" />
            <span className="text-sm font-semibold text-slate-700">{t('collectPayment')}</span>
          </Link>
        </div>

        {/* Recent milk entries */}
        {entries.length > 0 && (
          <div className="card p-4 mb-4">
            <h3 className="font-bold text-slate-800 mb-3">{t('milkHistory')}</h3>
            <div className="flex flex-col gap-2">
              {entries.slice(0, showMoreMilk ? 50 : 5).map((e) => (
                <div
                  key={e.id}
                  className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">{e.date}</p>
                    <p className="text-xs text-slate-400">
                      ☀️ {e.morningLitres}L &nbsp;🌙 {e.eveningLitres}L
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">₹{e.amount.toFixed(0)}</p>
                    <p className="text-xs text-slate-400">{e.totalLitres}L</p>
                  </div>
                </div>
              ))}
            </div>
            {entries.length > 5 && !showMoreMilk && (
              <button
                onClick={() => setShowMoreMilk(true)}
                className="w-full mt-3 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg tap-scale"
              >
                {t('showMore')}
              </button>
            )}
          </div>
        )}

        {/* Payment history */}
        {payments.length > 0 && (
          <div className="card p-4 mb-4">
            <h3 className="font-bold text-slate-800 mb-3">{t('paymentHistory')}</h3>
            <div className="flex flex-col gap-2">
              {payments.slice(0, showMorePayments ? 50 : 5).map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-700">{p.date}</p>
                    <p className="text-xs text-slate-400">
                      {p.type}
                      {p.notes ? ` · ${p.notes}` : ''}
                    </p>
                  </div>
                  <p className="font-bold text-green-600">₹{p.amount}</p>
                </div>
              ))}
            </div>
            {payments.length > 5 && !showMorePayments && (
              <button
                onClick={() => setShowMorePayments(true)}
                className="w-full mt-3 py-2 text-sm font-semibold text-blue-600 bg-blue-50 rounded-lg tap-scale"
              >
                {t('showMore')}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {showDeleteConfirm && (
        <div
          className="fixed inset-0 bg-black/50 flex items-end z-100"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="bg-white w-full rounded-t-3xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-slate-900 mb-2">{t('confirmDelete')}</h3>
            <p className="text-slate-500 mb-6">{t('deleteConfirmMsg')}</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                id="cancel-delete"
                onClick={() => setShowDeleteConfirm(false)}
                className="h-12 bg-slate-100 text-slate-700 font-bold rounded-2xl tap-scale"
              >
                {t('cancel')}
              </button>
              <button
                id="confirm-delete"
                onClick={handleDelete}
                className="h-12 bg-red-500 text-white font-bold rounded-2xl tap-scale"
              >
                {t('delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-slate-400 mb-0.5">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}
