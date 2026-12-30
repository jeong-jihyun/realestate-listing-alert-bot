"use client";
import { useSyncExternalStore } from "react";
import { setSaved, syncSaved } from "@/app/actions";
// 저장한 집과 확인 목록은 이 기기에 두고, 로그인하면 저장한 집을 계정과 맞춥니다.
const KEY = "structure-first:v1";
type Data = { saved: string[]; checks: Record<string, boolean>; synced?: boolean };
const empty: Data = { saved: [], checks: {} };
let cache: Data | null = null;
const subs = new Set<() => void>();
function read(): Data {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = { saved: Array.isArray(v?.saved) ? v.saved.filter((x: unknown) => typeof x === "string") : [], checks: v?.checks && typeof v.checks === "object" ? v.checks : {}, synced: v?.synced === true };
  } catch { cache = empty; }
  return cache;
}
function write(d: Data) { cache = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 저장 공간을 쓸 수 없으면 화면에서만 유지 */ } subs.forEach((f) => f()); }
if (typeof window !== "undefined") addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; subs.forEach((f) => f()); } });
export const loggedIn = () => typeof document !== "undefined" && /(?:^|; )sf_in=1/.test(document.cookie);
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => empty);
export const toggleSaved = (id: string) => { const d = read(), on = !d.saved.includes(id); write({ ...d, saved: on ? [id, ...d.saved] : d.saved.filter((x) => x !== id) }); if (loggedIn()) void setSaved(id, on).catch(() => {}); };
export const setCheck = (k: string, v: boolean) => { const d = read(); write({ ...d, checks: { ...d.checks, [k]: v } }); };
export const clearChecks = (prefix: string) => { const d = read(); write({ ...d, checks: Object.fromEntries(Object.entries(d.checks).filter(([k]) => !k.startsWith(prefix))) }); };
/** 처음 로그인하면 기기에 있던 집을 계정에 더하고, 그 뒤로는 계정의 목록을 따릅니다. 로그아웃하면 기기에서 지웁니다. */
export async function sync() {
  const d = read(); if (!loggedIn()) { if (d.synced) write({ ...d, saved: [], synced: false }); return; }
  const l = await syncSaved(d.synced ? [] : d.saved).catch(() => null); if (l) write({ ...read(), saved: l, synced: true });
}
