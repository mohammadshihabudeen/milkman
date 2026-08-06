'use client';

import { useEffect, useState, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Zap, Check, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomers, getMilkEntriesForDate, saveMilkEntry } from '@/lib/firestore';
import type { Customer, MilkEntry } from '@/lib/types';

function EntryPageContent() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const searchParams = useSearchParams();
  const focusCustomerId = searchParams.get('customerId');

  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [entries, setEntries] = useState<Record<string, MilkEntry>>({});
  const [drafts, setDrafts] = useState<Record<string, { morning: string; evening: string }>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const shiftDate = (days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(format(d, 'yyyy-MM-dd'));
  };

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [custs, ents] = await Promise.all([
      getCustomers(user.tenantId),
      getMilkEntriesForDate(user.tenantId, date),
    ]);
    const activeCustomers = custs.filter((c) => c.active);
    setCustomers(activeCustomers);
    const entryMap: Record<string, MilkEntry> = {};
    ents.forEach((e) => { entryMap[e.customerId] = e; });
    setEntries(entryMap);
    // Pre-fill drafts from existing entries or defaults
    const draftMap: Record<string, { morning: string; evening: string }> = {};
    activeCustomers.forEach((c) => {
      const e = entryMap[c.id];
      draftMap[c.id] = e
        ? { morning: e.morningLitres.toString(), evening: e.eveningLitres.toString() }
        : { morning: c.morningQty.toString(), evening: c.eveningQty.toString() };
    });
    setDrafts(draftMap);
    setSaved({});
    setLoading(false);
  }, [user, date]);

  useEffect(() => { load(); }, [load]);

  const autoFill = () => {
    const newDrafts = { ...drafts };
    customers.forEach((c) => {
      if (!entries[c.id]) {
        newDrafts[c.id] = { morning: c.morningQty.toString(), evening: c.eveningQty.toString() };
      }
    });
    setDrafts(newDrafts);
  };

  const handleSave = async (customer: Customer) => {
    if (!user) return;
    const draft = drafts[customer.id] || { morning: '0', evening: '0' };
    setSaving(customer.id);
    try {
      await saveMilkEntry(
        user.tenantId,
        customer.id,
        date,
        { morningLitres: parseFloat(draft.morning) || 0, eveningLitres: parseFloat(draft.evening) || 0 },
        customer.milkRate,
        entries[customer.id]?.id
      );
      setSaved((prev) => ({ ...prev, [customer.id]: true }));
      await load();
    } catch (e) { console.error(e); }
    finally { setSaving(null); }
  };

  const isToday = date === format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <h1 className="text-xl font-bold text-slate-900 mb-3">{t('dailyEntry')}</h1>
        {/* Date selector */}
        <div className="flex items-center gap-2 mb-3">
          <button id="prev-day" onClick={() => shiftDate(-1)} className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center tap-scale">
            <ChevronLeft size={20} />
          </button>
          <input
            id="date-picker"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="flex-1 h-10 px-3 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 bg-white outline-none focus:border-blue-400"
          />
          <button id="next-day" onClick={() => shiftDate(1)} disabled={isToday} className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center tap-scale disabled:opacity-30">
            <ChevronRight size={20} />
          </button>
        </div>
        <button id="auto-fill-btn" onClick={autoFill} className="flex items-center gap-2 text-sm font-semibold text-blue-600 bg-blue-50 px-4 py-2 rounded-xl tap-scale">
          <Zap size={16} /> {t('autoFillDefaults')}
        </button>
      </div>

      {/* Entry list */}
      <div className="px-4 py-3">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {customers.map((c) => {
              const draft = drafts[c.id] || { morning: '0', evening: '0' };
              const totalL = (parseFloat(draft.morning) || 0) + (parseFloat(draft.evening) || 0);
              const amount = totalL * c.milkRate;
              const hasEntry = !!entries[c.id];
              const isFocused = focusCustomerId === c.id;

              return (
                <div key={c.id} id={`entry-${c.id}`} className={`card p-4 ${isFocused ? 'ring-2 ring-blue-500' : ''}`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="font-bold text-slate-900">{c.name}</p>
                      <p className="text-xs text-slate-400">#{c.houseNumber} · ₹{c.milkRate}/L</p>
                    </div>
                    {hasEntry ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-lg font-semibold flex items-center gap-1">
                        <Check size={12} /> {t('alreadyEntered')}
                      </span>
                    ) : (
                      <span className="text-xs bg-slate-100 text-slate-500 px-2 py-1 rounded-lg">{t('noEntries')}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-500 mb-1 block">☀️ {t('morning')} (L)</label>
                      <input
                        id={`morning-${c.id}`}
                        type="number"
                        step="0.5"
                        min="0"
                        value={draft.morning}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [c.id]: { ...prev[c.id], morning: e.target.value } }))}
                        className="w-full h-12 px-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-base font-bold text-center outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-500 mb-1 block">🌙 {t('evening')} (L)</label>
                      <input
                        id={`evening-${c.id}`}
                        type="number"
                        step="0.5"
                        min="0"
                        value={draft.evening}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [c.id]: { ...prev[c.id], evening: e.target.value } }))}
                        className="w-full h-12 px-3 rounded-xl border-2 border-slate-200 bg-slate-50 text-base font-bold text-center outline-none focus:border-blue-500 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-sm text-slate-600">
                      {totalL}L · <span className="font-bold text-blue-600">₹{amount.toFixed(0)}</span>
                    </div>
                    <button
                      id={`save-${c.id}`}
                      onClick={() => handleSave(c)}
                      disabled={saving === c.id}
                      className={`h-10 px-6 rounded-xl text-sm font-bold flex items-center gap-1.5 tap-scale transition-colors ${
                        saved[c.id] ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'
                      } disabled:opacity-60`}
                    >
                      {saving === c.id ? <Loader2 size={14} className="animate-spin" /> : saved[c.id] ? <Check size={14} /> : null}
                      {t('save')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function EntryPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 flex items-center justify-center"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
      <EntryPageContent />
    </Suspense>
  );
}
