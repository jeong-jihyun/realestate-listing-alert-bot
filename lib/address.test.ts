import { test } from "node:test";
import assert from "node:assert/strict";
import { fromPicked, lot, readBuildings, type Picked } from "./address.ts";
const p: Picked = { bcode: "1144012300", sigunguCode: "11440", sido: "서울", sigungu: "마포구", bname: "망원동", bname1: "", bname2: "망원동", roadAddress: "서울 마포구 망원로 11", jibunAddress: "서울 마포구 망원동 123-45", autoJibunAddress: "", buildingName: "", apartment: "N" };
test("고른 주소를 칸에 맞추기", () => {
  assert.deepEqual(fromPicked(p), { code: "11440", dong: "망원동", jibun: "123-45", road: "서울 마포구 망원로 11", bcode: "1144012300" });
  assert.equal(fromPicked({ ...p, jibunAddress: "", autoJibunAddress: "서울 마포구 망원동 산 7-2 어떤빌라" }).jibun, "산7-2");
  const r = fromPicked({ ...p, bcode: "4122025321", sigunguCode: "41220", sido: "경기", sigungu: "평택시", bname: "좌교리", bname1: "고덕면", bname2: "좌교리", jibunAddress: "경기 평택시 고덕면 좌교리 12" }); assert.equal(r.dong, "고덕면 좌교리"); assert.equal(r.jibun, "12"); assert.equal(r.code, "41220");
  assert.equal(fromPicked({ ...p, sigunguCode: "99999", bcode: "9999912300" }).code, "11440"); assert.equal(fromPicked({ ...p, jibunAddress: "" }).jibun, "");
});
test("지번 나누기", () => { assert.deepEqual(lot("123-45"), { platGbCd: "0", bun: "0123", ji: "0045" }); assert.deepEqual(lot("산7"), { platGbCd: "1", bun: "0007", ji: "0000" }); assert.equal(lot("망원"), null); });
test("건축물대장 읽기", () => {
  const j = (item: unknown) => JSON.stringify({ response: { body: { items: item ? { item } : "" } } });
  assert.deepEqual(readBuildings(j({ mainAtchGbCdNm: "주건축물", dongNm: " ", grndFlrCnt: 4, useAprDay: "20140321", rideUseElvtCnt: 0, mainPurpsCdNm: "공동주택", etcPurps: "다세대주택" })), [{ dong: "", floors: "4", built: "2014", lift: false, kind: 1 }]);
  const l = readBuildings(j([{ dongNm: "110동", grndFlrCnt: "15", useAprDay: " ", rideUseElvtCnt: "2", mainPurpsCdNm: "공동주택", etcPurps: "아파트" }, { dongNm: "102동", grndFlrCnt: "12", useAprDay: "19991231", rideUseElvtCnt: "1", etcPurps: "아파트" }, { dongNm: "경비실", mainAtchGbCdNm: "부속건축물", grndFlrCnt: 1 }])); assert.deepEqual(l.map((x) => x.dong), ["102동", "110동"]); assert.equal(l[1].built, ""); assert.ok(l[1].lift); assert.deepEqual(readBuildings(j(null)), []);
});
