"use client";
import { useEffect, useRef, useState } from "react"; import { Head } from "./ui";
const slots: [string, string][] = [["거실", "창이 보이는 쪽을 향해"], ["침실", "문 앞에서 대각선으로"], ["주방", "싱크대와 환풍기까지"], ["욕실", "불을 켜고 문밖에서"], ["창밖", "창을 연 채로"], ["평면도", "도면이나 손그림도 좋아요"]];
export function AddHome() {
  const [pics, setPics] = useState<Record<string, string>>({}), [way, setWay] = useState(1), [msg, setMsg] = useState(""), urls = useRef<string[]>([]), n = Object.keys(pics).length;
  useEffect(() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)), []);
  const take = (k: string, f?: File) => { if (!f) return; if (!f.type.startsWith("image/")) return setMsg("사진 파일만 넣을 수 있습니다."); const u = URL.createObjectURL(f); urls.current.push(u); setMsg(""); setPics({ ...pics, [k]: u }); };
  return <><p className="note">실제 등록은 4단계에서 열립니다. 지금은 사진이 어떻게 보이는지 미리 볼 수 있고, 고른 사진은 어디에도 올라가지 않습니다.</p>
    <section style={{ marginTop: 24 }}><Head title={`사진 ${n} / 6`} /><div className="up">{slots.map(([k, t]) => <label key={k} className={pics[k] ? "ok" : ""}>{pics[k] ? <img src={pics[k]} alt={`${k} 사진`} /> : <span>{k}<br /><span className="m sm">{t}</span></span>}<input type="file" accept="image/*" aria-label={`${k} 사진 고르기`} onChange={(e) => take(k, e.target.files?.[0])} /></label>)}</div><p role="status" className="act" style={{ minHeight: 24, marginTop: 8 }}>{msg || (n >= 3 ? "사진이 세 장 이상이라 알림으로 보낼 수 있는 매물입니다." : "")}</p></section>
    <section className="sec" style={{ maxWidth: 760 }}><Head title="어떻게 보여 줄까요?" /><div style={{ display: "grid", gap: 10 }}>{[["매물로만 올리기", "집 찾기에 바로 나옵니다."], ["집 이야기로도 소개하기", "구조와 사진을 엮은 글로 홈에 소개합니다. 돈을 받고 소개하면 '광고' 표시가 붙습니다."]].map(([a, b], i) => <button key={a} type="button" className="opt" aria-pressed={way === i} onClick={() => setWay(i)}><b>{a}</b><br /><span className="m">{b}</span></button>)}</div><button type="button" className="btn" disabled style={{ marginTop: 18 }}>가격과 주소 넣기 (4단계에서 열려요)</button><p className="m sm" style={{ marginTop: 12 }}>공인중개사 또는 집주인 본인만 올릴 수 있고, 확인을 거친 뒤 공개합니다. 사진이 세 장 이상 있어야 알림으로 나갑니다.</p></section></>;
}
