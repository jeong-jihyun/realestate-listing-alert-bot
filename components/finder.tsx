"use client";
import { useState } from "react";
import { homes } from "@/lib/homes";
import { useStore } from "@/lib/store";
import { HomeCard } from "./home-card";
const kinds = ["전체", "전세", "월세", "집주인 직접", "반려동물 가능", "승강기 있음"] as const;
const sorts = { basic: "새로 올라온 순", wide: "넓은 순", near: "역에서 가까운 순" } as const;
export function Finder() {
  const [k, setK] = useState<(typeof kinds)[number]>("전체"), [q, setQ] = useState(""), [s, setS] = useState<keyof typeof sorts>("basic");
  const w = q.trim().replace(/\s+/g, "");
  let l = homes.filter((h) => (k === "전체" || h.kind === k || (k === "집주인 직접" && h.from === "집주인") || (k === "반려동물 가능" && h.pet === "가능") || (k === "승강기 있음" && h.lift === "있음")) && (!w || `${h.title}${h.gu}${h.station}${h.hook}${h.rooms}`.replace(/\s+/g, "").includes(w)));
  if (s === "wide") l = [...l].sort((a, b) => b.sqm - a.sqm); if (s === "near") l = [...l].sort((a, b) => a.walk - b.walk);
  return <>
    <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="동네, 역, 구조로 찾기 (예: 망원, 원룸)" aria-label="집 검색" style={{ marginBottom: 12 }} />
    <div className="chips">{kinds.map((x) => <button key={x} type="button" aria-pressed={k === x} onClick={() => setK(x)}>{x}</button>)}</div>
    <div className="hd" style={{ marginTop: 10 }}><span aria-live="polite">{l.length}곳</span><select value={s} onChange={(e) => setS(e.target.value as keyof typeof sorts)} aria-label="정렬" style={{ width: "auto", height: 44 }}>{Object.entries(sorts).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></div>
    {l.length ? <div className="gr">{l.map((h) => <HomeCard key={h.id} h={h} />)}</div> : <p className="note">맞는 집이 없습니다. 검색어를 줄이거나 다른 조건을 눌러 보세요.</p>}
  </>;
}
export function Saved() {
  const { saved } = useStore(), l = homes.filter((h) => saved.includes(h.id));
  return l.length ? <><div className="gr">{l.map((h) => <HomeCard key={h.id} h={h} />)}</div><p className="note" style={{ marginTop: 28 }}>저장한 집은 이 기기에만 남습니다. 로그인 기능이 열리면 값이 바뀌거나 계약이 끝났을 때 사진과 함께 알려 드립니다.</p></>
    : <><p>사진 오른쪽 위의 하트를 누르면 여기에 모입니다.</p><a className="btn" href="/homes" style={{ marginTop: 16, maxWidth: 320 }}>집 찾아보기</a></>;
}
