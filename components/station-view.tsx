"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { stations } from "@/lib/areas";
import { home } from "@/lib/homes";
import { Img } from "./ui";
export function StationView() {
  const s = useSearchParams().get("s"), t = stations.find((x) => x.slug === s) ?? stations[0], row = useRef<HTMLDivElement>(null);
  useEffect(() => { const c = row.current, a = c?.querySelector<HTMLElement>("[aria-current]"); if (c && a) c.scrollLeft = a.offsetLeft - c.offsetLeft - (c.clientWidth - a.offsetWidth) / 2; }, [t]);
  return <>
    <div className="chips" ref={row}>{stations.map((x) => <Link key={x.slug} href={`/area?s=${x.slug}`} scroll={false} replace aria-current={x === t ? "true" : undefined}>{x.name}</Link>)}</div>
    <div className="two" style={{ marginTop: 20 }}>
      <div><div className="ring"><i /><i /><i /><span style={{ top: "1.5%" }}>15분</span><span style={{ top: "18%" }}>10분</span><span style={{ top: "35%" }}>5분</span><b>{t.name}</b>
        {t.homes.map(([id, m, a]) => { const q = (a * Math.PI) / 180, r = (m / 15) * 46, h = home(id)!; return <Link key={id} href={`/homes/${id}`} aria-label={`${h.title}, 걸어서 ${m}분`} style={{ left: `${(50 + Math.cos(q) * r).toFixed(2)}%`, top: `${(50 + Math.sin(q) * r).toFixed(2)}%` }}><Img id={id} shot="a" /></Link>; })}</div>
        {!t.homes.length && <p className="m sm" style={{ textAlign: "center", marginTop: 10 }}>아직 이 역 둘레에 올라온 집이 없습니다.</p>}</div>
      <div><p>{t.lines.map(([n, c]) => <span key={n} className="ln" style={{ background: c }}>{n}</span>)}</p><h2 style={{ margin: "10px 0 6px" }}>{t.name} 둘레는 이런 곳</h2><p>{t.feel}</p><p className="m" style={{ marginTop: 8 }}>가까운 곳: {t.near}</p>
        {t.rent ? <><h3 style={{ marginTop: 24 }}>조금 더 걸으면 월세가 내려가요 <span className="ex">예시 수치</span></h3><div className="ba">{["5분 안", "10분 안", "15분 안"].map((q, i) => <div key={q} className={i ? "" : "on"}><span>{q}</span><span><i style={{ width: `${(t.rent![i] / t.rent![0]) * 100}%` }} /></span><b>월 {t.rent![i]}만원</b></div>)}</div></> : <p className="note" style={{ marginTop: 20 }}>역에서 멀어질수록 월세가 얼마나 내려가는지는 실거래 자료를 연결하는 3단계에서 보여 드립니다.</p>}</div>
    </div>
  </>;
}
