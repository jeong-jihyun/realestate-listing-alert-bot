"use client";
import { useEffect, useId, useRef, useState } from "react";
import { RULES, type RuleKey } from "@/lib/rules";
/** 제목 옆 느낌표(!). 마우스를 올리거나, 키보드로 옮겨 오거나, 누르면 규칙이 열립니다. 자리는 감싼 제목 줄(.tr)이 잡습니다. */
export function RuleTip({ rule, title }: { rule: RuleKey; title: string }) {
  const [open, setOpen] = useState(false), id = useId(), box = useRef<HTMLSpanElement>(null), btn = useRef<HTMLButtonElement>(null), late = useRef<ReturnType<typeof setTimeout>>(undefined), down = useRef<{ mouse: boolean; was: boolean } | null>(null);
  useEffect(() => () => clearTimeout(late.current), []);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }, out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", out); return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", out); };
  }, [open]);
  return <span ref={box} className="tip" onPointerEnter={(e) => { if (e.pointerType === "mouse") { clearTimeout(late.current); setOpen(true); } }}
    onPointerLeave={(e) => { if (e.pointerType === "mouse") late.current = setTimeout(() => { if (document.activeElement !== btn.current) setOpen(false); }, 150); }}>
    <button ref={btn} type="button" aria-label={`${title} 규칙 보기`} aria-describedby={id} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} onPointerDown={(e) => { down.current = { mouse: e.pointerType === "mouse", was: open }; }}
      onClick={() => { const d = down.current; down.current = null; setOpen(d ? d.mouse || !d.was : !open); }}><svg className="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 7.5v5.5M12 16.4v.1" /></svg></button>
    <span role="tooltip" id={id} hidden={!open} onMouseDown={(e) => e.preventDefault()}>{RULES[rule].map((x) => <span key={x}>{x}</span>)}</span></span>;
}
