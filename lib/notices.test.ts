import { test } from "node:test";
import assert from "node:assert/strict";
import { card, day, due, group, money, openList, readPage, region, state, today } from "./notices.ts";
// 실제 응답과 같은 칸 이름으로 만든 시험용 자료
const row = (o: object) => ({ pblancId: "1", houseSn: 0, sttusNm: "일반공고", pblancNm: "시험  공고", suplyInsttNm: "LH", houseTyNm: "아파트", suplyTyNm: "행복주택", beforePblancId: "", rcritPblancDe: "20261207", przwnerPresnatnDe: "20270114", refrnc: "1600-1004", url: "https://apply.lh.or.kr/a", pcUrl: "https://www.myhome.go.kr/b", hsmpNm: "가단지", brtcNm: "강원특별자치도", signguNm: "강릉시", fullAdres: "", heatMthdNm: "", sumSuplyCo: 2, rentGtn: 0, mtRntchrg: 0, beginDe: "20261227", endDe: "20261231", ...o });
const wrap = (item: unknown, code = "00") => ({ response: { header: { resultCode: code }, body: { totalCount: 2, item } } });
test("응답 읽기: 여러 건, 한 건, 0건, 오류", () => {
  assert.equal(readPage(wrap([row({}), row({})])).items.length, 2); assert.equal(readPage(wrap(row({}))).items.length, 1); assert.equal(readPage(wrap("")).items.length, 0);
  assert.throws(() => readPage(wrap([], "30"))); assert.throws(() => readPage({})); assert.throws(() => readPage(null));
});
test("묶기: 지역이 여럿이면 한 공고, 같은 줄은 한 번, 정정 전 공고는 제외", () => {
  const l = group([row({}), row({}), row({ signguNm: "춘천시", sumSuplyCo: 49 }), row({ pblancId: "2", beforePblancId: "9", sttusNm: "정정공고" }), row({ pblancId: "9" }), row({ pblancId: "x" })]);
  assert.deepEqual(l.map((n) => n.id), ["1", "2"]); assert.equal(l[0].places.length, 2); assert.equal(l[0].name, "시험 공고"); assert.equal(l[1].fixed, true);
  assert.equal(card(l[0]).units, 51); assert.equal(card(l[0]).where, "강원 강릉시, 강원 춘천시"); assert.equal(card(l[0]).deposit, null);
});
test("빈 값은 채우지 않음", () => {
  const n = group([row({ rentGtn: 0, mtRntchrg: "", sumSuplyCo: null, beginDe: "", pcUrl: "javascript:alert(1)" })])[0];
  assert.equal(n.places[0].deposit, null); assert.equal(n.places[0].units, null); assert.equal(n.url, ""); assert.equal(state(n, "2026-12-30"), "일정 확인"); assert.equal(money(null), "원문 확인");
  assert.equal(day("99990101"), ""); assert.equal(day("20260231"), ""); assert.equal(day("2026.12.03"), "2026-12-03");
});
test("접수 상태와 날짜 경계(한국 시간)", () => {
  const n = { begin: "2026-12-27", end: "2026-12-31" };
  assert.equal(state(n, "2026-12-26"), "접수 예정"); assert.equal(state(n, "2026-12-27"), "접수 중"); assert.equal(state(n, "2026-12-31"), "접수 중"); assert.equal(state(n, "2027-01-01"), "마감");
  assert.deepEqual(due(n, "2026-12-31"), ["오늘", "마감"]); assert.deepEqual(due(n, "2026-12-30"), ["1일", "남음"]); assert.deepEqual(due(n, "2026-12-25"), ["2일", "뒤 시작"]);
  assert.equal(today(new Date("2026-12-30T15:00:00Z")), "2026-12-31"); assert.equal(today(new Date("2026-12-30T14:59:00Z")), "2026-12-30");
});
test("순서, 지역 이름, 금액", () => {
  const l = openList([{ id: "1", begin: "2027-01-05", end: "2027-01-06" }, { id: "2", begin: "2026-12-01", end: "2027-01-10" }, { id: "3", begin: "2026-12-01", end: "2026-12-30" }, { id: "4", begin: "2026-12-01", end: "2026-12-02" }], "2026-12-30");
  assert.deepEqual(l.map((x) => x.id), ["3", "2", "1"]);
  assert.deepEqual(["서울특별시", "경기도", "제주특별자치도", "세종특별자치시", "충청북도", "전남광주통합특별시"].map(region), ["서울", "경기", "제주", "세종", "충북", "전남광주"]);
  assert.equal(money(68100), "68,100원"); assert.equal(money(45560000), "4,556만원"); assert.equal(money(26744000), "약 2,674만원"); assert.equal(money(100000000), "1억원"); assert.equal(money(104360), "104,360원");
});
test("전국 공고는 '전국'으로 표시", () => { const l = group(Array.from({ length: 16 }, (_, i) => row({ brtcNm: `${i}도`, signguNm: "" }))); assert.equal(card(l[0]).where, "전국"); assert.equal(card(l[0]).regions.length, 16); });
