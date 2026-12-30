"use client";
import { useEffect, useRef, useState } from "react";
import type { Picked } from "@/lib/address";
// 카카오 우편번호 서비스(키 필요 없음). 옛 주소(daumcdn.net)는 종료 공지가 뜨므로 꼭 이 주소로 부릅니다. 맨 아래 카카오 표시는 가리면 안 됩니다.
const SRC = "https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js";
type Maker = new (o: Record<string, unknown>) => { embed: (el: HTMLElement, o?: Record<string, unknown>) => void };
type W = { kakao?: { Postcode?: Maker }; daum?: { Postcode?: Maker } };
const maker = () => { const w = window as unknown as W; return w.kakao?.Postcode ?? w.daum?.Postcode; };
const load = () => new Promise<Maker>((ok, no) => { const m = maker(); if (m) return ok(m); const s = document.createElement("script"), t = setTimeout(() => no(new Error("slow")), 10000); s.src = SRC; s.onload = () => { clearTimeout(t); const x = maker(); if (x) ok(x); else no(new Error("none")); }; s.onerror = () => { clearTimeout(t); s.remove(); no(new Error("load")); }; document.head.append(s); });
export function AddressPicker({ onPick, onClose }: { onPick: (p: Picked) => void; onClose: (failed: boolean) => void }) {
  const dlg = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null), pick = useRef(onPick), [state, setState] = useState<"wait" | "on" | "bad">("wait"); pick.current = onPick;
  useEffect(() => {
    let live = true; const d = dlg.current; if (d && !d.open) d.showModal();
    load().then((P) => { if (!live || !box.current) return; box.current.innerHTML = ""; new P({ width: "100%", height: "100%", hideMapBtn: true, hideEngBtn: true, theme: { bgColor: "#FFFFFF", searchBgColor: "#FFFFFF", contentBgColor: "#FFFFFF", pageBgColor: "#F6F3EF", textColor: "#1F1B18", queryTextColor: "#1F1B18", postcodeTextColor: "#A4472A", emphTextColor: "#A4472A", outlineColor: "#E7E1DA" }, oncomplete: (x: Picked) => pick.current(x) }).embed(box.current, { autoClose: false }); setState("on"); }).catch(() => live && setState("bad"));
    return () => { live = false; };
  }, []);
  return <dialog ref={dlg} className="ad" aria-label="주소 찾기" onCancel={(e) => { e.preventDefault(); onClose(false); }} onClick={(e) => e.target === dlg.current && onClose(false)}><div className="adi"><div className="hd" style={{ margin: 0 }}><h2>주소 찾기</h2><button type="button" onClick={() => onClose(false)}>닫기</button></div>
    {state === "wait" && <p className="m">주소 찾기를 불러오는 중입니다.</p>}{state === "bad" ? <div style={{ display: "grid", gap: 12, alignContent: "start" }}><p>주소 찾기를 불러오지 못했습니다. 직접 적어 주세요.</p><button type="button" className="btn" onClick={() => onClose(true)}>직접 적기</button></div> : <div ref={box} className="adb" />}</div></dialog>;
}
