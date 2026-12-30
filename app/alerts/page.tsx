import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link";
import { AlertPreview } from "@/components/alert-preview"; import { ReadAll, Rules, Ways } from "@/components/alerts-ui"; import { Top } from "@/components/ui";
import { cleanRule, fitOf, LABEL, type Fit, type Kind } from "@/lib/alerts"; import { me } from "@/lib/auth"; import { db, hasDb } from "@/lib/db"; import { homes } from "@/lib/homes"; import { sidos } from "@/lib/regions"; import { kakaoOn } from "@/lib/oauth"; import { mailOn, telegramOn } from "@/lib/send";
export const metadata: Metadata = hidden("알림");
const TABS = [["in", "받은 알림"], ["rule", "내 조건"], ["way", "받는 방법"], ["see", "도착 모습"]] as const;
const ago = (d: Date) => { const m = Math.floor((Date.now() - +d) / 60000); return m < 1 ? "방금" : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.floor(m / 60)}시간 전` : m < 10080 ? `${Math.floor(m / 1440)}일 전` : new Date(+d + 324e5).toISOString().slice(0, 10).replaceAll("-", "."); };
type Q = { t?: string; k?: string; ok?: string; e?: string };
export default async function Page({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams, t = TABS.some(([k]) => k === q.t) ? q.t! : "in", u = hasDb ? await me() : null;
  return <div className="nar"><Top title="알림" /><nav className="tb4" aria-label="알림 메뉴">{TABS.map(([k, n]) => <Link key={k} href={k === "in" ? "/alerts" : `/alerts?t=${k}`} aria-current={t === k ? "page" : undefined}>{n}</Link>)}</nav>
    {t === "see" ? <AlertPreview /> : !u ? <div className="note" style={{ display: "grid", gap: 14 }}><p>{t === "in" ? "조건을 만들어 두면 맞는 집이 올라올 때 사진과 함께 알려 드립니다." : t === "rule" ? "지역과 가격을 정해 두면 맞는 집만 골라 알려 드립니다." : "텔레그램, 이메일, 휴대폰 앱 알림, 카카오톡으로 받을 수 있습니다."} 로그인이 필요합니다.</p><Link className="btn" href={`/login?next=${encodeURIComponent(`/alerts?t=${t}`)}`}>로그인하기</Link></div> : t === "in" ? <Inbox user={u.id} kind={q.k} /> : t === "rule" ? <RuleTab user={u.id} /> : <WayTab user={u.id} q={q} />}</div>;
}
async function Inbox({ user, kind }: { user: string; kind?: string }) {
  const sql = await db(), k = kind && Object.hasOwn(LABEL, kind) ? (kind as Kind) : null, l = await sql`select id, kind, title, name, lines, img, url, read_at, created_at from alerts where user_id = ${user} ${k ? sql`and kind = ${k}` : sql``} order by created_at desc limit 100`;
  return <><div className="chips" style={{ marginBottom: 18 }}><Link href="/alerts" aria-current={k ? undefined : "true"}>전체</Link>{Object.entries(LABEL).map(([x, n]) => <Link key={x} href={`/alerts?k=${x}`} aria-current={k === x ? "true" : undefined}>{n}</Link>)}</div>
    {l.length ? <div className="nl">{l.map((a) => <Link key={a.id} href={a.url}><span className="pc">{a.img === "notice" ? <><img src="/photo/nowon-cut.jpg" alt="" loading="lazy" /><span className="ex">참고 그림</span></> : <img src={`/api/cover/${a.img}?one`} alt="" loading="lazy" />}</span><span><span className="act sm">{LABEL[a.kind as Kind]}</span> <span className="m sm">{ago(a.created_at)}</span>{!a.read_at && <span className="ex" style={{ marginLeft: 6 }}>새 알림</span>}<h3>{a.name}</h3><p>{a.lines[0]}</p>{a.lines[1] && <p className="m sm">{a.lines.slice(1).join(" · ")}</p>}</span></Link>)}</div> : <div className="note" style={{ display: "grid", gap: 14 }}><p>{k ? "이 종류의 알림은 아직 없습니다." : "아직 받은 알림이 없습니다. 조건을 만들면 맞는 집이 올라올 때 알려 드립니다."}</p>{!k && <Link className="btn" href="/alerts?t=rule">조건 만들기</Link>}</div>}
    {l.some((a) => a.kind === "notice") && <p className="m sm" style={{ marginTop: 18 }}>공공임대 공고에는 사진이 없어 집 구조 그림을 붙입니다. 실제 단지의 모습이 아닙니다.</p>}<ReadAll on={l.some((a) => !a.read_at)} /></>;
}
async function RuleTab({ user }: { user: string }) {
  const sql = await db(), [l, [w], live, [c]] = await Promise.all([sql`select id, data, active from rules where user_id = ${user} order by created_at`, sql`select alert_off from users where id = ${user}`, sql`select id, data from listings where status = 'live' order by live_at desc limit 300`, sql`select (select count(*) from channels where user_id = ${user} and ok) + (select count(*) from push_subs where user_id = ${user}) as n`]);
  const now: (Fit & { img: string })[] = [...live.map((x) => ({ ...fitOf(x.data), img: `/api/cover/${x.id}?one` })), ...homes.map((h) => ({ code: sidos["서울특별시"].find(([, n]) => n === h.gu)![0], deal: h.kind, deposit: h.deposit, rent: h.rent, rooms: Number(/방 (\d)/.exec(h.rooms)?.[1] ?? 1), lift: h.lift === "있음", pet: h.pet === "가능", img: `/photo/${h.id}-a.jpg` }))];
  return <Rules list={l.map((r) => ({ id: r.id, on: r.active, data: cleanRule(r.data) }))} off={w.alert_off} now={now} linked={Number(c.n) > 0} />;
}
async function WayTab({ user, q }: { user: string; q: Q }) {
  const sql = await db(), l = await sql`select kind, ok, case when kind = 'e' then addr end as addr from channels where user_id = ${user}`;
  return <Ways list={l.map((c) => ({ kind: c.kind, ok: c.ok, addr: c.addr }))} open={{ t: telegramOn(), e: mailOn(), k: kakaoOn() }} said={q.ok === "k" ? "카카오톡을 연결했습니다." : ""} bad={q.e === "k0" ? "카카오톡 메시지 보내기에 동의해야 연결됩니다." : q.e === "k1" ? "카카오톡에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요." : ""} />;
}
