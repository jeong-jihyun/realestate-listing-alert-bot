import { regionOf } from "./regions.ts";
// 집 올리기 규칙. 국토교통부 '부동산등의 직거래 관련 표시·광고 명시사항 세부기준' 제정안(2026-12-24 예고)과 중개대상물 표시·광고 명시사항을 기준으로 했습니다.
// 고시가 확정되면 다시 맞춰야 합니다.
export const HOUSE = ["아파트", "빌라", "단독·다가구", "오피스텔"] as const;
export const SLOTS: [string, string][] = [["거실", "창이 보이는 쪽을 향해"], ["침실", "문 앞에서 대각선으로"], ["주방", "싱크대와 환풍기까지"], ["욕실", "불을 켜고 문밖에서"], ["창밖", "창을 연 채로"], ["평면도", "도면이나 손그림도 좋아요"]];
export const DOC = 90, MIN_PHOTOS = 3;
export const STATUS: Record<string, [string, string]> = { draft: ["작성 중", "아직 보내지 않았습니다."], review: ["확인 중", "운영자가 내용을 확인하고 있습니다."], hold: ["본인인증 대기", "서류 확인이 끝났습니다. 휴대폰 본인인증을 마치면 공개됩니다."], live: ["공개 중", "집 찾기에 나오고 있습니다."], rejected: ["고쳐 주세요", "아래 내용을 고친 뒤 다시 보내 주세요."], done: ["거래 완료", "더는 공개되지 않습니다."] };
export type Listing = {
  who: "owner" | "agent"; kind: number; code: string; dong: string; jibun: string; road: string; hideJibun: boolean; bldg: string; floor: string; floors: string; sqm: number | null; rooms: number | null; baths: number | null;
  deal: "전세" | "월세"; deposit: number | null; rent: number | null; upkeep: number | null; upkeepNote: string; moveIn: string; face: string; built: string; lift: boolean; park: string; pet: string; state: string; clear: boolean; hook: string; body: string;
  office: string; officeAddr: string; reg: string; rep: string; tel: string;
};
export const STATES = ["해당 없음", "미등기 건물", "위반 건축물"], FACES = ["남향", "남동향", "남서향", "동향", "서향", "북동향", "북서향", "북향"];
export const blank: Listing = { who: "owner", kind: 1, code: "11440", dong: "", jibun: "", road: "", hideJibun: false, bldg: "", floor: "", floors: "", sqm: null, rooms: null, baths: null, deal: "전세", deposit: null, rent: null, upkeep: null, upkeepNote: "", moveIn: "", face: "남향", built: "", lift: false, park: "", pet: "협의", state: STATES[0], clear: false, hook: "", body: "", office: "", officeAddr: "", reg: "", rep: "", tel: "" };
const txt = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, " ").trim().slice(0, n) : "");
const int = (v: unknown, max: number, dec = false) => { const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN; return Number.isFinite(n) && n >= 0 && n <= max ? (dec ? Math.round(n * 100) / 100 : Math.round(n)) : null; };
/** 브라우저가 보낸 값을 믿지 않고 모양을 다시 맞춥니다 */
export function clean(x: unknown): Listing {
  const o = (x && typeof x === "object" ? x : {}) as Record<string, unknown>, one = <T extends string>(v: unknown, l: readonly T[]): T => (l.includes(v as T) ? (v as T) : l[0]);
  const deal = one(o.deal, ["전세", "월세"] as const), kind = [0, 1, 2, 3].includes(o.kind as number) ? (o.kind as number) : 1;
  return { who: one(o.who, ["owner", "agent"] as const), kind, code: regionOf(txt(o.code, 5)) ? txt(o.code, 5) : blank.code, dong: txt(o.dong, 20) === HELP ? "" : txt(o.dong, 20), jibun: txt(o.jibun, 20), road: txt(o.road, 80), hideJibun: kind === 2 && o.hideJibun === true, bldg: txt(o.bldg, 20), floor: txt(o.floor, 6), floors: txt(o.floors, 4), sqm: int(o.sqm, 2000, true), rooms: int(o.rooms, 30), baths: int(o.baths, 20), deal, deposit: int(o.deposit, 10000000), rent: deal === "월세" ? int(o.rent, 100000) : 0, upkeep: int(o.upkeep, 10000), upkeepNote: txt(o.upkeepNote, 80), moveIn: txt(o.moveIn, 20), face: one(o.face, FACES), built: txt(o.built, 10), lift: o.lift === true, park: txt(o.park, 20), pet: one(o.pet, ["협의", "가능", "불가"]), state: one(o.state, STATES), clear: o.clear === true, hook: txt(o.hook, 40), body: txt(o.body, 1500), office: txt(o.office, 40), officeAddr: txt(o.officeAddr, 80), reg: txt(o.reg, 30), rep: txt(o.rep, 20), tel: txt(o.tel, 20) };
}
/** 검토를 요청하기 전에 채워야 할 것. 빈 목록이면 보낼 수 있습니다. */
export function missing(d: Listing, photos: number, doc: boolean): string[] {
  const m: string[] = [], add = (bad: boolean, t: string) => { if (bad) m.push(t); };
  add(photos < MIN_PHOTOS, `사진 ${MIN_PHOTOS}장 이상 (지금 ${photos}장)`); add(!d.dong, "동 이름"); add(!/^산?\s?\d+(-\d+)?$/.test(d.jibun), "지번 (예: 123-45)"); add((d.kind === 0) && !d.bldg, "동 (예: 101동)");
  add(d.kind === 2 ? !!d.floor && !/^(지하\s?)?\d{1,3}$/.test(d.floor) : !/^((지하\s?)?\d{1,3}|저|중|고)$/.test(d.floor), "층 (숫자 또는 저·중·고)"); add(!/^\d{1,3}$/.test(d.floors), "건물 전체 층수"); add(!d.sqm, "전용면적"); add(d.rooms === null, "방 수"); add(d.baths === null, "욕실 수");
  add(d.deposit === null || (d.deal === "전세" && !d.deposit), d.deal === "전세" ? "전세금" : "보증금"); add(d.deal === "월세" && !d.rent, "월세"); add(d.upkeep === null, "관리비 (없으면 0)"); add(!/^(즉시 입주|20\d\d년 (1[0-2]|[1-9])월 (초|중|하)순)$/.test(d.moveIn), "입주 가능 시기"); add(!/^(19|20)\d\d$/.test(d.built), "지은 해 (네 자리)"); add(!d.hook, "한 줄 소개"); add(!d.clear, "압류·가처분 등으로 막힌 집이 아니라는 확인");
  if (d.who === "agent") { add(!d.office, "중개사무소 이름"); add(!d.officeAddr, "중개사무소 주소"); add(!/^[\d가-힣\- ]{6,}$/.test(d.reg), "중개사무소 등록번호"); add(!d.rep, "대표 공인중개사 이름"); add(!/^0\d{1,3}-?\d{3,4}-?\d{4}$/.test(d.tel), "중개사무소 전화번호"); } else add(!doc, "등기부등본 사진");
  return m;
}
/** 띄어쓰기만 다른 이름은 같은 이름으로 봅니다 */
export const sameName = (a: string | null | undefined, b: string | null | undefined) => { const f = (s?: string | null) => (s ?? "").normalize("NFC").replace(/\s+/g, "").toLowerCase(); return !!f(a) && f(a) === f(b); };
export const months = (today: string) => { const [y, m, d] = today.split("-").map(Number), past = d > 20 ? 2 : d > 10 ? 1 : 0; return ["즉시 입주", ...Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(y, m - 1 + i, 1))).flatMap((x) => ["초", "중", "하"].map((k) => `${x.getUTCFullYear()}년 ${x.getUTCMonth() + 1}월 ${k}순`)).slice(past)]; };
/** 운영자 문의는 집 대신 이 이름의 자리에 묶습니다 */
export const HELP = "help";
export const titleOf = (d: Listing) => (d.dong as string) === HELP ? "운영자에게 문의" : `${d.dong || "동 이름 없음"} ${HOUSE[d.kind]}`;
export const floorOf = (d: Listing) => (d.floor ? `${d.floor}층 / ${d.floors}층` : `${d.floors}층 건물`);
export const addressOf = (d: Listing) => { const r = regionOf(d.code); return [r?.sido, r && r.name !== r.sido ? r.name : "", d.dong, d.hideJibun ? "" : d.jibun, d.bldg].filter(Boolean).join(" "); };
/** 집 찾기 카드에 필요한 만큼만 */
export type LiveCard = { id: string; sample: boolean; who: Listing["who"]; title: string; where: string; deal: Listing["deal"]; deposit: number; rent: number; sqm: number; floor: string; rooms: string; hook: string; pet: string; lift: boolean; photos: { id: string; slot: number }[] };
