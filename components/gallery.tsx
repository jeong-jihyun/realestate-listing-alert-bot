"use client";
import { useEffect, useState } from "react";
import type { Home, Spot } from "@/lib/homes";
import { SaveButton } from "./home-card";
import { Img } from "./ui";
export function Gallery({ h, spots }: { h: Home; spots: Spot[] }) {
  const [shot, setShot] = useState("cut");
  const [at, setAt] = useState<number | null>(null);
  useEffect(() => { const k = location.hash.slice(1); if (h.shots.some((s) => s.key === k)) setShot(k); }, [h]);
  const pick = (k: string) => { setShot(k); setAt(null); };
  const all = [{ key: "cut", label: "구조" }, ...h.shots], r = at === null ? null : spots[at];
  return (
    <div className="gal">
      <div className={`pic ${shot === "cut" ? "cut" : ""}`}>
        <Img id={h.id} shot={shot} alt={`${h.title} ${all.find((s) => s.key === shot)?.label}`} eager />
        <SaveButton id={h.id} title={h.title} />
        {shot === "cut" && spots.map((s, i) => <button key={s.name} type="button" className="dot" style={{ left: `${s.x}%`, top: `${s.y}%` }} aria-pressed={at === i} onClick={() => setAt(i)}>{s.name}</button>)}
      </div>
      <div className="rm" aria-live="polite">
        {shot !== "cut" ? <><b>{all.find((s) => s.key === shot)?.label}</b><button type="button" onClick={() => pick("cut")}>구조에서 위치 보기</button></>
          : r ? <><span><b>{r.name}</b><br /><span className="m">약 {r.w.toFixed(1)} × {r.d.toFixed(1)}m</span></span>{r.shot ? <button type="button" onClick={() => pick(r.shot!)}>이 방 사진 보기</button> : <span className="m sm">사진 없음</span>}</>
          : <span>방 이름을 누르면 크기와 사진이 나옵니다.</span>}
      </div>
      <div className="th">{all.map((s) => <button key={s.key} type="button" aria-pressed={shot === s.key} aria-label={`${s.label} 보기`} onClick={() => pick(s.key)}><Img id={h.id} shot={s.key} /></button>)}</div>
    </div>
  );
}
