"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { CartLine } from "../commerce";
import { useStore } from "./store-context";

/**
 * The cart lives in localStorage (one per store) and is shared by every
 * component through useSyncExternalStore; other tabs update via the
 * "storage" event.
 */
const listeners = new Set<() => void>();
const snapshots = new Map<string, { raw: string | null; lines: CartLine[] }>();
const EMPTY: CartLine[] = [];

const keyOf = (slug: string) => `akaar-cart:${slug}`;

function read(key: string): CartLine[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    return EMPTY;
  }
  const cached = snapshots.get(key);
  if (cached && cached.raw === raw) return cached.lines;
  let lines: CartLine[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    lines = Array.isArray(parsed) ? (parsed as CartLine[]).filter((l) => l && typeof l.variantId === "number" && l.quantity > 0) : EMPTY;
  } catch {
    lines = EMPTY;
  }
  snapshots.set(key, { raw, lines });
  return lines;
}

function write(key: string, lines: CartLine[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(lines));
  } catch {
    /* storage full or blocked: the cart just won't persist */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => e.key?.startsWith("akaar-cart:") && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const { slug } = useStore();
  const key = keyOf(slug);
  const lines = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);

  const add = useCallback(
    (line: CartLine) => {
      const current = read(key);
      const existing = current.find((l) => l.variantId === line.variantId);
      const max = line.stock > 0 ? line.stock : 99;
      const next = existing
        ? current.map((l) => (l.variantId === line.variantId ? { ...l, quantity: Math.min(max, l.quantity + line.quantity) } : l))
        : [...current, { ...line, quantity: Math.min(max, line.quantity) }];
      write(key, next);
    },
    [key],
  );

  const setQuantity = useCallback(
    (variantId: number, quantity: number) => {
      const next = read(key)
        .map((l) => (l.variantId === variantId ? { ...l, quantity: Math.max(0, Math.min(l.stock > 0 ? l.stock : 99, quantity)) } : l))
        .filter((l) => l.quantity > 0);
      write(key, next);
    },
    [key],
  );

  const remove = useCallback((variantId: number) => write(key, read(key).filter((l) => l.variantId !== variantId)), [key]);
  const clear = useCallback(() => write(key, []), [key]);

  return useMemo(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.quantity, 0),
      subtotal: lines.reduce((n, l) => n + l.price * l.quantity, 0),
      add,
      setQuantity,
      remove,
      clear,
    }),
    [lines, add, setQuantity, remove, clear],
  );
}
