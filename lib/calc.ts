// 금액 단위는 모두 만원입니다.
export const pyeong = (sqm: number) => Math.floor(sqm / 3.3058);

export function won(v: number): string {
  const e = Math.floor(v / 10000), m = Math.round(v % 10000);
  if (!e) return m ? `${m.toLocaleString("ko-KR")}만원` : "0원";
  return m ? `${e}억 ${m.toLocaleString("ko-KR")}만원` : `${e}억원`;
}
export function price(deposit: number, rent: number): string {
  if (!rent) return `전세 ${won(deposit)}`;
  const d = deposit >= 10000 ? won(deposit).replace(/만?원$/, "") : deposit.toLocaleString("ko-KR");
  return `월세 ${d} / ${rent}만원`;
}
/** 보증금을 연 이율로 월세처럼 바꿔 월세에 더한 값 */
export const monthlyBurden = (deposit: number, rent: number, yearRate: number) => rent + (deposit * yearRate) / 100 / 12;

/** 서울 주택 임대차 중개보수 상한 (부가세 별도). 주거용 오피스텔은 전용 85㎡ 이하, 부엌·화장실을 갖춘 경우 */
export function brokerFee(deposit: number, rent: number, kind: "house" | "officetel") {
  let amount = deposit + rent * 100;
  if (amount < 5000) amount = deposit + rent * 70;
  if (kind === "officetel") return { amount, rate: 0.4, cap: null as number | null, fee: (amount * 0.4) / 100 };
  const [rate, cap] =
    amount < 5000 ? [0.5, 20] : amount < 10000 ? [0.4, 30] : amount < 60000 ? [0.3, null] : amount < 120000 ? [0.4, null] : amount < 150000 ? [0.5, null] : [0.6, null];
  const raw = (amount * (rate as number)) / 100;
  return { amount, rate: rate as number, cap: cap as number | null, fee: cap ? Math.min(raw, cap) : raw };
}
/** 비슷한 집과 비교. 양수면 이 집이 낮음 */
export function compare(deposit: number, rent: number, avg: number) {
  if (rent) { const d = avg - rent; return { diff: d, text: d === 0 ? "비슷한 집과 같아요" : `비슷한 집보다 월 ${Math.abs(d)}만원 ${d > 0 ? "낮아요" : "높아요"}` }; }
  const p = Math.round((1 - deposit / avg) * 100);
  return { diff: p, text: p === 0 ? "비슷한 집과 거의 같아요" : `비슷한 집보다 ${Math.abs(p)}% ${p > 0 ? "낮아요" : "높아요"}` };
}
