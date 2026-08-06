'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { Users, ClipboardList, Wallet, Milk, BarChart2, ChevronRight, Droplets } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import {
  getCustomers,
  getMilkEntriesForDate,
  getPaymentsForDate,
  calculateCustomerBalance,
} from '@/lib/firestore';
import type { DashboardStats } from '@/lib/types';

const today = format(new Date(), 'yyyy-MM-dd');

function tamilDate() {
  const d = new Date();
  const months = [
    'ஜனவரி','பிப்ரவரி','மார்ச்','ஏப்ரல்','மே','ஜூன்',
    'ஜூலை','ஆகஸ்ட்','செப்டம்பர்','அக்டோபர்','நவம்பர்','டிசம்பர்',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export default function HomePage() {
  const { t, language } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<DashboardStats>({
    totalCustomers: 0,
    todayMilkLitres: 0,
    todayCollection: 0,
    pendingAmount: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const [customers, entries, payments] = await Promise.all([
          getCustomers(user.tenantId),
          getMilkEntriesForDate(user.tenantId, today),
          getPaymentsForDate(user.tenantId, today),
        ]);
        const active = customers.filter((c) => c.active);
        const todayMilkLitres = entries.reduce((s, e) => s + e.totalLitres, 0);
        const todayCollection = payments.reduce((s, p) => s + p.amount, 0);
        const balances = await Promise.all(
          active.map((c) => calculateCustomerBalance(c, user.tenantId))
        );
        const pendingAmount = balances.filter((b) => b > 0).reduce((s, b) => s + b, 0);
        setStats({ totalCustomers: active.length, todayMilkLitres, todayCollection, pendingAmount });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [user]);

  const statCards = [
    { label: t('totalCustomers'), value: stats.totalCustomers.toString(), unit: '', cls: 'stat-card-blue', icon: Users },
    { label: t('todayMilk'), value: stats.todayMilkLitres.toFixed(1), unit: t('litres'), cls: 'stat-card-green', icon: Droplets },
    { label: t('todayCollection'), value: `₹${stats.todayCollection.toFixed(0)}`, unit: '', cls: 'stat-card-orange', icon: Wallet },
    { label: t('pendingAmount'), value: `₹${stats.pendingAmount.toFixed(0)}`, unit: '', cls: 'stat-card-red', icon: BarChart2 },
  ];

  const quickLinks = [
    { href: '/customers', icon: Users, label: t('customers'), color: 'bg-blue-50 text-blue-700 border-blue-100' },
    { href: '/entry', icon: ClipboardList, label: t('dailyEntry'), color: 'bg-green-50 text-green-700 border-green-100' },
    { href: '/payments', icon: Wallet, label: t('payments'), color: 'bg-orange-50 text-orange-700 border-orange-100' },
    { href: '/borrowed', icon: Milk, label: t('borrowedMilk'), color: 'bg-purple-50 text-purple-700 border-purple-100' },
    { href: '/reports', icon: BarChart2, label: t('reports'), color: 'bg-slate-50 text-slate-700 border-slate-200' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 px-5 pt-12 pb-8">
        <div className="flex items-start justify-between mb-1">
          <div>
            <p className="text-blue-200 text-sm">
              {language === 'ta' ? 'வணக்கம்,' : 'Hello,'} {user?.name}
            </p>
            <h1 className="text-white text-2xl font-bold mt-0.5">{t('appName')}</h1>
          </div>
          <div className="w-11 h-11 bg-white/20 rounded-2xl flex items-center justify-center">
            <Milk size={24} className="text-white" strokeWidth={1.5} />
          </div>
        </div>
        <p className="text-blue-100 text-sm mt-3 font-medium">
          {language === 'ta' ? tamilDate() : format(new Date(), 'dd MMMM yyyy')}
        </p>
      </div>

      <div className="px-4 -mt-5">
        {/* Stat cards */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {statCards.map(({ label, value, unit, cls, icon: Icon }) => (
            <div key={label} className={`${cls} rounded-2xl p-4 shadow-md`}>
              <div className="flex items-center justify-between mb-3">
                <Icon size={20} className="opacity-80" />
              </div>
              <p className="text-2xl font-bold leading-none">{loading ? '—' : value}</p>
              {unit && <p className="text-xs opacity-75 mt-0.5">{unit}</p>}
              <p className="text-xs opacity-80 mt-2 font-medium">{label}</p>
            </div>
          ))}
        </div>

        {/* Quick Links */}
        <div className="card p-1 mb-4">
          {quickLinks.map(({ href, icon: Icon, label, color }, i) => (
            <Link
              key={href}
              href={href}
              id={`quick-${href.replace('/', '')}`}
              className={`flex items-center gap-4 px-4 py-4 tap-scale rounded-2xl active:bg-slate-50 ${
                i < quickLinks.length - 1 ? 'border-b border-slate-100' : ''
              }`}
            >
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${color}`}>
                <Icon size={22} strokeWidth={1.8} />
              </div>
              <span className="flex-1 text-base font-semibold text-slate-800">{label}</span>
              <ChevronRight size={18} className="text-slate-300" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
