'use client';

import { useEffect, useState, useCallback, useRef, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Zap, Check, Loader2, GripVertical } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import {
  getCustomers,
  getMilkEntriesForDate,
  saveMilkEntry,
  getEntryCustomerOrder,
  saveEntryCustomerOrder,
} from '@/lib/firestore';
import type { Customer, MilkEntry } from '@/lib/types';

const ORDER_STORAGE_KEY_PREFIX = 'milkman-entry-order-';

function sortCustomersByOrder(list: Customer[], order: string[]): Customer[] {
  if (!order.length) return list;
  const orderIndex = new Map(order.map((id, idx) => [id, idx]));
  return [...list].sort((a, b) => {
    const idxA = orderIndex.get(a.id);
    const idxB = orderIndex.get(b.id);
    if (idxA !== undefined && idxB !== undefined) return idxA - idxB;
    if (idxA !== undefined) return -1;
    if (idxB !== undefined) return 1;
    return 0;
  });
}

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
  const [activeSlot, setActiveSlot] = useState<{ customerId: string; slot: 'morning' | 'evening' } | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const customersRef = useRef<Customer[]>([]);
  useEffect(() => {
    customersRef.current = customers;
  }, [customers]);
  const itemRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    timer: ReturnType<typeof setTimeout> | null;
    active: boolean;
    initialOrder: string[];
  } | null>(null);

  const shiftDate = (days: number) => {
    const d = new Date(date);
    d.setDate(d.getDate() + days);
    setDate(format(d, 'yyyy-MM-dd'));
  };

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    const [custs, ents, remoteOrder] = await Promise.all([
      getCustomers(user.tenantId),
      getMilkEntriesForDate(user.tenantId, date),
      getEntryCustomerOrder(user.tenantId).catch(() => [] as string[]),
    ]);
    let savedOrder = remoteOrder;
    if (!savedOrder.length && typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(`${ORDER_STORAGE_KEY_PREFIX}${user.tenantId}`);
        if (raw) savedOrder = JSON.parse(raw) as string[];
      } catch {
        savedOrder = [];
      }
    }
    const activeCustomers = sortCustomersByOrder(
      custs.filter((c) => c.active),
      savedOrder
    );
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

  const persistOrder = useCallback(async (orderedIds: string[]) => {
    if (!user) return;
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(`${ORDER_STORAGE_KEY_PREFIX}${user.tenantId}`, JSON.stringify(orderedIds));
      } catch {
        // ignore storage errors
      }
    }
    try {
      await saveEntryCustomerOrder(user.tenantId, orderedIds);
    } catch (err) {
      console.error(err);
    }
  }, [user]);

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      if (!drag.active) {
        if (Math.abs(e.clientY - drag.startY) > 8 || Math.abs(e.clientX - drag.startX) > 8) {
          if (drag.timer) clearTimeout(drag.timer);
          dragStateRef.current = null;
        }
        return;
      }

      const list = customersRef.current;
      const currentIndex = list.findIndex((c) => c.id === drag.id);
      if (currentIndex === -1) return;

      let targetIndex = currentIndex;
      for (let i = 0; i < list.length; i++) {
        const itemEl = itemRefs.current[list[i].id];
        if (!itemEl) continue;
        const rect = itemEl.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (i < currentIndex && e.clientY < midY) {
          targetIndex = i;
          break;
        }
        if (i > currentIndex && e.clientY > midY) {
          targetIndex = i;
        }
      }

      if (targetIndex !== currentIndex) {
        const next = [...list];
        const [moved] = next.splice(currentIndex, 1);
        next.splice(targetIndex, 0, moved);
        customersRef.current = next;
        setCustomers(next);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (dragStateRef.current?.active) {
        e.preventDefault();
      }
    };

    const finishDrag = () => {
      const drag = dragStateRef.current;
      if (!drag) return;
      if (drag.timer) clearTimeout(drag.timer);
      const wasActive = drag.active;
      const initialOrder = drag.initialOrder;
      dragStateRef.current = null;

      if (wasActive) {
        setDraggingId(null);
        const newOrder = customersRef.current.map((c) => c.id);
        const changed = newOrder.some((id, idx) => id !== initialOrder[idx]);
        if (changed) {
          void persistOrder(newOrder);
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('touchmove', handleTouchMove, { passive: false });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('touchmove', handleTouchMove);
      if (dragStateRef.current?.timer) {
        clearTimeout(dragStateRef.current.timer);
      }
    };
  }, [persistOrder]);

  const startHoldToDrag = (e: React.PointerEvent, customerId: string, immediate = false) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (!immediate) {
      const target = e.target as HTMLElement | null;
      if (target?.closest('input, button, label, select, textarea, a')) return;
    }

    if (dragStateRef.current?.timer) {
      clearTimeout(dragStateRef.current.timer);
    }

    const initialOrder = customersRef.current.map((c) => c.id);
    const timer = setTimeout(() => {
      if (!dragStateRef.current || dragStateRef.current.id !== customerId) return;
      dragStateRef.current.active = true;
      setDraggingId(customerId);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(25);
      }
    }, immediate ? 80 : 250);

    dragStateRef.current = {
      id: customerId,
      startX: e.clientX,
      startY: e.clientY,
      timer,
      active: false,
      initialOrder,
    };
  };

  const adjustQty = (customerId: string, slot: 'morning' | 'evening', delta: number) => {
    setDrafts((prev) => {
      const currentDraft = prev[customerId] || { morning: '0', evening: '0' };
      const currentVal = parseFloat(currentDraft[slot]) || 0;
      const nextVal = Math.max(0, Math.round((currentVal + delta) * 100) / 100);
      return {
        ...prev,
        [customerId]: {
          ...currentDraft,
          [slot]: nextVal.toString(),
        },
      };
    });
  };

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
              const isDragging = draggingId === c.id;
              const isMorningSelected = activeSlot?.customerId === c.id && activeSlot.slot === 'morning';
              const isEveningSelected = activeSlot?.customerId === c.id && activeSlot.slot === 'evening';

              return (
                <div
                  key={c.id}
                  id={`entry-${c.id}`}
                  ref={(el) => { itemRefs.current[c.id] = el; }}
                  onPointerDown={(e) => startHoldToDrag(e, c.id)}
                  className={`card p-4 transition-transform ${
                    isDragging
                      ? 'scale-[1.02] shadow-lg ring-2 ring-blue-500 bg-blue-50/40 z-20 relative select-none'
                      : isFocused
                        ? 'ring-2 ring-blue-500'
                        : ''
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label="Hold and drag to reorder"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          startHoldToDrag(e, c.id, true);
                        }}
                        className="p-1 -ml-1 text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing touch-none"
                      >
                        <GripVertical size={18} />
                      </button>
                      <div>
                        <p className="font-bold text-slate-900">{c.name}</p>
                        <p className="text-xs text-slate-400">#{c.houseNumber} · ₹{c.milkRate}/L</p>
                      </div>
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
                      <label htmlFor={`morning-${c.id}`} className="text-xs font-semibold text-slate-500 mb-1 block">☀️ {t('morning')} (L)</label>
                      <input
                        id={`morning-${c.id}`}
                        type="number"
                        step="0.25"
                        min="0"
                        value={draft.morning}
                        onFocus={() => setActiveSlot({ customerId: c.id, slot: 'morning' })}
                        onClick={() => setActiveSlot({ customerId: c.id, slot: 'morning' })}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [c.id]: { ...prev[c.id], morning: e.target.value } }))}
                        className={`w-full h-12 px-3 rounded-xl border-2 text-base font-bold text-center outline-none transition-colors ${
                          isMorningSelected
                            ? 'border-blue-500 bg-white ring-2 ring-blue-100'
                            : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white'
                        }`}
                      />
                    </div>
                    <div>
                      <label htmlFor={`evening-${c.id}`} className="text-xs font-semibold text-slate-500 mb-1 block">🌙 {t('evening')} (L)</label>
                      <input
                        id={`evening-${c.id}`}
                        type="number"
                        step="0.25"
                        min="0"
                        value={draft.evening}
                        onFocus={() => setActiveSlot({ customerId: c.id, slot: 'evening' })}
                        onClick={() => setActiveSlot({ customerId: c.id, slot: 'evening' })}
                        onChange={(e) => setDrafts((prev) => ({ ...prev, [c.id]: { ...prev[c.id], evening: e.target.value } }))}
                        className={`w-full h-12 px-3 rounded-xl border-2 text-base font-bold text-center outline-none transition-colors ${
                          isEveningSelected
                            ? 'border-blue-500 bg-white ring-2 ring-blue-100'
                            : 'border-slate-200 bg-slate-50 focus:border-blue-500 focus:bg-white'
                        }`}
                      />
                    </div>
                  </div>

                  {activeSlot?.customerId === c.id && (
                    <div className="flex items-center gap-2 mb-3 bg-blue-50/70 border border-blue-100 rounded-xl p-2">
                      <span className="text-xs font-semibold text-blue-700 px-1.5">
                        {activeSlot.slot === 'morning' ? `☀️ ${t('morning')}` : `🌙 ${t('evening')}`}
                      </span>
                      <button
                        type="button"
                        id={`dec-${c.id}`}
                        onClick={() => adjustQty(c.id, activeSlot.slot, -0.25)}
                        aria-label="Decrease by 0.25 L"
                        className="flex-1 h-10 rounded-lg bg-white border border-blue-200 text-blue-700 font-bold text-lg flex items-center justify-center tap-scale active:bg-blue-100"
                      >
                        −
                      </button>
                      <span className="text-xs font-semibold text-slate-500 px-1">0.25 L</span>
                      <button
                        type="button"
                        id={`inc-${c.id}`}
                        onClick={() => adjustQty(c.id, activeSlot.slot, 0.25)}
                        aria-label="Increase by 0.25 L"
                        className="flex-1 h-10 rounded-lg bg-blue-600 text-white font-bold text-lg flex items-center justify-center tap-scale active:bg-blue-700"
                      >
                        +
                      </button>
                    </div>
                  )}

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
