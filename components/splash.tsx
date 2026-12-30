"use client";
import { useEffect, useRef, useState } from "react";
import { Lockup } from "./ui";
const SHOW = 4200, MOVE = 1100; // 로고가 보이는 시간, 앱으로 넘어가는 시간(밀리초)
let seen = false; // 앱 안에서 홈으로 돌아올 때는 다시 보여 주지 않음
export function Splash() {
  const ref = useRef<HTMLButtonElement>(null);
  const [gone, setGone] = useState(seen);
  const leave = useRef(() => {});
  useEffect(() => {
    if (seen) return;
    const box = ref.current, bar = document.querySelector<HTMLElement>("header.bar .logo"), main = document.querySelector("main");
    if (!box || !bar) return;
    const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let busy = false, anim: Animation | undefined;
    box.style.animation = "none"; bar.style.visibility = "hidden";
    const end = () => { seen = true; bar.style.visibility = ""; main?.classList.remove("rise"); setGone(true); };
    leave.current = () => {
      if (busy) return; busy = true; clearTimeout(timer);
      if (calm) return end();
      box.getAnimations({ subtree: true }).forEach((a) => { try { a.finish(); } catch { /* 이미 끝난 움직임 */ } });
      const logo = box.querySelector<HTMLElement>(".lk")!, f = logo.getBoundingClientRect(), t = bar.querySelector(".lk")!.getBoundingClientRect();
      box.classList.add("out"); main?.classList.add("rise");
      anim = logo.animate([{ transform: "none" }, { transform: `translate(${t.left - f.left}px,${t.top - f.top}px) scale(${t.width / f.width})` }], { duration: MOVE, easing: "cubic-bezier(.65,0,.2,1)", fill: "forwards" });
      anim.onfinish = end;
    };
    const timer = setTimeout(() => leave.current(), calm ? 2000 : SHOW);
    return () => { clearTimeout(timer); if (anim) anim.onfinish = null; bar.style.visibility = ""; };
  }, []);
  if (gone) return null;
  return <button ref={ref} type="button" className="sp" aria-label="구조부터 보는 집, 누르면 바로 시작" onClick={() => leave.current()}><Lockup /></button>;
}
