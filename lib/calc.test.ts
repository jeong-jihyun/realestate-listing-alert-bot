import { test } from "node:test";
import assert from "node:assert/strict";
import { brokerFee, monthlyBurden, price, pyeong, won } from "./calc.ts";
const sp = (x: string) => x.replace(/\u00a0/g, " ");
test("금액 표기", () => { assert.equal(won(28000), "2억 8,000만원"); assert.equal(won(10000), "1억원"); assert.equal(won(0), "0원"); assert.equal(sp(price(10000, 120)), "보증금 1억원 · 월세 120만원"); assert.equal(sp(price(500, 48)), "보증금 500만원 · 월세 48만원"); assert.equal(sp(price(12500, 50)), "보증금 1억 2,500만원 · 월세 50만원"); });
test("평 환산", () => { assert.equal(pyeong(46.2), 13); assert.equal(pyeong(59), 17); });
test("중개보수: 공개된 계산 예와 같음", () => {
  assert.equal(brokerFee(30000, 0, "house").fee, 90);
  assert.equal(brokerFee(1000, 60, "house").fee, 28);
  const low = brokerFee(500, 40, "house"); assert.equal(low.amount, 3300); assert.equal(low.fee, 16.5);
  assert.equal(brokerFee(1000, 70, "officetel").fee, 32);
  assert.equal(brokerFee(4900, 0, "house").fee, 20); assert.equal(brokerFee(9900, 0, "house").fee, 30);
  assert.equal(brokerFee(60000, 0, "house").rate, 0.4); assert.equal(brokerFee(150000, 0, "house").rate, 0.6);
});
test("월 부담", () => { assert.equal(monthlyBurden(12000, 30, 5), 80); });
