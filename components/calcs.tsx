"use client";
import { useState } from "react";
import { brokerFee, monthlyBurden, won } from "@/lib/calc";
const num = (s: string, max: number) => Math.min(max, Math.max(0, Number(s) || 0));
export function Num({ label, value, set, max = 1000000, step = 1 }: { label: string; value: string; set: (v: string) => void; max?: number; step?: number }) { return <label className="f">{label}<input type="number" inputMode="decimal" min={0} max={max} step={step} value={value} onChange={(e) => set(e.target.value)} /></label>; }
export function FeeCalc() {
  const [k, setK] = useState<"house" | "officetel">("house"), [d, setD] = useState("1000"), [r, setR] = useState("60");
  const x = brokerFee(num(d, 1e6), num(r, 1e4), k);
  return <div className="calc"><div className="chips"><button type="button" aria-pressed={k === "house"} onClick={() => setK("house")}>주택</button><button type="button" aria-pressed={k === "officetel"} onClick={() => setK("officetel")}>주거용 오피스텔</button></div>
    <Num label="보증금 (만원)" value={d} set={setD} /><Num label="월세 (만원, 전세는 0)" value={r} set={setR} max={10000} />
    <div className="out" aria-live="polite"><span>중개보수 상한</span><strong>{(Math.floor(x.fee * 10000)).toLocaleString("ko-KR")}원</strong><span className="m">거래금액 {won(x.amount)} × {x.rate}%{x.cap ? `, 한도 ${x.cap}만원` : ""}. 부가가치세 별도</span></div>
    <p className="m sm">서울 기준 전월세 상한입니다. 이 안에서 중개사무소와 협의합니다. 오피스텔은 전용 85㎡ 이하이고 부엌과 화장실을 갖춘 경우의 요율입니다. <a href="https://land.seoul.go.kr/land/broker/brokerageCommission.do" target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>서울부동산정보광장</a> 요율표를 2026년 12월 30일에 확인했습니다.</p></div>;
}
export function RentCalc() {
  const [a, setA] = useState(["10000", "50"]), [b, setB] = useState(["2000", "85"]), [y, setY] = useState("4");
  const v = [a, b].map(([d, r]) => monthlyBurden(num(d, 1e6), num(r, 1e4), num(y, 20))), mx = Math.max(...v, 1), g = Math.round(Math.abs(v[0] - v[1]) * 10) / 10;
  return <div className="calc" style={{ maxWidth: 720 }}><div className="two" style={{ gap: 20 }}>{[[a, setA, "첫째 집"], [b, setB, "둘째 집"]].map(([x, set, t]) => { const s = x as string[], f = set as (v: string[]) => void; return <div key={t as string} className="who"><h3>{t as string}</h3><Num label="보증금 (만원)" value={s[0]} set={(q) => f([q, s[1]])} /><Num label="월세 (만원)" value={s[1]} set={(q) => f([s[0], q])} max={10000} /></div>; })}</div>
    <Num label="보증금에 매기는 연 이율 (%)" value={y} set={setY} max={20} step={0.1} />
    <div className="out" aria-live="polite"><span>한 달 부담</span><strong>{g === 0 ? "두 집이 같아요" : `${v[0] < v[1] ? "첫째" : "둘째"} 집이 월 ${g}만원 가벼워요`}</strong><div className="ba">{v.map((q, i) => <div key={i} className={q === Math.min(...v) ? "on" : ""}><span>{i ? "둘째 집" : "첫째 집"}</span><span><i style={{ width: `${(q / mx) * 100}%` }} /></span><b>월 {Math.round(q * 10) / 10}만원</b></div>)}</div></div>
    <p className="m sm">보증금을 은행에 맡겼거나 빌렸을 때의 이자를 월세에 더한 값입니다. 전세대출 이율이나 예금 이율처럼 내 상황에 맞는 숫자를 넣어 보세요. 관리비는 따로 더해야 합니다.</p></div>;
}
