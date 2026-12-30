import { test } from "node:test";
import assert from "node:assert/strict";
import { band, dongName, growth, median, monthText, months, readDeals, summarize, type Deal } from "./deals.ts";
import { codes } from "./regions.ts";
const item = (o: Record<string, string>) => `<item>${Object.entries({ umdNm: "망원동", excluUseAr: "29.5", deposit: "1,000", monthlyRent: "60", contractType: "신규", ...o }).map(([k, v]) => `<${k}>${v}</${k}>`).join("")}</item>`;
const xml = (b: string, code = "000", total = 1) => `<response><header><resultCode>${code}</resultCode></header><body><items>${b}</items><totalCount>${total}</totalCount></body></response>`;
test("실거래 읽기", () => {
  const r = readDeals(xml(item({}) + item({ umdNm: "성수동2가", monthlyRent: "0", deposit: "25,000" }) + item({ excluUseAr: "", totalFloorAr: "40", contractType: "갱신" }) + item({ deposit: " " }), "000", 4));
  assert.equal(r.total, 4); assert.equal(r.rows, 4); assert.deepEqual(r.deals, [{ dong: "망원동", sqm: 29.5, deposit: 1000, rent: 60, renew: false }, { dong: "성수동", sqm: 29.5, deposit: 25000, rent: 0, renew: false }, { dong: "망원동", sqm: 40, deposit: 1000, rent: 60, renew: true }]);
  assert.equal(readDeals(xml("", "000", 0)).deals.length, 0); assert.throws(() => readDeals(xml("", "30"))); assert.throws(() => readDeals("<html>"));
});
test("동 이름 묶기와 크기 구간", () => { assert.equal(dongName("삼향읍 남악리"), "삼향읍"); assert.equal(dongName("종로1가"), "종로"); assert.equal(dongName("상암동"), "상암동"); assert.deepEqual([33, 33.1, 60, 85, 85.1].map(band), [0, 1, 1, 2, 3]); assert.equal(median([3, 1, 2]), 2); assert.equal(median([1, 2]), 2); });
test("석 달 고르기: 신고 기한이 지난 달까지", () => {
  assert.deepEqual(months("2026-12-30"), { now: ["202609", "202610", "202611"], prev: ["202509", "202510", "202511"] });
  assert.deepEqual(months("2026-12-29").now, ["202608", "202609", "202610"]); assert.deepEqual(months("2027-01-15").now, ["202609", "202610", "202611"]); assert.deepEqual(months("2027-03-02").now, ["202611", "202612", "202701"]); assert.deepEqual(months("2027-03-30").now, ["202612", "202701", "202702"]);
  assert.equal(monthText(["202609", "202610", "202611"]), "2026년 9월~11월"); assert.equal(monthText(["202612", "202701", "202702"]), "2026년 12월~2027년 2월");
});
test("동네별 정리: 갱신·준전세 제외, 5건 미만은 숨김", () => {
  const d = (o: Partial<Deal>): Deal => ({ dong: "가동", sqm: 20, deposit: 1000, rent: 50, renew: false, ...o });
  const l = [40, 50, 60, 70, 80].map((rent) => d({ rent })), s = summarize([[], [...l, d({ rent: 10, renew: true }), d({ deposit: 20000, rent: 10 }), d({ rent: 0, deposit: 9000 })], [], []], [[], [d({}), d({ dong: "나동" })], [], []]);
  assert.deepEqual(s, [{ n: "가동", c: 8, p: 1, r: [[1, 0, 1, 0, 5, 1000, 60], [4, 0, 1, 0, 5, 1000, 60]] }, { n: "나동", c: 0, p: 1, r: [] }]); assert.equal(growth(134, 100), 34);
});
test("시군구 코드", () => { assert.equal(new Set(codes.map((x) => x.code)).size, codes.length); assert.ok(codes.length > 250); assert.ok(codes.every((x) => /^\d{5}$/.test(x.code))); assert.equal(codes.find((x) => x.code === "11440")?.name, "마포구"); });
