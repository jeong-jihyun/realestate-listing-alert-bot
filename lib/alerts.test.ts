import assert from "node:assert/strict";
import { test } from "node:test";
import { areaName, cleanRule, matches, noticeIn, priceChange, ruleName, sendAt, type Fit } from "./alerts.ts";
const h: Fit = { code: "11440", deal: "월세", deposit: 1000, rent: 85, rooms: 1, lift: true, pet: false };
test("조건 맞추기", () => {
  const r = cleanRule({ area: "11440", deal: "월세", deposit: 1000, rent: 90 }); assert.ok(matches(r, h)); assert.ok(matches({ ...r, area: "서울특별시" }, h));
  assert.ok(!matches({ ...r, area: "11200" }, h)); assert.ok(!matches({ ...r, area: "부산광역시" }, h)); assert.ok(!matches({ ...r, rent: 80 }, h)); assert.ok(!matches({ ...r, deposit: 500 }, h)); assert.ok(!matches({ ...r, pet: true }, h)); assert.ok(matches({ ...r, lift: true }, h)); assert.ok(!matches({ ...r, rooms: 2 }, h)); assert.ok(!matches(cleanRule({ area: "11440", deal: "전세" }), h));
});
test("이상한 조건은 고쳐 받음", () => { const r = cleanRule({ area: "x", deal: "매매", deposit: -1, rent: 1e9, rooms: 99, lift: "true" }); assert.equal(r.area, "서울특별시"); assert.equal(r.deal, "월세"); assert.ok(r.deposit > 0 && r.rent <= 200); assert.equal(r.rooms, 0); assert.equal(r.lift, false); assert.equal(cleanRule(null).area, "서울특별시"); assert.equal(cleanRule({ area: "constructor" }).area, "서울특별시"); });
test("이름", () => { assert.equal(areaName("11440"), "서울 마포구"); assert.equal(areaName("서울특별시"), "서울 전체"); assert.equal(ruleName(cleanRule({ area: "11440", deal: "전세", deposit: 30000 })), "서울 마포구 전세 3억원 이하"); });
test("밤에는 아침으로", () => { const at = (s: string) => new Date(s + "+09:00"), f = (s: string) => sendAt("home", at(s)).toISOString();
  assert.equal(f("2026-12-31T21:00:00"), at("2027-01-01T08:00:00").toISOString()); assert.equal(f("2026-12-31T20:59:59"), at("2026-12-31T20:59:59").toISOString()); assert.equal(f("2026-12-31T00:10:00"), at("2026-12-31T08:00:00").toISOString()); assert.equal(f("2026-12-31T07:59:59"), at("2026-12-31T08:00:00").toISOString()); assert.equal(f("2026-12-31T08:00:00"), at("2026-12-31T08:00:00").toISOString()); assert.equal(sendAt("talk", at("2026-12-31T23:00:00")).toISOString(), at("2026-12-31T23:00:00").toISOString()); });
test("가격 바뀜", () => { const a = { deal: "전세", deposit: 29000, rent: 0 }; assert.equal(priceChange(null, a), null); assert.equal(priceChange(a, { ...a }), null); assert.equal(priceChange(a, { ...a, deposit: 28000 }), "전세 2억 9,000만원 → 전세 2억 8,000만원"); });
test("공고 지역", () => { const p = (sido: string, sigungu: string) => ({ places: [{ name: "", sido, sigungu, addr: "", units: null, deposit: null, rent: null, heat: "" }] });
  assert.ok(noticeIn("11440", p("서울특별시", "마포구"))); assert.ok(noticeIn("11440", p("서울특별시", ""))); assert.ok(!noticeIn("11440", p("서울특별시", "성동구"))); assert.ok(noticeIn("서울특별시", p("서울특별시", "성동구"))); assert.ok(!noticeIn("서울특별시", p("부산광역시", "중구"))); });
