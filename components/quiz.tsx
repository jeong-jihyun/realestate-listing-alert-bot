"use client";
import { useState } from "react";
import { homes } from "@/lib/homes";
import { Img } from "./ui";
const list = ["seongsu", "sillim", "sangam"].map((id) => homes.find((h) => h.id === id)!);
export function Quiz() {
  const [n, setN] = useState(0), [v, setV] = useState(60), [g, setG] = useState<number[]>([]);
  const h = list[n], a = h.rent, last = g.at(-1), hit = g.some((x) => Math.abs(x - a) <= 3), end = hit || g.length > 2;
  return (
    <div className="qz"><div className="ph"><Img id={h.id} shot="b" alt="맞힐 방 사진" /></div><div className="bd">
      <h2>이 방, 월세 얼마일까? <span className="ex">견본</span></h2>
      <p className="m">{h.title} {h.floor.split(" ")[0]}, {h.sqm}㎡. 보증금 {h.deposit.toLocaleString("ko-KR")}만원</p>
      <p aria-live="polite" style={{ minHeight: 48, fontWeight: 600 }}>{hit ? `맞혔어요. 월 ${a}만원입니다.` : end ? `아쉬워요. 월 ${a}만원입니다.` : last === undefined ? "기회는 세 번, 3만원 차이까지 정답입니다." : `${last}만원보다 ${last < a ? "비싸요" : "싸요"}. ${3 - g.length}번 남았어요.`}</p>
      <label><span className="q2"><span>내 생각에는</span><b>월 {v}만원</b></span><input type="range" min={30} max={150} value={v} onChange={(e) => setV(+e.target.value)} aria-label="월세 맞히기" /></label>
      <button type="button" className="btn" onClick={() => { if (end) { setN((n + 1) % list.length); setG([]); } else setG([...g, v]); }}>{end ? "다음 방 맞히기" : "맞히기"}</button>
    </div></div>
  );
}
