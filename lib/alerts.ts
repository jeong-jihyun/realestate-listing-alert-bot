import type { Listing } from "./listing.ts";
import { region, type Notice } from "./notices.ts";
import { regionOf, sidos } from "./regions.ts";
import { price, won } from "./calc.ts";
// 알림 규칙. 화면과 서버가 같이 씁니다.
export const KINDS = [["home", "조건에 맞는 새 집", "바로 보냅니다. 밤 9시부터 아침 8시 사이에는 아침에 보냅니다."], ["price", "저장한 집의 가격이 바뀜", "바로 보냅니다. 밤 시간은 위와 같습니다."], ["talk", "문의와 답장", "밤에도 바로 보냅니다."], ["notice", "내 지역의 새 공공임대 공고", "내 조건에 적은 지역의 공고를 하루 한 번, 아침 8시대에 모아 보냅니다."]] as const;
export type Kind = (typeof KINDS)[number][0];
export const LABEL: Record<Kind, string> = { home: "새 집", price: "가격 바뀜", talk: "문의", notice: "공공임대" };
export const MAX_RULES = 5;
/** area: 시도 이름 전체 또는 시군구 코드 다섯 자리 */
export type Rule = { area: string; deal: "전세" | "월세"; deposit: number; rent: number; rooms: number; lift: boolean; pet: boolean };
export const newRule: Rule = { area: "서울특별시", deal: "월세", deposit: 10000, rent: 90, rooms: 0, lift: false, pet: false };
export const DEPOSITS = { 전세: [5000, 10000, 15000, 20000, 30000, 40000, 50000, 70000, 100000], 월세: [300, 500, 1000, 2000, 3000, 5000, 10000, 20000] }, RENTS = [40, 50, 60, 70, 80, 90, 100, 120, 150, 200];
const near = (l: number[], v: unknown) => (l.includes(Number(v)) ? Number(v) : l[Math.floor(l.length / 2)]);
export function cleanRule(x: unknown): Rule {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>, deal = o.deal === "전세" ? "전세" : "월세", a = String(o.area ?? "");
  return { area: Object.hasOwn(sidos, a) || regionOf(a) ? a : newRule.area, deal, deposit: near(DEPOSITS[deal], o.deposit), rent: deal === "월세" ? near(RENTS, o.rent) : 0, rooms: [0, 1, 2, 3].includes(Number(o.rooms)) ? Number(o.rooms) : 0, lift: o.lift === true, pet: o.pet === true };
}
export const areaName = (a: string) => { const r = regionOf(a); return r ? (r.name === r.sido ? region(r.sido) : `${region(r.sido)} ${r.name}`) : `${region(a)} 전체`; };
export const ruleName = (r: Rule) => `${areaName(r.area)} ${r.deal} ${r.deal === "월세" ? `${r.rent}만원` : won(r.deposit)} 이하`;
export const ruleText = (r: Rule) => [r.deal === "월세" ? `보증금 ${won(r.deposit)} 이하` : "", r.rooms ? `방 ${r.rooms}개 이상` : "", r.lift ? "승강기" : "", r.pet ? "반려동물 가능" : ""].filter(Boolean).join(" · ") || "다른 조건 없음";
export type Fit = { code: string; deal: string; deposit: number; rent: number; rooms: number; lift: boolean; pet: boolean };
export const fitOf = (d: Listing): Fit => ({ code: d.code, deal: d.deal, deposit: d.deposit ?? 0, rent: d.rent ?? 0, rooms: Math.max(1, d.rooms ?? 1), lift: d.lift, pet: d.pet === "가능" });
export const inArea = (area: string, code: string) => area === code || regionOf(code)?.sido === area;
export const matches = (r: Rule, h: Fit) => inArea(r.area, h.code) && h.deal === r.deal && h.deposit <= r.deposit && (r.deal === "전세" || h.rent <= r.rent) && h.rooms >= r.rooms && (!r.lift || h.lift) && (!r.pet || h.pet);
/** 공고의 단지 가운데 하나라도 그 지역이면 맞는 공고입니다 */
export const noticeIn = (area: string, n: Pick<Notice, "places">) => { const r = regionOf(area), sido = region(r?.sido ?? area); return n.places.some((p) => region(p.sido) === sido && (!r || r.name === r.sido || !p.sigungu || r.name.startsWith(p.sigungu) || p.sigungu.startsWith(r.name))); };
/** 밤 9시부터 아침 8시(한국 시각)에 생긴 집 알림은 아침 8시로 미룹니다. 문의는 미루지 않습니다. */
export function sendAt(kind: Kind, now = new Date()): Date {
  const k = new Date(+now + 9 * 36e5), h = k.getUTCHours(); if (kind === "talk" || (h >= 8 && h < 21)) return now;
  return new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + (h >= 21 ? 1 : 0), 8) - 9 * 36e5);
}
export type Price = { deal: string; deposit: number; rent: number };
export const priceOf = (d: Pick<Listing, "deal" | "deposit" | "rent">): Price => ({ deal: d.deal, deposit: d.deposit ?? 0, rent: d.rent ?? 0 });
/** 가격이 바뀌었으면 '예전 → 지금' 글을, 아니면 null */
export const priceChange = (a: Price | null, b: Price) => (!a || (a.deal === b.deal && a.deposit === b.deposit && a.rent === b.rent) ? null : `${price(a.deposit, a.rent)} → ${price(b.deposit, b.rent)}`.replace(/\u00a0/g, " "));
