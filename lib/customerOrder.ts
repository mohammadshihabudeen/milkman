import type { Customer } from './types';

const ORDER_STORAGE_KEY_PREFIX = 'milkman-entry-order-';

export function getCachedCustomerOrder(tenantId: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${ORDER_STORAGE_KEY_PREFIX}${tenantId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function setCachedCustomerOrder(tenantId: string, order: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`${ORDER_STORAGE_KEY_PREFIX}${tenantId}`, JSON.stringify(order));
  } catch {
    // ignore storage errors
  }
}

export function sortCustomersByOrder(list: Customer[], order: string[]): Customer[] {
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
