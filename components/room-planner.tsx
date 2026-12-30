"use client";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Num } from "./calcs";
// 단위는 센티미터. 가구 크기는 흔히 쓰는 치수의 어림값입니다.
const catalog: [string, number, number][] = [["싱글 침대", 100, 200], ["슈퍼싱글 침대", 110, 200], ["퀸 침대", 150, 200], ["책상", 120, 60], ["옷장", 100, 60], ["2인 소파", 160, 85], ["4인 식탁", 120, 75], ["책장", 80, 30], ["냉장고", 70, 75], ["세탁기", 60, 65]];
type Item = { id: number; name: string; w: number; h: number; x: number; y: number };
const clamp = (v: number, a: number, b: number) => Math.min(Math.max(v, a), Math.max(a, b));
export function RoomPlanner() {
  const q = useSearchParams(), init = (k: string, d: string) => { const v = Number(q.get(k)); return v >= 1 && v <= 12 ? String(v) : d; };
  const [w, setW] = useState(init("w", "3.4")), [d, setD] = useState(init("d", "3.9"));
  const W = clamp((Number(w) || 1) * 100, 100, 1200), H = clamp((Number(d) || 1) * 100, 100, 1200);
  const [items, setItems] = useState<Item[]>([{ id: 1, name: "슈퍼싱글 침대", w: 110, h: 200, x: 0, y: 0 }]), [sel, setSel] = useState<number | null>(1);
  const next = useRef(2), svg = useRef<SVGSVGElement>(null), drag = useRef<{ id: number; dx: number; dy: number } | null>(null);
  const put = (i: Item): Item => ({ ...i, x: clamp(i.x, 0, W - i.w), y: clamp(i.y, 0, H - i.h) });
  const L = items.map(put), over = (a: Item) => a.w > W || a.h > H || L.some((b) => b.id !== a.id && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h);
  const pt = (e: PointerEvent) => { const m = svg.current!.getScreenCTM()!.inverse(), p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m); return p; };
  const move = (id: number, f: (i: Item) => Partial<Item>) => setItems((l) => l.map((i) => (i.id === id ? put({ ...put(i), ...f(put(i)) }) : i)));
  const add = ([name, iw, ih]: (typeof catalog)[number]) => { const id = next.current++; let spot = { x: 0, y: 0 }; out: for (let y = 0; y + ih <= H; y += 10) for (let x = 0; x + iw <= W; x += 10) if (!L.some((b) => x < b.x + b.w && b.x < x + iw && y < b.y + b.h && b.y < y + ih)) { spot = { x, y }; break out; } setItems([...items, { id, name, w: iw, h: ih, ...spot }]); setSel(id); };
  const key = (e: KeyboardEvent, id: number) => { const m: Record<string, [number, number]> = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }; const v = m[e.key]; if (v) { e.preventDefault(); move(id, (i) => ({ x: i.x + v[0], y: i.y + v[1] })); } };
  const used = L.reduce((a, i) => a + i.w * i.h, 0), free = Math.max(0, Math.round((1 - used / (W * H)) * 100)), clash = L.some(over), s = L.find((i) => i.id === sel);
  return <div className="two"><div>
    <div className="plan"><svg ref={svg} viewBox={`-8 -8 ${W + 16} ${H + 16}`} role="group" aria-label="방 평면. 가구를 끌어서 옮기세요" onPointerMove={(e) => { const g = drag.current; if (g) { const p = pt(e); move(g.id, () => ({ x: Math.round((p.x - g.dx) / 5) * 5, y: Math.round((p.y - g.dy) / 5) * 5 })); } }} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}>
      <rect x={-4} y={-4} width={W + 8} height={H + 8} fill="#f6f3ef" stroke="#1f1b18" strokeWidth={8} />
      {Array.from({ length: Math.ceil(W / 100) - 1 }, (_, i) => <path key={`x${i}`} d={`M${(i + 1) * 100} 0V${H}`} stroke="#e2d9cf" strokeWidth={1.5} />)}{Array.from({ length: Math.ceil(H / 100) - 1 }, (_, i) => <path key={`y${i}`} d={`M0 ${(i + 1) * 100}H${W}`} stroke="#e2d9cf" strokeWidth={1.5} />)}
      {L.map((i) => <g key={i.id} tabIndex={0} role="button" aria-pressed={sel === i.id} aria-label={`${i.name}, 화살표로 이동`} onFocus={() => setSel(i.id)} onKeyDown={(e) => key(e, i.id)} onPointerDown={(e) => { const p = pt(e); drag.current = { id: i.id, dx: p.x - i.x, dy: p.y - i.y }; setSel(i.id); svg.current!.setPointerCapture(e.pointerId); }}>
        <rect x={i.x + 2} y={i.y + 2} width={i.w - 4} height={i.h - 4} rx={6} fill={over(i) ? "#f3b7a4" : "#fff"} stroke={sel === i.id ? "#a4472a" : "#1f1b18"} strokeWidth={sel === i.id ? 6 : 3} /><text x={i.x + i.w / 2} y={i.y + i.h / 2} textAnchor="middle" dominantBaseline="middle" fontSize={Math.min(22, i.w / (i.name.length * 0.95))} fontWeight={700} fill="#1f1b18">{i.name}</text></g>)}
    </svg></div>
    <p className="m sm" style={{ marginTop: 8 }}>눈금 한 칸은 1미터입니다. 가구를 손가락으로 끌어 옮기세요.</p></div>
    <div style={{ display: "grid", gap: 16 }}><div className="two" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}><Num label="가로 (m)" value={w} set={setW} max={12} step={0.1} /><Num label="세로 (m)" value={d} set={setD} max={12} step={0.1} /></div>
      <div className="out" aria-live="polite"><strong style={{ fontSize: 24 }}>{clash ? "겹치거나 방보다 큰 가구가 있어요" : `바닥이 ${free}% 남아요`}</strong><span className="m">{clash ? "붉은 가구를 옮기거나 돌려 보세요." : "문이 열리는 자리와 다닐 길 60cm를 남겨 두세요."}</span></div>
      {s && <div style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr" }}><button type="button" className="btn l" onClick={() => move(s.id, (i) => ({ w: i.h, h: i.w }))}>{s.name} 돌리기</button><button type="button" className="btn l" onClick={() => { setItems(items.filter((i) => i.id !== s.id)); setSel(null); }}>빼기</button></div>}
      <div><h3 style={{ marginBottom: 8 }}>가구 넣기</h3><div className="chips" style={{ flexWrap: "wrap" }}>{catalog.map((c) => <button key={c[0]} type="button" onClick={() => add(c)}>{c[0]}</button>)}</div></div></div></div>;
}
