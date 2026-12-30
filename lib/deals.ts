// 국토교통부 전월세 실거래가를 동네별로 정리합니다. 화면과 자동 작업이 함께 씁니다.
export const KINDS = ["아파트", "빌라", "단독·다가구", "오피스텔", "전체"] as const;
export const BANDS = ["33㎡ 이하", "33~60㎡", "60~85㎡", "85㎡ 넘음"] as const;
export const ALL = 4, JEONSE_LIKE = 240, FEW_NOW = 100, FEW_PREV = 50, MIN = 5; // 거래가 5건보다 적으면 중간값을 보여 주지 않습니다
export type Deal = { dong: string; sqm: number; deposit: number; rent: number; renew: boolean };
/** 종류, 크기, 전세 건수, 전세 중간값, 월세 건수, 월세 보증금 중간값, 월세 중간값 (만원) */
export type Row = [kind: number, band: number, jn: number, jm: number, rn: number, rd: number, rm: number];
export type Dong = { n: string; c: number; p: number; r: Row[] };
export type Region = { code: string; at: string; now: string[]; prev: string[]; dongs: Dong[] };
export type Trend = { at: string | null; now: string[]; prev: string[]; list: [code: string, dong: string, now: number, prev: number][] };

const tag = (x: string, t: string) => (new RegExp(`<${t}>([^<]*)</${t}>`).exec(x)?.[1] ?? "").trim();
const num = (s: string) => { const n = Number(s.replace(/,/g, "")); return s && Number.isFinite(n) ? n : null; };
/** '성수동2가'는 '성수동', '삼향읍 남악리'는 '삼향읍'으로 묶습니다 */
export const dongName = (s: string) => { const a = s.trim().split(/\s+/)[0] ?? ""; return a.replace(/\d+가$/, "") || a; };
export function readDeals(xml: string): { deals: Deal[]; total: number; rows: number } {
  const code = tag(xml, "resultCode"); if (code !== "000" && code !== "00") throw new Error("bad-response");
  const items = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [], deals: Deal[] = [];
  for (const x of items) {
    const dong = dongName(tag(x, "umdNm")), sqm = num(tag(x, "excluUseAr")) ?? num(tag(x, "totalFloorAr")), deposit = num(tag(x, "deposit")), rent = num(tag(x, "monthlyRent")) ?? 0;
    if (dong && sqm && sqm > 0 && deposit !== null && deposit + rent > 0) deals.push({ dong, sqm, deposit, rent, renew: tag(x, "contractType") === "갱신" });
  }
  return { deals, total: num(tag(xml, "totalCount")) ?? items.length, rows: items.length };
}
export const band = (s: number) => (s <= 33 ? 0 : s <= 60 ? 1 : s <= 85 ? 2 : 3);
export const median = (l: number[]) => { const a = [...l].sort((x, y) => x - y), m = a.length >> 1; return a.length ? (a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2)) : 0; };
/** 신고 기한(계약 뒤 30일)이 모두 지난 최근 석 달과 작년 같은 석 달 */
export function months(today: string): { now: string[]; prev: string[] } {
  const [y, m, d] = today.split("-").map(Number), t = Date.UTC(y, m - 1, d); let k = 0;
  while (Date.UTC(y, m - 1 - k, 0) + 30 * 864e5 > t) k++;
  const f = (i: number, back: number) => { const x = new Date(Date.UTC(y - back, m - 2 - k - i, 1)); return `${x.getUTCFullYear()}${String(x.getUTCMonth() + 1).padStart(2, "0")}`; };
  return { now: [2, 1, 0].map((i) => f(i, 0)), prev: [2, 1, 0].map((i) => f(i, 1)) };
}
/** 가격은 새 계약만(갱신 제외), 월세는 보증금이 월세의 240배를 넘는 '준전세'를 빼고 계산합니다 */
export function summarize(now: Deal[][], prev: Deal[][]): Dong[] {
  const map = new Map<string, { c: number; p: number; g: Map<string, { j: number[]; d: number[]; r: number[] }> }>();
  const at = (n: string) => { let v = map.get(n); if (!v) map.set(n, (v = { c: 0, p: 0, g: new Map() })); return v; };
  now.forEach((l, kind) => l.forEach((x) => {
    const v = at(x.dong); v.c++; if (x.renew) return;
    for (const k of [kind, ALL]) { const key = `${k}.${band(x.sqm)}`; let g = v.g.get(key); if (!g) v.g.set(key, (g = { j: [], d: [], r: [] })); if (!x.rent) g.j.push(x.deposit); else if (x.deposit <= x.rent * JEONSE_LIKE) { g.d.push(x.deposit); g.r.push(x.rent); } }
  }));
  prev.forEach((l) => l.forEach((x) => { at(x.dong).p++; }));
  return [...map].map(([n, v]) => ({ n, c: v.c, p: v.p, r: [...v.g].map(([key, g]): Row => { const [k, b] = key.split(".").map(Number), j = g.j.length >= MIN, r = g.r.length >= MIN; return [k, b, g.j.length, j ? median(g.j) : 0, g.r.length, r ? median(g.d) : 0, r ? median(g.r) : 0]; }).filter((x) => x[2] >= MIN || x[4] >= MIN).sort((a, b) => a[0] - b[0] || a[1] - b[1]) })).filter((x) => x.c + x.p > 0).sort((a, b) => b.c - a.c || a.n.localeCompare(b.n, "ko"));
}
/** 뜨는 동네 후보: 계약이 충분히 있고 작년보다 늘어난 곳 */
export const rising = (d: Dong) => d.c >= FEW_NOW && d.p >= FEW_PREV && d.c > d.p;
export const growth = (now: number, prev: number) => Math.round((now / prev - 1) * 100);
export const pick = (d: Dong | undefined, kind: number, b: number) => d?.r.find((x) => x[0] === kind && x[1] === b);
export const monthText = (l: string[]) => { if (!l.length) return ""; const f = (s: string) => `${s.slice(0, 4)}년 ${Number(s.slice(4))}월`, a = l[0], z = l[l.length - 1]; return a.slice(0, 4) === z.slice(0, 4) ? `${f(a)}~${Number(z.slice(4))}월` : `${f(a)}~${f(z)}`; };
