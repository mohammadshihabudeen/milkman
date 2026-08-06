'use client';

import { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Search, ChevronRight, Phone, Home as HomeIcon } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomers } from '@/lib/firestore';
import type { Customer } from '@/lib/types';

type Filter = 'all' | 'active' | 'inactive';

export default function CustomersPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('active');

  useEffect(() => {
    if (!user) return;
    getCustomers(user.tenantId).then((data) => {
      setCustomers(data);
      setLoading(false);
    });
  }, [user]);

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      const matchesFilter =
        filter === 'all' || (filter === 'active' ? c.active : !c.active);
      const q = search.toLowerCase();
      const matchesSearch =
        !q || c.name.toLowerCase().includes(q) || c.houseNumber.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [customers, search, filter]);

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-slate-900">{t('customers')}</h1>
          <Link
            href="/customers/new"
            id="add-customer-btn"
            className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-md tap-scale"
          >
            <Plus size={22} className="text-white" />
          </Link>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="customer-search"
            type="search"
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50 text-sm outline-none focus:border-blue-400 focus:bg-white transition-colors"
            placeholder={t('searchPlaceholder')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2">
          {(['active', 'all', 'inactive'] as Filter[]).map((f) => (
            <button
              key={f}
              id={`filter-${f}`}
              onClick={() => setFilter(f)}
              className={`flex-1 h-8 rounded-lg text-xs font-semibold transition-colors ${
                filter === f
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-500'
              }`}
            >
              {f === 'all' ? t('allCustomers') : f === 'active' ? t('activeOnly') : t('inactiveOnly')}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="px-4 py-3">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Users size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">{t('noCustomers')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {filtered.map((c) => (
              <Link
                key={c.id}
                href={`/customers/${c.id}`}
                id={`customer-${c.id}`}
                className="card p-4 flex items-center gap-3 tap-scale active:bg-slate-50"
              >
                {/* Avatar */}
                <div className="w-12 h-12 bg-blue-100 rounded-2xl flex items-center justify-center shrink-0">
                  <span className="text-blue-700 font-bold text-lg">
                    {c.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-900 text-base truncate">{c.name}</p>
                    {!c.active && (
                      <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full font-medium shrink-0">
                        {t('inactive')}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="flex items-center gap-1 text-xs text-slate-500">
                      <HomeIcon size={11} /> {c.houseNumber}
                    </span>
                    <span className="text-xs text-slate-500">
                      ☀️ {c.morningQty}L &nbsp;🌙 {c.eveningQty}L
                    </span>
                    <span className="text-xs text-blue-600 font-semibold">
                      ₹{c.milkRate}/L
                    </span>
                  </div>
                  {c.phone && (
                    <span className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                      <Phone size={10} /> {c.phone}
                    </span>
                  )}
                </div>
                <ChevronRight size={18} className="text-slate-300 shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <Link
        href="/customers/new"
        id="add-customer-fab"
        className="fixed bottom-20 right-5 w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center shadow-xl tap-scale z-40"
      >
        <Plus size={26} className="text-white" />
      </Link>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function Users({ size, className }: { size: number; className?: string }) {
  return (
    <svg width={size} height={size} className={className} fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M23 21v-2a4 4 0 00-3-3.87" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}
