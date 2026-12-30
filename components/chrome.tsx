"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BellDot } from "./alerts-ui";
import { HEART, Icon, Lockup } from "./ui";
const tabs = [["/", "홈", "M3 11l9-7 9 7v9H3z"], ["/homes", "집 찾기", "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14M16 16l5 5"], ["/area", "동네", "M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21M12 7v5M9.5 9.5h5"], ["/saved", "저장", HEART], ["/add", "집 올리기", "M12 5v14M5 12h14"]] as const;
export function Bar() {
  const path = usePathname();
  const on = (h: string) => (h === "/" ? path === "/" : path === h || path.startsWith(h + "/")) ? "page" : undefined;
  return (
    <header className="bar">
      <Link className="logo" href="/" aria-label="구조부터 보는 집 홈"><Lockup /></Link>
      <nav className="tab" aria-label="주 메뉴">{tabs.map(([h, t, d]) => <Link key={h} href={h} aria-current={on(h)}><Icon d={d} />{t}</Link>)}</nav>
      <Link className="bell" href="/alerts" aria-label="알림" aria-current={on("/alerts")}><Icon d="M6 9a6 6 0 1 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0" /><BellDot /></Link>
      <Link className="bell" href="/my" aria-label="내 정보" aria-current={on("/my")}><Icon d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" /></Link>
    </header>
  );
}
