'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { Plus, Search, ChevronRight, Phone, Home as HomeIcon, GripVertical } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useTranslation } from '@/lib/i18n/useTranslation';
import { getCustomers, getEntryCustomerOrder, saveEntryCustomerOrder } from '@/lib/firestore';
import {
  getCachedCustomerOrder,
  setCachedCustomerOrder,
  sortCustomersByOrder,
} from '@/lib/customerOrder';
import type { Customer } from '@/lib/types';

type Filter = 'all' | 'active' | 'inactive';

export default function CustomersPage() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('active');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  const customersRef = useRef<Customer[]>([]);
  useEffect(() => {
    customersRef.current = customers;
  }, [customers]);

  const filteredRef = useRef<Customer[]>([]);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const justDraggedRef = useRef(false);
  const dragStateRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    timer: ReturnType<typeof setTimeout> | null;
    active: boolean;
    initialOrder: string[];
  } | null>(null);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getCustomers(user.tenantId),
      getEntryCustomerOrder(user.tenantId).catch(() => [] as string[]),
    ]).then(([data, remoteOrder]) => {
      const savedOrder = remoteOrder.length ? remoteOrder : getCachedCustomerOrder(user.tenantId);
      setCustomers(sortCustomersByOrder(data, savedOrder));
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

  useEffect(() => {
    filteredRef.current = filtered;
  }, [filtered]);

  const persistOrder = useCallback(
    async (orderedIds: string[]) => {
      if (!user) return;
      setCachedCustomerOrder(user.tenantId, orderedIds);
      try {
        await saveEntryCustomerOrder(user.tenantId, orderedIds);
      } catch (err) {
        console.error(err);
      }
    },
    [user]
  );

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

      const visibleList = filteredRef.current;
      const currentVisibleIndex = visibleList.findIndex((c) => c.id === drag.id);
      if (currentVisibleIndex === -1) return;

      let targetVisibleIndex = currentVisibleIndex;
      for (let i = 0; i < visibleList.length; i++) {
        const itemEl = itemRefs.current[visibleList[i].id];
        if (!itemEl) continue;
        const rect = itemEl.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if (i < currentVisibleIndex && e.clientY < midY) {
          targetVisibleIndex = i;
          break;
        }
        if (i > currentVisibleIndex && e.clientY > midY) {
          targetVisibleIndex = i;
        }
      }

      if (targetVisibleIndex !== currentVisibleIndex) {
        const reorderedVisible = [...visibleList];
        const [moved] = reorderedVisible.splice(currentVisibleIndex, 1);
        reorderedVisible.splice(targetVisibleIndex, 0, moved);

        const visibleIds = new Set(visibleList.map((c) => c.id));
        let vIdx = 0;
        const nextAll = customersRef.current.map((c) =>
          visibleIds.has(c.id) ? reorderedVisible[vIdx++] : c
        );

        filteredRef.current = reorderedVisible;
        customersRef.current = nextAll;
        setCustomers(nextAll);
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
        justDraggedRef.current = true;
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 100);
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
            {filtered.map((c) => {
              const isDragging = draggingId === c.id;
              return (
              <Link
                key={c.id}
                href={`/customers/${c.id}`}
                id={`customer-${c.id}`}
                draggable={false}
                ref={(el) => { itemRefs.current[c.id] = el; }}
                onPointerDown={(e) => startHoldToDrag(e, c.id)}
                onClick={(e) => {
                  if (justDraggedRef.current) {
                    e.preventDefault();
                    e.stopPropagation();
                  }
                }}
                className={`card p-4 flex items-center gap-3 transition-transform ${
                  isDragging
                    ? 'scale-[1.02] shadow-lg ring-2 ring-blue-500 bg-blue-50/40 z-20 relative select-none'
                    : 'tap-scale active:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  aria-label="Hold and drag to reorder"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    startHoldToDrag(e, c.id, true);
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  className="p-1 -ml-1 text-slate-400 hover:text-slate-600 cursor-grab active:cursor-grabbing touch-none shrink-0"
                >
                  <GripVertical size={18} />
                </button>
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
              );
            })}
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
