"use client";
import { useSyncExternalStore } from "react";
// 1단계에서는 저장한 집과 확인 목록을 이 기기에만 보관합니다. 로그인 단계에서 계정으로 옮깁니다.
const KEY = "structure-first:v1";
type Data = { saved: string[]; checks: Record<string, boolean> };
const empty: Data = { saved: [], checks: {} };
let cache: Data | null = null;
const subs = new Set<() => void>();
function read(): Data {
  if (cache) return cache;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = { saved: Array.isArray(v?.saved) ? v.saved.filter((x: unknown) => typeof x === "string") : [], checks: v?.checks && typeof v.checks === "object" ? v.checks : {} };
  } catch { cache = empty; }
  return cache;
}
function write(d: Data) { cache = d; try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* 저장 공간을 쓸 수 없으면 화면에서만 유지 */ } subs.forEach((f) => f()); }
if (typeof window !== "undefined") addEventListener("storage", (e) => { if (e.key === KEY) { cache = null; subs.forEach((f) => f()); } });
export const useStore = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, read, () => empty);
export const toggleSaved = (id: string) => { const d = read(); write({ ...d, saved: d.saved.includes(id) ? d.saved.filter((x) => x !== id) : [...d.saved, id] }); };
export const setCheck = (k: string, v: boolean) => { const d = read(); write({ ...d, checks: { ...d.checks, [k]: v } }); };
export const clearChecks = (prefix: string) => { const d = read(); write({ ...d, checks: Object.fromEntries(Object.entries(d.checks).filter(([k]) => !k.startsWith(prefix))) }); };
