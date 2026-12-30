"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { won } from "@/lib/calc";
import { ALL, BANDS, growth, KINDS, monthText, pick, type Region, type Trend } from "@/lib/deals";
import { looks } from "@/lib/areas";
import { region } from "@/lib/notices";
import { regionOf, sidos } from "@/lib/regions";
const mem = new Map<string, Region>();
/** undefined는 읽는 중, null은 자료 없음 */
export function useRegions(list: string[]): (Region | null | undefined)[] {
  const key = [...new Set(list)].join(), [got, setGot] = useState<Record<string, Region | null>>({});
  useEffect(() => { let on = true; for (const c of key.split(",")) if (c) { const m = mem.get(c); if (m) { setGot((g) => ({ ...g, [c]: m })); continue; } fetch(`/deals/${c}.json`).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j: Region | null) => { if (j) mem.set(c, j); if (on) setGot((g) => ({ ...g, [c]: j })); }); } return () => { on = false; }; }, [key]);
  return list.map((c) => got[c]);
}
const Chips = ({ label, list, v, set }: { label: string; list: readonly string[]; v: number; set: (n: number) => void }) => <div className="chips" role="group" aria-label={label}>{list.map((x, i) => <button type="button" key={x} aria-pressed={i === v} onClick={() => set(i)}>{x}</button>)}</div>;
const Wait = ({ none }: { none?: boolean }) => <p className="note">{none ? "실거래 자료를 모으고 있습니다. 준비되면 이 자리에 실제 거래 가격이 나옵니다." : "실거래 자료를 읽는 중입니다."}</p>;
const Src = ({ d }: { d: Region }) => <p className="m sm" style={{ marginTop: 14 }}>국토교통부 전월세 실거래가, {monthText(d.now)} 계약. 가격은 갱신 계약을 뺀 중간값이고 월세에는 보증금 비중이 큰 계약을 넣지 않았습니다. 임대아파트 계약이 섞이면 낮게 보일 수 있고, 같은 동네라도 층과 연식에 따라 차이가 큽니다.</p>;
const href = (code: string, dong: string) => `/area/prices?c=${code}&d=${encodeURIComponent(dong)}`;

/** 역 둘레 동네끼리 월세 비교 */
export function Around({ list }: { list: [code: string, dong: string][] }) {
  const [b, setB] = useState(0), all = useRegions(list.map((x) => x[0]));
  const head = <h3 style={{ margin: "24px 0 10px" }}>둘레 동네 월세 비교</h3>;
  if (all.some((x) => x === undefined)) return <>{head}<Wait /></>;
  const have = all.find((x) => x); if (!have) return <>{head}<Wait none /></>;
  const rows = list.map(([code, dong], i) => ({ code, dong, r: pick(all[i]?.dongs.find((x) => x.n === dong), ALL, b) })).sort((x, y) => (y.r?.[6] ?? 0) - (x.r?.[6] ?? 0)), top = Math.max(1, ...rows.map((x) => x.r?.[6] ?? 0));
  return <>{head}<Chips label="집 크기" list={BANDS} v={b} set={setB} />
    <div className="ba">{rows.map(({ code, dong, r }) => <Link key={code + dong} href={href(code, dong)}><span>{dong}</span><span><i style={{ width: `${((r?.[6] ?? 0) / top) * 100}%` }} /></span><b>{r?.[6] ? `월 ${r[6]}만원` : "거래 적음"}</b></Link>)}</div>
    <p className="m sm">동네를 누르면 보증금과 전세까지 볼 수 있습니다.</p><Src d={have} /></>;
}

/** 견본 집이 있는 동네에서 실제로 거래된 값 */
export function DongPrice({ code, dong, kind, b }: { code: string; dong: string; kind: number; b: number }) {
  const [d] = useRegions([code]), r = pick(d?.dongs.find((x) => x.n === dong), kind, b);
  return <><h2>{dong}에서 실제로 거래된 값</h2><p className="m" style={{ margin: "4px 0 12px" }}>{KINDS[kind]}, {BANDS[b]}</p>
    {d === undefined ? <Wait /> : d === null ? <Wait none /> : <>{r ? <dl className="spx"><div className="w"><dt>전세 중간값</dt><dd>{r[3] ? `${won(r[3])} (${r[2]}건)` : "거래 적음"}</dd></div><div className="w"><dt>월세 중간값</dt><dd>{r[6] ? `보증금 ${won(r[5])}, 월 ${r[6]}만원 (${r[4]}건)` : "거래 적음"}</dd></div></dl> : <p className="note">최근 석 달 동안 거래가 5건보다 적어 중간값을 보여 드리지 않습니다.</p>}<Src d={d} /><Link className="btn l" style={{ marginTop: 14 }} href={href(code, dong)}>{dong} 시세 더 보기</Link></>}</>;
}

/** 전국 동네 시세 찾기 */
export function DealFinder({ code: c0, dong: d0 }: { code?: string; dong?: string }) {
  const first = regionOf(c0 ?? "") ?? regionOf("11440")!;
  const [code, setCode] = useState(first.code), [kind, setKind] = useState<number>(ALL), [bPick, setB] = useState<number | null>(null), [wayPick, setWay] = useState<number | null>(null), [q, setQ] = useState(regionOf(c0 ?? "") ? (d0 ?? "") : ""), [max, setMax] = useState(20);
  const at = regionOf(code)!, [d] = useRegions([code]), w = q.replace(/\s+/g, "");
  // 동네를 눌러 들어왔을 때는 그 동네에서 거래가 가장 많은 크기와 계약 방식으로 엽니다
  const best = (code === first.code && d0 ? d?.dongs.find((x) => x.n === d0)?.r ?? [] : []).filter((r) => r[0] === ALL).flatMap((r) => [[r[2], r[1], 0], [r[4], r[1], 1]]).sort((x, y) => y[0] - x[0])[0];
  const b = bPick ?? best?.[1] ?? 0, way = wayPick ?? best?.[2] ?? 1;
  const every = (d?.dongs ?? []).map((x) => ({ x, r: pick(x, kind, b) })).filter(({ r }) => (way ? r?.[6] : r?.[3])).sort((p, z) => (way ? p.r![6] - z.r![6] : p.r![3] - z.r![3])), top = Math.max(1, ...every.map(({ r }) => (way ? r![6] : r![3]))), rows = every.filter(({ x }) => !w || x.n.includes(w));
  const go = (c: string) => { setCode(c); setQ(""); setMax(20); };
  return <>
    <div className="fl"><label className="f">시도<select value={at.sido} onChange={(e) => go(sidos[e.target.value][0][0])}>{Object.keys(sidos).map((x) => <option key={x}>{x}</option>)}</select></label>
      <label className="f">시군구<select value={code} onChange={(e) => go(e.target.value)}>{sidos[at.sido].map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></label>
      <label className="f w">동네 이름<input type="text" value={q} onChange={(e) => { setQ(e.target.value); setMax(20); }} placeholder="예: 망원동" /></label></div>
    <div style={{ display: "grid", gap: 8 }}><Chips label="계약 방식" list={["전세", "월세"]} v={way} set={setWay} /><Chips label="집 종류" list={["전체", ...KINDS.slice(0, ALL)]} v={(kind + 1) % 5} set={(i) => setKind((i + 4) % 5)} /><Chips label="집 크기" list={BANDS} v={b} set={setB} /></div>
    <div style={{ marginTop: 16 }}>{d === undefined ? <Wait /> : d === null ? <Wait none /> : <><p aria-live="polite" style={{ fontWeight: 600 }}>{at.name} 동네 {rows.length}곳, 낮은 값부터</p>
      {rows.length ? <div className="pls" style={{ marginTop: 10 }}>{rows.slice(0, max).map(({ x, r }) => <div key={x.n} className="pr"><h3>{x.n}</h3><b>{way ? `월 ${r![6]}만원` : won(r![3])}</b><span className="ba"><i style={{ width: `${((way ? r![6] : r![3]) / top) * 100}%` }} /></span><span className="m sm">{way ? `보증금 ${won(r![5])} · 거래 ${r![4]}건` : `거래 ${r![2]}건`}</span></div>)}</div> : <p className="note" style={{ marginTop: 10 }}>{q ? "맞는 동네가 없거나 거래가 5건보다 적습니다." : "최근 석 달 동안 5건 넘게 거래된 동네가 없습니다."} 크기나 종류를 바꿔 보세요.</p>}
      {rows.length > max && <button type="button" className="btn l" style={{ marginTop: 16 }} onClick={() => setMax(max + 20)}>{Math.min(20, rows.length - max)}곳 더 보기</button>}<Src d={d} />{kind === 2 || kind === ALL ? <p className="m sm" style={{ marginTop: 6 }}>단독·다가구는 전용면적이 아니라 계약면적으로 신고되어 다른 집보다 넓게 잡힐 수 있습니다.</p> : null}</>}</div>
  </>;
}

/** 작년 같은 석 달보다 전월세 계약이 많이 늘어난 동네 */
export function Rising({ t, n, open }: { t: Trend; n: number; open?: boolean }) {
  const [s, setS] = useState("전국"); if (!t.at) return <Wait none />;
  const l = t.list.filter((x) => s === "전국" || regionOf(x[0])?.sido === s).slice(0, n);
  return <>
    {open && <label className="f" style={{ maxWidth: 280, marginBottom: 14 }}>지역<select value={s} onChange={(e) => setS(e.target.value)}>{["전국", ...Object.keys(sidos)].map((x) => <option key={x}>{x}</option>)}</select></label>}
    {l.length ? <div className="hot">{l.map(([code, dong, a, p], i) => { const r = regionOf(code)!, look = looks[`${code} ${dong}`]; return <details key={code + dong} open={open && i === 0}><summary><span><strong>{dong}</strong><br /><span className="m">{region(r.sido)} {r.name !== r.sido && r.name}</span></span><span className="up1">계약 {growth(a, p)}% 늘음</span></summary><div className="in"><p>석 달 계약이 작년 {p.toLocaleString("ko-KR")}건에서 올해 {a.toLocaleString("ko-KR")}건이 됐습니다.</p>{look && <p>{look}</p>}<Link href={href(code, dong)}>{dong} 시세 보기</Link></div></details>; })}</div> : <p className="note">이 지역에는 조건에 맞는 동네가 없습니다.</p>}
    {open && <p className="m sm" style={{ marginTop: 14 }}>국토교통부 전월세 실거래가에서 {monthText(t.now)}과 작년 같은 달을 비교했습니다. 올해 100건, 작년 50건이 넘는 동네만 넣었고 갱신 계약도 셉니다. 새 아파트 단지가 입주하면 크게 늘어 보일 수 있습니다. 집값이 오른다는 뜻은 아닙니다.</p>}
  </>;
}
