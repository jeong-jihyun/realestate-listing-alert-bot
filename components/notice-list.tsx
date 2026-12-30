"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { due, money, state, type Card } from "@/lib/notices";
export const NoticeRow = ({ n, t }: { n: Card; t: string }) => { const [a, b] = due(n, t), s = state(n, t); return (
  <Link className="nt" href={`/public-housing/${n.id}`}>
    <span className={`dd ${s === "접수 중" ? "on" : ""}`}><b>{a}</b>{b && <span>{b}</span>}</span>
    <span><span className="act sm">{[n.type, n.org].filter(Boolean).join(" · ")}</span><h3>{n.name}</h3>
      <span className="m sm" style={{ display: "block", marginTop: 4 }}>{[n.where, n.units ? `${n.units.toLocaleString("ko-KR")}호` : ""].filter(Boolean).join(" · ")}</span>
      {(n.deposit !== null || n.rent !== null) && <span className="sm" style={{ display: "block", fontWeight: 600 }}>{[n.deposit !== null && `보증금 ${money(n.deposit)}부터`, n.rent !== null && `월 ${money(n.rent)}부터`].filter(Boolean).join(", ")}</span>}
    </span>
  </Link>); };
const STEP = 20;
export function NoticeBrowser({ list, t }: { list: Card[]; t: string }) {
  const [r, setR] = useState("전체"), [k, setK] = useState("전체"), [s, setS] = useState("전체"), [q, setQ] = useState(""), [max, setMax] = useState(STEP);
  const count = (f: (n: Card) => string[]) => { const m = new Map<string, number>(); for (const n of list) for (const x of f(n)) if (x) m.set(x, (m.get(x) ?? 0) + 1); return [...m]; };
  const regions = useMemo(() => count((n) => n.regions).sort((a, b) => a[0].localeCompare(b[0], "ko")), [list]);
  const types = useMemo(() => count((n) => [n.type]).sort((a, b) => b[1] - a[1]), [list]);
  const w = q.replace(/\s+/g, "");
  const l = list.filter((n) => (r === "전체" || n.regions.includes(r)) && (k === "전체" || n.type === k) && (s === "전체" || state(n, t) === s) && (!w || `${n.name}${n.where}${n.org}`.replace(/\s+/g, "").includes(w)));
  const pick = (f: (v: string) => void) => (v: string) => { f(v); setMax(STEP); };
  return <>
    <div className="fl"><label className="f">지역<select value={r} onChange={(e) => pick(setR)(e.target.value)}><option value="전체">전체 지역</option>{regions.map(([x, c]) => <option key={x} value={x}>{x} ({c})</option>)}</select></label>
      <label className="f">접수 상태<select value={s} onChange={(e) => pick(setS)(e.target.value)}>{["전체", "접수 중", "접수 예정"].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="f w">공고 이름<input type="text" value={q} onChange={(e) => pick(setQ)(e.target.value)} placeholder="예: 청년, 신혼" /></label></div>
    <div className="chips" role="group" aria-label="공공임대 종류">{["전체", ...types.map(([x]) => x)].map((x) => <button type="button" key={x} aria-pressed={k === x} onClick={() => pick(setK)(x)}>{x}</button>)}</div>
    <p aria-live="polite" style={{ margin: "14px 0 0", fontWeight: 600 }}>공고 {l.length}건</p>
    {l.length ? <div className="nts">{l.slice(0, max).map((n) => <NoticeRow key={n.id} n={n} t={t} />)}</div> : <p className="note" style={{ marginTop: 12 }}>조건에 맞는 공고가 지금은 없습니다. 지역이나 종류를 ‘전체’로 바꿔 보세요.</p>}
    {l.length > max && <button type="button" className="btn l" style={{ marginTop: 18 }} onClick={() => setMax(max + STEP)}>{Math.min(STEP, l.length - max)}건 더 보기</button>}
  </>;
}
