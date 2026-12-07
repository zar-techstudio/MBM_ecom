"use client";

import { useEffect, useState } from "react";
import type { ProductCard, Settings } from "./catalogue";
import { api, type Order, type Points } from "./account";

/*
 * Orders and points for the account pages, read once and shared, so moving between the dashboard
 * and its pages doesn't load them again. A fresh read happens after a minute or on sign-in.
 */
const cache = new Map<string, { at: number; promise: Promise<unknown> }>();
const FRESH_MS = 60_000;

function read(action: string) {
  const hit = cache.get(action);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.promise;
  const promise = api<unknown>(action).catch(() => null);
  cache.set(action, { at: Date.now(), promise });
  return promise;
}

/** Forget what was read (after signing out or in). */
export function clearAccountData() {
  cache.clear();
}

function useRead<T>(action: string, signed: boolean) {
  const [value, setValue] = useState<T | null | undefined>(undefined);
  useEffect(() => {
    if (!signed) return;
    let live = true;
    void read(action).then((v) => live && setValue(v as T | null));
    return () => {
      live = false;
    };
  }, [action, signed]);
  return value; // undefined while loading, null when it could not be read
}

export const useOrders = (signed: boolean) => useRead<Order[]>("orders", signed);
export const usePoints = (signed: boolean) => useRead<Points>("points", signed);
export const useRules = (signed: boolean) => useRead<Settings>("settings", signed);
export const useGoldEarly = (signed: boolean) => useRead<{ tier: string; items: ProductCard[] }>("gold-early", signed);

/** A showroom bill as the points history knows it: bill number, date and points earned. */
export type ShowroomBill = { bill: string; at: string; points: number };

export function showroomBills(p: Points | null | undefined): ShowroomBill[] {
  if (!p) return [];
  const seen = new Map<string, ShowroomBill>();
  for (const h of p.history) {
    if (!h.bill || h.order) continue;
    const b = seen.get(h.bill);
    if (b) b.points += h.points;
    else seen.set(h.bill, { bill: h.bill, at: h.at, points: h.points });
  }
  return [...seen.values()].sort((a, b) => b.at.localeCompare(a.at));
}
