// 마이홈포털(국토교통부) 공공임대 모집공고를 앱에서 쓰는 모양으로 바꿉니다.
// 빈칸이나 0은 짐작해서 채우지 않고 비워 둡니다. 화면에서는 '원문 확인'으로 보입니다.
export type Place = { name: string; sido: string; sigungu: string; addr: string; units: number | null; deposit: number | null; rent: number | null; heat: string };
export type Notice = { id: string; name: string; org: string; type: string; house: string; fixed: boolean; posted: string; begin: string; end: string; result: string; ask: string; url: string; origin: string; places: Place[] };
export type State = "접수 중" | "접수 예정" | "마감" | "일정 확인";
export type Card = Pick<Notice, "id" | "name" | "org" | "type" | "begin" | "end"> & { regions: string[]; where: string; units: number | null; deposit: number | null; rent: number | null };

const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim() : "");
const num = (v: unknown) => { const n = Number(str(v).replace(/,/g, "")); return str(v) && Number.isFinite(n) && n > 0 ? n : null; };
export const day = (v: unknown) => {
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(str(v).replace(/[.\-]/g, "")); if (!m || m[1] === "9999") return "";
  const s = `${m[1]}-${m[2]}-${m[3]}`, d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(+d) && d.toISOString().slice(0, 10) === s ? s : "";
};
const link = (v: unknown) => { try { const u = new URL(str(v)); return u.protocol === "https:" || u.protocol === "http:" ? u.href : ""; } catch { return ""; } };

/** 응답 한 쪽에서 목록과 전체 건수를 꺼냅니다. 정상 응답이 아니면 오류를 냅니다. */
export function readPage(json: unknown): { items: Record<string, unknown>[]; total: number } {
  const r = (json as { response?: { header?: { resultCode?: unknown }; body?: { totalCount?: unknown; item?: unknown; items?: unknown } } })?.response;
  if (!r?.body || str(r.header?.resultCode) !== "00") throw new Error("bad-response");
  const box = r.body.item ?? (r.body.items as { item?: unknown } | undefined)?.item ?? r.body.items ?? [];
  const items = (Array.isArray(box) ? box : box ? [box] : []).filter((x): x is Record<string, unknown> => !!x && typeof x === "object");
  return { items, total: num(r.body.totalCount) ?? items.length };
}

/** 같은 공고의 여러 단지·지역을 한 건으로 묶고, 정정공고가 나온 옛 공고는 뺍니다. */
export function group(items: Record<string, unknown>[]): Notice[] {
  const map = new Map<string, Notice>(), old = new Set<string>();
  for (const x of items) {
    const id = str(x.pblancId), name = str(x.pblancNm); if (!/^\d+$/.test(id) || !name) continue;
    const before = str(x.beforePblancId); if (before && before !== id) old.add(before);
    let n = map.get(id);
    if (!n) map.set(id, n = { id, name, org: str(x.suplyInsttNm), type: str(x.suplyTyNm), house: str(x.houseTyNm), fixed: str(x.sttusNm).includes("정정"), posted: day(x.rcritPblancDe), begin: day(x.beginDe), end: day(x.endDe), result: day(x.przwnerPresnatnDe), ask: str(x.refrnc), url: link(x.pcUrl), origin: link(x.url), places: [] });
    const p: Place = { name: str(x.hsmpNm), sido: str(x.brtcNm), sigungu: str(x.signguNm), addr: str(x.fullAdres), units: num(x.sumSuplyCo), deposit: num(x.rentGtn), rent: num(x.mtRntchrg), heat: str(x.heatMthdNm) };
    if (!n.places.some((q) => JSON.stringify(q) === JSON.stringify(p))) n.places.push(p);
  }
  return [...map.values()].filter((n) => !old.has(n.id));
}

const SHORT: Record<string, string> = { 충청북도: "충북", 충청남도: "충남", 전라북도: "전북", 전라남도: "전남", 경상북도: "경북", 경상남도: "경남", 전남광주통합특별시: "전남광주" };
export const region = (s: string) => SHORT[s] ?? s.replace(/(특별자치도|특별자치시|특별시|광역시|도)$/, "");
export const today = (now = new Date()) => new Date(+now + 9 * 36e5).toISOString().slice(0, 10);
export const left = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 864e5);
export function state(n: Pick<Notice, "begin" | "end">, t: string): State {
  if (n.end && t > n.end) return "마감";
  if (n.begin && t < n.begin) return "접수 예정";
  return n.begin && n.end ? "접수 중" : "일정 확인";
}
/** 카드 왼쪽에 크게 보일 글자 */
export function due(n: Pick<Notice, "begin" | "end">, t: string): [string, string] {
  const s = state(n, t);
  if (s === "접수 중") { const d = left(t, n.end); return [d === 0 ? "오늘" : `${d}일`, d === 0 ? "마감" : "남음"]; }
  if (s === "접수 예정") { const d = left(t, n.begin); return [`${d}일`, "뒤 시작"]; }
  return s === "마감" ? ["마감", ""] : ["확인", "일정"];
}
const least = (l: (number | null)[]) => { const v = l.filter((x): x is number => x !== null); return v.length ? Math.min(...v) : null; };
export function card(n: Notice): Card {
  const p = n.places, spots = [...new Set(p.map((x) => [region(x.sido), x.sigungu].filter(Boolean).join(" ")).filter(Boolean))], counts = p.map((x) => x.units);
  return { id: n.id, name: n.name, org: n.org, type: n.type, begin: n.begin, end: n.end, regions: [...new Set(p.map((x) => region(x.sido)).filter(Boolean))], where: new Set(p.map((x) => x.sido).filter(Boolean)).size > 15 ? "전국" : spots.length > 2 ? `${spots.slice(0, 2).join(", ")} 외 ${spots.length - 2}곳` : spots.join(", "), units: counts.length && counts.every((x) => x !== null) ? counts.reduce<number>((a, b) => a + b!, 0) : null, deposit: least(p.map((x) => x.deposit)), rent: least(p.map((x) => x.rent)) };
}
const rank: Record<State, number> = { "접수 중": 0, "접수 예정": 1, "일정 확인": 2, 마감: 3 };
/** 접수 중(마감 임박 순) → 접수 예정(시작 빠른 순) → 일정 확인. 마감된 공고는 뺍니다. */
export function openList<T extends Pick<Notice, "id" | "begin" | "end">>(l: T[], t: string): T[] {
  return l.filter((n) => state(n, t) !== "마감").sort((a, b) => { const x = state(a, t), y = state(b, t); return rank[x] - rank[y] || (x === "접수 중" ? a.end.localeCompare(b.end) : a.begin.localeCompare(b.begin)) || Number(b.id) - Number(a.id); });
}
/** 원 단위 금액을 읽기 쉽게 */
export function money(v: number | null): string {
  if (v === null) return "원문 확인";
  if (v < 1000000) return `${v.toLocaleString("ko-KR")}원`;
  const m = Math.round(v / 10000), e = Math.floor(m / 10000), r = m % 10000;
  return `${v % 10000 ? "약 " : ""}${[e ? `${e}억` : "", r ? r.toLocaleString("ko-KR") : ""].filter(Boolean).join(" ")}${r ? "만원" : "원"}`;
}
export const dayText = (s: string) => { if (!s) return "원문 확인"; const [y, m, d] = s.split("-").map(Number); return `${y}년 ${m}월 ${d}일`; };
