import { test } from "node:test";
import assert from "node:assert/strict";
import { brokerFee, compare, monthlyBurden, price, pyeong, won } from "./calc.ts";
test("금액 표기", () => { assert.equal(won(28000), "2억 8,000만원"); assert.equal(won(10000), "1억원"); assert.equal(won(0), "0원"); assert.equal(price(10000, 120), "월세 1억 / 120만원"); assert.equal(price(1000, 85), "월세 1,000 / 85만원"); assert.equal(price(12500, 50), "월세 1억 2,500 / 50만원"); });
test("평 환산", () => { assert.equal(pyeong(46.2), 13); assert.equal(pyeong(59), 17); });
test("중개보수: 공개된 계산 예와 같음", () => {
  assert.equal(brokerFee(30000, 0, "house").fee, 90);
  assert.equal(brokerFee(1000, 60, "house").fee, 28);
  const low = brokerFee(500, 40, "house"); assert.equal(low.amount, 3300); assert.equal(low.fee, 16.5);
  assert.equal(brokerFee(1000, 70, "officetel").fee, 32);
  assert.equal(brokerFee(4900, 0, "house").fee, 20); assert.equal(brokerFee(9900, 0, "house").fee, 30);
  assert.equal(brokerFee(60000, 0, "house").rate, 0.4); assert.equal(brokerFee(150000, 0, "house").rate, 0.6);
});
test("월 부담과 비교", () => { assert.equal(monthlyBurden(12000, 30, 5), 80); assert.match(compare(28000, 0, 29500).text, /5% 낮아요/); assert.match(compare(19000, 0, 18500).text, /3% 높아요/); assert.match(compare(1000, 85, 92).text, /월 7만원 낮아요/); });
