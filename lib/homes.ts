import rooms from "./rooms.json";
export type Room = [name: string, x: number, y: number, w: number, d: number, photo: number | null];
export type Shot = { key: string; label: string };
export type Home = {
  id: string; title: string; gu: string; dong: string; kind: "전세" | "월세"; deposit: number; rent: number; sqm: number; rooms: string; floor: string; upkeep: number; moveIn: string; built: string; face: string; lift: string; park: string; pet: string; heat: string;
  station: string; stationSlug: string; walk: number; from: "중개사무소" | "집주인"; hook: string; shots: Shot[]; around: [string, number][];
};
const s = (...a: [string, string][]): Shot[] => a.map(([key, label]) => ({ key, label }));
/** 문을 열기 전까지 보여 주는 견본 집. 실제 매물이 아닙니다. */
export const homes: Home[] = [
  { id: "mangwon", title: "망원동 다세대", gu: "마포구", dong: "망원동", kind: "전세", deposit: 28000, rent: 0, sqm: 46, rooms: "방 2 · 욕실 1", floor: "3층 / 4층", upkeep: 7, moveIn: "2027년 1월 중순", built: "2014년", face: "남향", lift: "없음", park: "1대", pet: "협의", heat: "개별 도시가스", station: "망원역", stationSlug: "mangwon", walk: 7, from: "중개사무소", hook: "거실 창 폭이 3미터", shots: s(["a", "거실"], ["b", "방 1"], ["c", "주방"], ["d", "방 2"]), around: [["전통시장", 4], ["한강공원", 12], ["대형마트", 9], ["편의점", 1], ["병원", 6], ["초등학교", 8]] },
  { id: "sangam", title: "상암동 아파트", gu: "마포구", dong: "상암동", kind: "월세", deposit: 10000, rent: 120, sqm: 59, rooms: "방 3 · 욕실 1", floor: "12층 / 20층", upkeep: 18, moveIn: "2027년 1월 하순", built: "2009년", face: "남향", lift: "있음", park: "1대", pet: "협의", heat: "지역난방", station: "디지털미디어시티역", stationSlug: "dmc", walk: 11, from: "중개사무소", hook: "방 셋을 거실 양옆으로 나눈 집", shots: s(["a", "거실"], ["b", "주방"], ["c", "방 1"], ["d", "방 3"]), around: [["월드컵공원", 14], ["대형마트", 9], ["편의점", 3], ["병원", 8], ["초등학교", 5], ["도서관", 12]] },
  { id: "eunpyeong", title: "응암동 빌라", gu: "은평구", dong: "응암동", kind: "전세", deposit: 19000, rent: 0, sqm: 34, rooms: "방 1 · 거실 · 창고", floor: "2층 / 4층", upkeep: 5, moveIn: "2027년 2월 초순", built: "1998년", face: "남서향", lift: "없음", park: "협의", pet: "가능", heat: "개별 도시가스", station: "응암역", stationSlug: "eungam", walk: 9, from: "집주인", hook: "거실에 네 명 식탁이 들어가는 집", shots: s(["a", "거실"], ["b", "방"], ["c", "주방"]), around: [["불광천", 5], ["전통시장", 10], ["대형마트", 13], ["편의점", 2], ["병원", 7], ["초등학교", 6]] },
  { id: "seongsu", title: "성수동 오피스텔", gu: "성동구", dong: "성수동", kind: "월세", deposit: 1000, rent: 85, sqm: 24, rooms: "원룸 · 욕실 1", floor: "11층 / 15층", upkeep: 9, moveIn: "즉시 입주", built: "2021년", face: "동향", lift: "있음", park: "불가", pet: "가능", heat: "지역난방", station: "뚝섬역", stationSlug: "ttukseom", walk: 5, from: "중개사무소", hook: "침대와 책상이 떨어진 원룸", shots: s(["a", "방"], ["b", "주방 쪽"], ["c", "책상 자리"]), around: [["서울숲", 11], ["대형마트", 8], ["편의점", 1], ["병원", 4], ["헬스장", 3], ["세탁소", 2]] },
  { id: "sillim", title: "신림동 다가구", gu: "관악구", dong: "신림동", kind: "월세", deposit: 500, rent: 48, sqm: 20, rooms: "원룸 · 욕실 1", floor: "3층 / 4층", upkeep: 5, moveIn: "2027년 1월 초순", built: "2005년", face: "남향", lift: "없음", park: "불가", pet: "불가", heat: "개별 도시가스", station: "신림역", stationSlug: "sillim", walk: 8, from: "집주인", hook: "주방이 침대에서 가장 먼 원룸", shots: s(["a", "방"], ["b", "주방 쪽"]), around: [["도림천", 6], ["전통시장", 5], ["대형마트", 10], ["편의점", 1], ["병원", 5], ["세탁소", 3]] },
  { id: "nowon", title: "월계동 아파트", gu: "노원구", dong: "월계동", kind: "전세", deposit: 21000, rent: 0, sqm: 49, rooms: "방 2 · 욕실 1", floor: "7층 / 12층", upkeep: 13, moveIn: "2027년 2월 중순", built: "1992년", face: "남향", lift: "있음", park: "1대", pet: "협의", heat: "지역난방", station: "광운대역", stationSlug: "kwangwoon", walk: 10, from: "중개사무소", hook: "앞뒤로 창이 있어 바람이 지나는 집", shots: s(["a", "거실"], ["b", "방 1"]), around: [["중랑천", 9], ["전통시장", 12], ["대형마트", 11], ["편의점", 2], ["병원", 7], ["초등학교", 4]] },
];
const photoOf: Record<string, Record<string, string>> = {
  mangwon: { 거실: "a", 주방: "c", "방 1": "b", "방 2": "d" }, sangam: { 거실: "a", 주방: "b", "방 1": "c", "방 3": "d" }, eunpyeong: { 거실: "a", 주방: "c", 방: "b" }, seongsu: { 방: "a", 주방: "b" }, sillim: { 방: "a", 주방: "b" }, nowon: { 거실: "a", 주방: "a", "방 1": "b" },
};
export type Spot = { name: string; x: number; y: number; w: number; d: number; shot: string | null };
export const spots = (id: string): Spot[] => ((rooms as unknown as Record<string, Room[]>)[id] ?? []).map(([name, x, y, w, d]) => ({ name, x, y, w, d, shot: photoOf[id]?.[name] ?? null }));
export const home = (id: string) => homes.find((h) => h.id === id);
export const photo = (id: string, shot: string) => `/photo/${id}-${shot}.jpg`;
/** 견본 집과 같은 동네, 종류, 크기의 실거래를 찾을 때 쓰는 값: 종류는 lib/deals.ts 의 KINDS 순서 */
export const kindOf = (h: Home) => (h.title.includes("아파트") ? 0 : h.title.includes("오피스텔") ? 3 : h.title.includes("다가구") ? 2 : 1);
