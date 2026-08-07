'use client';

import { useEffect, useState, useRef, useMemo } from 'react';
import { format } from 'date-fns';
import { Plus, Trash2, Loader2, Milk, ChevronDown, X } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getBorrowedMilkForDate, getBorrowedMilk, addBorrowedMilk, deleteBorrowedMilk } from '@/lib/firestore';
import type { BorrowedMilk } from '@/lib/types';

export default function BorrowedPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const defaultBuyingRate = useSettingsStore((s) => s.defaultBuyingRate);
  const [viewDate, setViewDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [records, setRecords] = useState<BorrowedMilk[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const [ownerName, setOwnerName] = useState('');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [litres, setLitres] = useState('');
  const [rate, setRate] = useState(defaultBuyingRate.toString());
  const [notes, setNotes] = useState('');

  // Owner name dropdown state
  const [allOwnerNames, setAllOwnerNames] = useState<string[]>([]);
  const [showOwnerDropdown, setShowOwnerDropdown] = useState(false);
  const ownerInputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Load all owner names once
  useEffect(() => {
    const loadOwnerNames = async () => {
      if (!user) return;
      const allRecords = await getBorrowedMilk(user.tenantId);
      const uniqueNames = [...new Set(allRecords.map((r) => r.ownerName))].sort();
      setAllOwnerNames(uniqueNames);
    };
    loadOwnerNames();
  }, [user]);

  // Filter owner names based on input
  const filteredOwnerNames = useMemo(() => {
    if (!ownerName.trim()) return allOwnerNames;
    return allOwnerNames.filter((name) =>
      name.toLowerCase().includes(ownerName.toLowerCase())
    );
  }, [ownerName, allOwnerNames]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        ownerInputRef.current &&
        !ownerInputRef.current.contains(e.target as Node)
      ) {
        setShowOwnerDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const load = async () => {
    if (!user) return;
    setLoading(true);
    const data = await getBorrowedMilkForDate(user.tenantId, viewDate);
    setRecords(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, [user, viewDate]);

  const totalLitres = records.reduce((s, r) => s + r.litres, 0);
  const totalAmount = records.reduce((s, r) => s + r.totalAmount, 0);

  const handleSave = async () => {
    if (!user || !ownerName || !litres) return;
    setSaving(true);
    try {
      await addBorrowedMilk(user.tenantId, {
        ownerName,
        date,
        litres: parseFloat(litres),
        rate: parseFloat(rate),
        notes: notes || undefined,
      });
      // Add new owner name to list if it doesn't exist
      if (!allOwnerNames.includes(ownerName)) {
        setAllOwnerNames((prev) => [...prev, ownerName].sort());
      }
      setOwnerName('');
      setLitres('');
      setRate(defaultBuyingRate.toString());
      setNotes('');
      setShowForm(false);
      await load();
    } catch (e) { console.error(e); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id: string) => {
    await deleteBorrowedMilk(id);
    setRecords((prev) => prev.filter((r) => r.id !== id));
  };

  const handleSelectOwner = (name: string) => {
    setOwnerName(name);
    setShowOwnerDropdown(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-100 px-4 pt-12 pb-4 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-xl font-bold text-slate-900">{t('borrowedMilk')}</h1>
          <button id="add-borrowed-btn" onClick={() => { setRate(defaultBuyingRate.toString()); setShowForm(true); }}
            className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center shadow-md tap-scale">
            <Plus size={22} className="text-white" />
          </button>
        </div>
        <input type="date" value={viewDate} onChange={(e) => setViewDate(e.target.value)} className="w-full h-10 px-3 rounded-xl border border-slate-200 text-base font-bold text-slate-800 text-center outline-none focus:border-blue-400 bg-slate-50" />
      </div>

      <div className="px-4 py-4">
        {/* Summary */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="stat-card-blue rounded-2xl p-4 shadow-md">
            <p className="text-xs opacity-80 mb-1">{t('totalBorrowed')}</p>
            <p className="text-2xl font-bold">{totalLitres.toFixed(1)}L</p>
          </div>
          <div className="stat-card-orange rounded-2xl p-4 shadow-md">
            <p className="text-xs opacity-80 mb-1">{t('amount')}</p>
            <p className="text-2xl font-bold">₹{totalAmount.toFixed(0)}</p>
          </div>
        </div>

        {/* Records */}
        {loading ? (
          <div className="flex items-center justify-center py-16"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>
        ) : records.length === 0 ? (
          <div className="text-center py-20 text-slate-400">
            <Milk size={48} className="mx-auto mb-3 opacity-30" />
            <p className="font-medium">{t('noBorrowedMilk')}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {records.map((r) => (
              <div key={r.id} className="card p-4 flex items-center gap-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <p className="font-bold text-slate-900">{r.ownerName}</p>
                    <p className="font-bold text-blue-600">₹{r.totalAmount.toFixed(0)}</p>
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">{r.date}</span>
                    <span className="text-xs text-slate-500">{r.litres}L @ ₹{r.rate}/L</span>
                  </div>
                  {r.notes && <p className="text-xs text-slate-400 mt-0.5">{r.notes}</p>}
                </div>
                <button id={`delete-${r.id}`} onClick={() => handleDelete(r.id)} className="w-9 h-9 bg-red-50 rounded-xl flex items-center justify-center tap-scale">
                  <Trash2 size={16} className="text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-100" onClick={() => setShowForm(false)}>
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-slate-900 mb-5">{t('addBorrowedMilk')}</h3>

            <div className="flex flex-col gap-4">
              {/* Owner Name with searchable dropdown */}
              <div className="relative">
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('ownerName')} *</label>
                <div className="relative">
                  <input
                    ref={ownerInputRef}
                    id="borrow-owner"
                    type="text"
                    value={ownerName}
                    onChange={(e) => {
                      setOwnerName(e.target.value);
                      setShowOwnerDropdown(true);
                    }}
                    onFocus={() => setShowOwnerDropdown(true)}
                    placeholder={t('ownerName')}
                    autoComplete="off"
                    className="w-full h-12 px-4 pr-10 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white"
                  />
                  {ownerName ? (
                    <button
                      type="button"
                      onClick={() => { setOwnerName(''); ownerInputRef.current?.focus(); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 transition-colors"
                    >
                      <X size={14} className="text-slate-500" />
                    </button>
                  ) : (
                    <ChevronDown
                      size={18}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                    />
                  )}
                </div>

                {/* Dropdown */}
                {showOwnerDropdown && filteredOwnerNames.length > 0 && (
                  <div
                    ref={dropdownRef}
                    className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-40 overflow-y-auto z-50"
                  >
                    {filteredOwnerNames.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleSelectOwner(name)}
                        className={`w-full text-left px-4 py-3 text-sm hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-b-0 ${
                          name === ownerName ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('borrowedDate')}</label>
                <input id="borrow-date" type="date" value={date} onChange={(e) => setDate(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('borrowedLitres')} *</label>
                  <input id="borrow-litres" type="number" step="0.5" value={litres} onChange={(e) => setLitres(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('borrowedRate')}</label>
                  <input id="borrow-rate" type="number" step="0.5" value={rate} onChange={(e) => setRate(e.target.value)}
                    className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
                </div>
              </div>
              {litres && rate && (
                <div className="bg-blue-50 rounded-xl p-3 text-center">
                  <p className="text-blue-800 font-bold text-lg">₹{(parseFloat(litres) * parseFloat(rate)).toFixed(0)}</p>
                  <p className="text-blue-600 text-xs">{t('total')}</p>
                </div>
              )}
              <div>
                <label className="text-sm font-semibold text-slate-600 mb-1.5 block">{t('borrowedNotes')}</label>
                <input id="borrow-notes" type="text" value={notes} onChange={(e) => setNotes(e.target.value)}
                  className="w-full h-12 px-4 rounded-xl border-2 border-slate-200 bg-slate-50 text-base outline-none focus:border-blue-500 focus:bg-white" />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-2">
                <button id="cancel-borrow" onClick={() => setShowForm(false)}
                  className="h-12 bg-slate-100 text-slate-700 font-bold rounded-2xl tap-scale">{t('cancel')}</button>
                <button id="save-borrow" onClick={handleSave} disabled={saving || !ownerName || !litres}
                  className="h-12 bg-blue-600 text-white font-bold rounded-2xl flex items-center justify-center gap-2 tap-scale disabled:opacity-60">
                  {saving && <Loader2 size={16} className="animate-spin" />}
                  {t('save')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
