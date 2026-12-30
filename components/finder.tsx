"use client";
import { useEffect, useState } from "react";
import { savedCards } from "@/app/actions";
import type { LiveCard } from "@/lib/listing";
import { homes } from "@/lib/homes";
import { useStore } from "@/lib/store";
import { HomeCard } from "./home-card";
import { LiveHome } from "./live-card";
const kinds = ["전체", "전세", "월세", "집주인 직접", "반려동물 가능", "승강기 있음"] as const;
const sorts = { basic: "새로 올라온 순", wide: "넓은 순", near: "역에서 가까운 순" } as const;
export function Finder({ live }: { live: LiveCard[] }) {
  const [k, setK] = useState<(typeof kinds)[number]>("전체"), [q, setQ] = useState(""), [s, setS] = useState<keyof typeof sorts>("basic");
  const w = q.trim().replace(/\s+/g, "");
  let l = homes.filter((h) => (k === "전체" || h.kind === k || (k === "집주인 직접" && h.from === "집주인") || (k === "반려동물 가능" && h.pet === "가능") || (k === "승강기 있음" && h.lift === "있음")) && (!w || `${h.title}${h.gu}${h.station}${h.hook}${h.rooms}`.replace(/\s+/g, "").includes(w)));
  if (s === "wide") l = [...l].sort((a, b) => b.sqm - a.sqm); if (s === "near") l = [...l].sort((a, b) => a.walk - b.walk);
  let m = live.filter((h) => (k === "전체" || h.deal === k || (k === "집주인 직접" && h.who === "owner") || (k === "반려동물 가능" && h.pet === "가능") || (k === "승강기 있음" && h.lift)) && (!w || `${h.title}${h.where}${h.hook}${h.rooms}`.replace(/\s+/g, "").includes(w)));
  if (s === "wide") m = [...m].sort((a, b) => b.sqm - a.sqm);
  return <>
    <input type="text" value={q} onChange={(e) => setQ(e.target.value)} placeholder="동네, 역, 구조로 찾기 (예: 망원, 원룸)" aria-label="집 검색" style={{ marginBottom: 12 }} />
    <div className="chips">{kinds.map((x) => <button key={x} type="button" aria-pressed={k === x} onClick={() => setK(x)}>{x}</button>)}</div>
    <div className="hd" style={{ marginTop: 10 }}><span aria-live="polite">{l.length + m.length}곳</span><select value={s} onChange={(e) => setS(e.target.value as keyof typeof sorts)} aria-label="정렬" style={{ width: "auto", height: 44 }}>{Object.entries(sorts).map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></div>
    {l.length + m.length ? <div className="gr">{m.map((h) => <LiveHome key={h.id} h={h} />)}{l.map((h) => <HomeCard key={h.id} h={h} />)}</div> : <p className="note">맞는 집이 없습니다. 검색어를 줄이거나 다른 조건을 눌러 보세요.</p>}
  </>;
}
export function Saved({ user }: { user: boolean }) {
  const { saved } = useStore(), l = homes.filter((h) => saved.includes(h.id)), key = saved.filter((x) => x.startsWith("u:")).join(), [m, setM] = useState<LiveCard[]>([]);
  useEffect(() => { let on = true; if (key) void savedCards(key.split(",")).then((x) => { if (on) setM(x); }).catch(() => {}); return () => { on = false; }; }, [key]);
  const k = m.filter((h) => saved.includes(`u:${h.id}`));
  return <>{l.length + k.length ? <div className="gr">{k.map((h) => <LiveHome key={h.id} h={h} />)}{l.map((h) => <HomeCard key={h.id} h={h} />)}</div> : <><p>사진 오른쪽 위의 하트를 누르면 여기에 모입니다.</p><a className="btn" href="/homes" style={{ marginTop: 16, maxWidth: 320 }}>집 찾아보기</a></>}
    <p className="note" style={{ marginTop: 28 }}>{user ? "저장한 집은 계정에 보관되어 다른 기기에서도 보입니다. 거래가 끝난 집은 목록에서 빠집니다." : <>저장한 집이 이 기기에만 남아 있습니다. <a href="/login?next=/saved" className="act">로그인</a>하면 다른 기기에서도 볼 수 있습니다.</>}</p></>;
}
