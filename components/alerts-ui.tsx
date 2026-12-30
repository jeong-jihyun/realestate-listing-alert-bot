"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { addPush, dropChannel, dropPush, endEmail, pushKey, readAll, saveRule, sendTest, setKind, setRule, startEmail, startTelegram, unread } from "@/app/alert-actions";
import { areaName, cleanRule, DEPOSITS, inArea, KINDS, matches, MAX_RULES, newRule, RENTS, ruleName, ruleText, type Fit, type Rule } from "@/lib/alerts";
import { won } from "@/lib/calc";
import { regionOf, sidos } from "@/lib/regions";
type R = { error?: string; url?: string; text?: string };
function useDo() { const [r, setR] = useState<R>({}), [p, go] = useTransition(), router = useRouter(); return { r, setR, p, run: (f: () => Promise<R>, then?: (r: R) => void) => go(async () => { setR({}); const x = await f().catch(() => ({ error: "잠시 뒤 다시 해 주세요." }) as R); setR(x); if (!x.error) then?.(x); router.refresh(); }) }; }
const Says = ({ r }: { r: R }) => <>{r.text && <p className="note" role="status">{r.text}</p>}{r.error && <p className="err" role="alert">{r.error}</p>}</>;
const Switch = ({ on, label, flip, busy }: { on: boolean; label: string; flip: () => void; busy: boolean }) => <button type="button" className="sw" role="switch" aria-checked={on} aria-label={label} disabled={busy} onClick={flip} />;
export function ReadAll({ on }: { on: boolean }) { useEffect(() => { if (on) void readAll().then(() => dispatchEvent(new Event("sf-read"))); }, [on]); return null; }
/** 위쪽 종 그림 옆의 빨간 점 */
export function BellDot() { const [n, setN] = useState(0), path = usePathname(); useEffect(() => { const zero = () => setN(0); addEventListener("sf-read", zero); return () => removeEventListener("sf-read", zero); }, []); useEffect(() => { if (path !== "/alerts" && /(^|; )sf_in=1/.test(document.cookie)) unread().then(setN).catch(() => {}); }, [path]); return n ? <i className="dot1"><span className="hid">새 알림 {n}개</span></i> : null; }

type Now = Fit & { img: string };
const Pics = ({ l }: { l: Now[] }) => (l.length ? <div className="pcs">{l.slice(0, 8).map((h) => <span key={h.img}><img src={h.img} alt="" loading="lazy" /></span>)}</div> : null);
export function Rules({ list, off, now, linked }: { list: { id: string; on: boolean; data: Rule }[]; off: string[]; now: Now[]; linked: boolean }) {
  const [e, setE] = useState<{ id: string | null; d: Rule } | null>(null), [made, setMade] = useState(false), { r, setR, p, run } = useDo();
  const open = (id: string | null, d: Rule) => { setE({ id, d }); setR({}); setMade(false); scrollTo(0, 0); };
  if (e) return <Edit at={e} now={now} busy={p} r={r} back={() => setE(null)} save={(d) => run(() => saveRule(e.id, d), () => { setE(null); setMade(true); scrollTo(0, 0); })} />;
  return <div className="cd">{made && <p className="note" role="status">저장했습니다.{!linked && <> 알림이 가려면 <a className="act" href="/alerts?t=way">받는 방법</a>에서 받을 곳을 연결하세요.</>}</p>}<Says r={r} />
    {list.map((x) => { const l = now.filter((h) => matches(x.data, h)); return <div className="who" key={x.id}><div className="rw"><h3>{ruleName(x.data)}</h3><Switch on={x.on} busy={p} label={`${ruleName(x.data)} 알림`} flip={() => run(() => setRule(x.id, !x.on))} /></div><p>{ruleText(x.data)}</p><p className="m sm">{x.on ? `지금 맞는 집 ${l.length}곳 (견본 포함)` : "알림을 꺼 두었습니다."}</p><Pics l={l} /><div className="act2" style={{ marginTop: 0 }}><button type="button" onClick={() => open(x.id, x.data)}>고치기</button><button type="button" disabled={p} onClick={() => confirm("이 조건을 지울까요?") && run(() => setRule(x.id, null))}>지우기</button></div></div>; })}
    {!list.length && !made && <p className="note">아직 조건이 없습니다. 조건을 만들면 맞는 집이 올라올 때 사진과 함께 알려 드립니다.</p>}
    {list.length < MAX_RULES && <button type="button" className="btn" onClick={() => open(null, newRule)}>조건 만들기</button>}<p className="m sm">조건은 {MAX_RULES}개까지 만들 수 있습니다.</p>
    <section className="sec" style={{ marginTop: 16 }}><div className="hd" style={{ marginBottom: 0 }}><h2>무엇을 알릴까요</h2></div>{KINDS.map(([k, n, t]) => <div className="rw b" key={k}><div><b>{n}</b><p className="m sm">{t}</p></div><Switch on={!off.includes(k)} busy={p} label={n} flip={() => run(() => setKind(k, off.includes(k)))} /></div>)}</section></div>;
}
function Edit({ at, now, busy, r, back, save }: { at: { id: string | null; d: Rule }; now: Now[]; busy: boolean; r: R; back: () => void; save: (d: Rule) => void }) {
  const [d, setD] = useState(at.d), set = (x: Partial<Rule>) => setD((o) => cleanRule({ ...o, ...x })), sido = regionOf(d.area)?.sido ?? d.area, l = now.filter((h) => matches(d, h));
  const deal = (v: Rule["deal"]) => set({ deal: v, deposit: v === "월세" ? 10000 : 30000, rent: 90 });
  return <form className="cd" onSubmit={(e) => { e.preventDefault(); save(d); }}><div><button type="button" className="back" onClick={back}>← 내 조건</button><h2>{at.id ? "조건 고치기" : "조건 만들기"}</h2></div>
    <div className="fm"><div className="f w" role="group" aria-label="계약 방식"><b>계약 방식</b><div className="seg">{(["전세", "월세"] as const).map((v) => <button key={v} type="button" aria-pressed={d.deal === v} onClick={() => deal(v)}>{v}</button>)}</div></div>
      <label className="f h">시·도<select value={sido} onChange={(e) => set({ area: e.target.value })}>{Object.keys(sidos).map((s) => <option key={s}>{s}</option>)}</select></label><label className="f h">시·군·구<select value={d.area} onChange={(e) => set({ area: e.target.value })}><option value={sido}>전체</option>{sidos[sido].map(([c, n]) => <option key={c} value={c}>{n}</option>)}</select></label>
      <label className="f h">{d.deal === "전세" ? "전세금" : "보증금"}<select value={d.deposit} onChange={(e) => set({ deposit: +e.target.value })}>{DEPOSITS[d.deal].map((v) => <option key={v} value={v}>{won(v)} 이하</option>)}</select></label>{d.deal === "월세" && <label className="f h">월세<select value={d.rent} onChange={(e) => set({ rent: +e.target.value })}>{RENTS.map((v) => <option key={v} value={v}>{v}만원 이하</option>)}</select></label>}
      <label className="f h">방 수<select value={d.rooms} onChange={(e) => set({ rooms: +e.target.value })}>{["상관없음", "1개 이상", "2개 이상", "3개 이상"].map((v, i) => <option key={v} value={i}>{v}</option>)}</select></label>
      <div className="f w" role="group" aria-label="꼭 필요한 것"><b>꼭 필요한 것</b><div className="chips"><button type="button" aria-pressed={d.lift} onClick={() => set({ lift: !d.lift })}>승강기</button><button type="button" aria-pressed={d.pet} onClick={() => set({ pet: !d.pet })}>반려동물 가능</button></div></div></div>
    <div className="cd" style={{ borderTop: "1px solid var(--line)", paddingTop: 16 }}><p><b>지금 맞는 집 {l.length}곳</b> <span className="m sm">견본 포함</span></p>{l.length ? <Pics l={l} /> : <p className="m sm">{now.some((h) => inArea(d.area, h.code)) ? "지금은 없지만, 새로 올라오면 알려 드립니다." : `${areaName(d.area)}에는 아직 올라온 집이 없습니다. 새로 올라오면 알려 드립니다.`}</p>}<Says r={r} /><button className="btn" disabled={busy}>{busy ? "저장하는 중" : "이 조건으로 알림 받기"}</button></div></form>;
}

type Way = { kind: string; ok: boolean; addr: string | null };
const b64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
export function Ways({ list, open, said, bad }: { list: Way[]; open: { t: boolean; e: boolean; k: boolean }; said: string; bad: string }) {
  const { r, setR, p, run } = useDo(), get = (k: string) => list.find((x) => x.kind === k), [mail, setMail] = useState<"" | "addr" | "code">(""), [a, setA] = useState(""), [c, setC] = useState(""), [link, setLink] = useState("");
  const [push, setPush] = useState<"wait" | "on" | "off" | "no" | "ios" | "deny">("wait"), router = useRouter(), t = get("t"), e = get("e"), k = get("k");
  useEffect(() => { void (async () => {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), app = matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
    if (ios && !app) return setPush("ios"); if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return setPush("no"); if (Notification.permission === "denied") return setPush("deny");
    const s = await (await navigator.serviceWorker.getRegistration("/sw.js"))?.pushManager.getSubscription(); setPush(s ? "on" : "off"); if (s) void addPush(JSON.parse(JSON.stringify(s)));
  })().catch(() => setPush("no")); }, []);
  // 텔레그램에서 '시작'을 누르고 돌아오면 연결된 상태로 바뀝니다
  useEffect(() => { if (!link || t?.ok) return; const f = () => { if (!document.hidden) router.refresh(); }, i = setInterval(f, 4000), z = setTimeout(() => clearInterval(i), 300000); document.addEventListener("visibilitychange", f); return () => { clearInterval(i); clearTimeout(z); document.removeEventListener("visibilitychange", f); }; }, [link, t?.ok, router]);
  const onPush = () => run(async () => {
    if ((await Notification.requestPermission()) !== "granted") { setPush(Notification.permission === "denied" ? "deny" : "off"); return { error: "알림을 허용해야 켤 수 있습니다." }; }
    const key = await pushKey(); if (!key) return { error: "로그인이 필요합니다." }; await navigator.serviceWorker.register("/sw.js"); const g = await navigator.serviceWorker.ready, old = await g.pushManager.getSubscription(); if (old) await old.unsubscribe();
    const s = await g.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(key) }), x = await addPush(JSON.parse(JSON.stringify(s))); if (x.error) await s.unsubscribe(); else setPush("on"); return x;
  });
  const offPush = () => run(async () => { const s = await (await navigator.serviceWorker.getRegistration("/sw.js"))?.pushManager.getSubscription(); if (s) { await dropPush(s.endpoint); await s.unsubscribe(); } setPush("off"); return {}; });
  const cut = (x: string) => <button type="button" className="lk1" disabled={p} onClick={() => run(() => dropChannel(x), () => { setLink(""); })}>끊기</button>, soon = <span className="m sm">준비 중</span>, broke = "연결이 끊어졌습니다. 다시 연결해 주세요.";
  const Row = (x: { n: string; d: React.ReactNode; b: React.ReactNode; children?: React.ReactNode }) => <div className="rw b"><div><b>{x.n}</b><p className="m sm">{x.d}</p></div>{x.b}{x.children && <div className="w1">{x.children}</div>}</div>;
  return <div className="cd"><p className="note">한 가지만 연결해도 됩니다. 연결하지 않아도 ‘받은 알림’에는 남습니다.</p>{said && !r.error && !r.text && <p className="note" role="status">{said}</p>}{bad && !r.error && !r.text && <p className="err" role="alert">{bad}</p>}<Says r={r} /><div>
    {Row({ n: "텔레그램", d: t?.ok ? "연결됨" : t ? broke : "집 사진과 버튼이 함께 옵니다. 텔레그램에서 ‘시작’만 누르면 끝납니다.", b: t?.ok ? cut("t") : !open.t ? soon : <button type="button" className="lk1" disabled={p} onClick={() => run(startTelegram, (x) => setLink(x.url ?? ""))}>연결</button>, children: link && !t?.ok && <div className="cd"><a className="btn" href={link} target="_blank" rel="noreferrer">텔레그램 열기</a><p className="m sm">텔레그램에서 맨 아래 <b>시작</b>을 누른 뒤 이 화면으로 돌아오세요.</p></div> })}
    {Row({ n: "이메일", d: e?.ok ? `연결됨: ${e.addr}` : e ? "메일이 도착하지 않는 주소입니다. 다시 넣어 주세요." : "주소로 확인 번호를 보냅니다.", b: e?.ok ? cut("e") : !open.e ? soon : !mail && <button type="button" className="lk1" onClick={() => { setMail("addr"); setR({}); }}>주소 넣기</button>, children: !e?.ok && mail && <form className="cd" onSubmit={(x) => { x.preventDefault(); if (mail === "addr") run(() => startEmail(a), () => { setMail("code"); setC(""); }); else run(() => endEmail(c), () => setMail("")); }}>{mail === "addr" ? <label className="f">이메일 주소<input type="email" autoComplete="email" inputMode="email" required value={a} onChange={(x) => setA(x.target.value)} placeholder="name@example.com" /></label> : <><p className="sm">{a}(으)로 확인 번호를 보냈습니다. 보이지 않으면 스팸함도 확인하세요.</p><label className="f">확인 번호 여섯 자리<input type="text" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={c} onChange={(x) => setC(x.target.value.replace(/\D/g, ""))} /></label></>}<button className="btn" disabled={p}>{p ? "잠시만요" : mail === "addr" ? "확인 번호 받기" : "연결하기"}</button>{mail === "code" && <button type="button" className="m sm" style={{ minHeight: 44 }} onClick={() => { setMail("addr"); setR({}); }}>주소 고치기</button>}</form> })}
    {Row({ n: "휴대폰 앱 알림", d: push === "on" ? "이 기기에서 켜짐" : push === "ios" ? "아이폰은 홈 화면에 앱을 추가해야 켤 수 있습니다." : push === "deny" ? "이 브라우저에서 알림이 막혀 있습니다. 브라우저의 사이트 설정에서 알림을 허용한 뒤 다시 열어 주세요." : push === "no" ? "이 브라우저에서는 쓸 수 없습니다. 크롬이나 삼성 인터넷에서 열어 주세요." : "이 기기로 바로 옵니다.", b: push === "on" ? <button type="button" className="lk1" disabled={p} onClick={offPush}>끄기</button> : push === "off" ? <button type="button" className="lk1" disabled={p} onClick={onPush}>켜기</button> : <span />, children: push === "ios" && <ol className="stp"><li>사파리에서 이 화면을 열고 <b>공유</b> 단추를 누릅니다.</li><li><b>홈 화면에 추가</b>를 누릅니다.</li><li>홈 화면에 생긴 앱을 열어 이곳에서 켭니다.</li></ol> })}
    {Row({ n: "카카오톡", d: k?.ok ? "연결됨. ‘나와의 채팅’으로 보냅니다." : k ? broke : "‘나와의 채팅’으로 집 사진과 함께 옵니다. 소리가 나지 않을 수 있어 다른 방법과 함께 쓰는 편이 좋습니다.", b: k?.ok ? cut("k") : !open.k ? soon : <a className="lk1" href="/api/auth/kakao?talk">연결</a> })}</div>
    <button type="button" className="btn l" disabled={p} onClick={() => run(sendTest)}>{p ? "잠시만요" : "시험 알림 보내기"}</button></div>;
}
