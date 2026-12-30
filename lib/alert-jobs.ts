import "server-only";
import { cleanRule, fitOf, matches, noticeIn, priceChange, priceOf, sendAt, type Kind, type Price } from "./alerts.ts";
import { price } from "./calc.ts";
import { db } from "./db.ts";
import { homes } from "./homes.ts";
import { once } from "./keys.ts";
import { HELP, titleOf, type Listing } from "./listing.ts";
import { listing, toCard } from "./listing-db.ts";
import { dayText, openList, card, today } from "./notices.ts";
import { loadNotices } from "./notices-source.ts";
import { deliver, type Msg } from "./send.ts";
// 알림을 만들고(받은 알림에 남기고) 보낼 때가 된 것을 보냅니다.
const plain = (s: string) => s.replace(/\u00a0/g, " ");
async function put(user: string, key: string, m: Msg, at = sendAt(m.kind)) { const sql = await db(); await sql`insert into alerts (user_id, key, kind, title, name, lines, img, url, send_after) select ${user}, ${key}, ${m.kind}, ${m.title}, ${m.name}, ${m.lines}, ${m.img}, ${m.url}, ${at} where not exists (select 1 from users where id = ${user} and ${m.kind} = any(alert_off)) on conflict (user_id, key) do nothing`; }
/** 보낼 때가 된 알림을 보냅니다. 여러 곳에서 동시에 불려도 한 번만 나갑니다. 잠깐 고장이면 세 번까지 다시 보냅니다. */
export async function flush() {
  const sql = await db(), end = Date.now() + 200000;
  while (Date.now() < end) {
    const l = await sql`update alerts set claimed_at = now(), tries = tries + 1 where id in (select id from alerts where sent_at is null and send_after <= now() and tries < 3 and (claimed_at is null or claimed_at < now() - interval '5 minutes') order by send_after limit 10 for update skip locked) returning *`; if (!l.length) return;
    await Promise.all(l.map(async (a) => { const r = await deliver(a.user_id, a as unknown as Msg, a.done), done = [...a.done, ...Object.keys(r).filter((k) => r[k] !== "retry")], left = Object.values(r).includes("retry") && a.tries < 3; await sql`update alerts set done = ${done}, sent_at = ${left ? null : sql`now()`} where id = ${a.id}`; }));
  }
}
/** 집이 공개될 때: 처음이면 조건이 맞는 사람에게, 가격이 바뀌어 다시 공개되면 저장한 사람에게 */
export async function onLive(id: string) {
  const r = await listing(id); if (r?.status !== "live") return; const sql = await db(), d = r.data as Listing, [x] = await sql`select live_price from listings where id = ${id}`, was = x.live_price as Price | null, now = priceOf(d), moved = priceChange(was, now), c = toCard(r), tag = r.sample ? "[견본] " : "";
  const base = { name: tag + titleOf(d), img: id, url: `/homes/u/${id}` }, told = new Set([r.user_id]);
  if (moved) for (const s of await sql`select user_id from saved where home = ${`u:${id}`} and user_id <> ${r.user_id}`) { told.add(s.user_id); await put(s.user_id, `p:${id}:${+r.live_at!}`, { ...base, kind: "price", title: "저장한 집의 가격이 바뀌었어요", lines: [moved, `${c.sqm}㎡ · ${c.floor}`, c.where] }); }
  if (!was || moved) for (const u of await sql`select user_id, json_agg(data) as l from rules where active and user_id <> ${r.user_id} group by user_id`) if (!told.has(u.user_id) && u.l.some((q: unknown) => matches(cleanRule(q), fitOf(d)))) await put(u.user_id, `n:${id}`, { ...base, kind: "home", title: "조건에 맞는 새 집이에요", lines: [plain(price(now.deposit, now.rent)), `${c.sqm}㎡ · ${c.floor}`, c.where] });
  await sql`update listings set live_price = ${sql.json(now)} where id = ${id}`; await flush();
}
/** 문의나 답장이 왔을 때. 같은 대화에서 3분 안에 이어 쓴 글은 한 번만 알립니다. */
export async function onMessage(thread: string, sender: string) {
  const sql = await db(), [t] = await sql`select t.asker, l.id, l.user_id, l.data, l.demo, l.status, l.sample, m.id as mid, m.body from threads t join listings l on l.id = t.listing_id join lateral (select id, body from messages where thread_id = t.id and sender = ${sender} order by id desc limit 1) m on true where t.id = ${thread}`; if (!t) return;
  const to = t.asker === sender ? t.user_id : t.asker, url = `/messages/${thread}`; if (to === sender) return;
  const [near] = await sql`select 1 from alerts where user_id = ${to} and url = ${url} and read_at is null and created_at > now() - interval '3 minutes'`; if (near) return;
  await put(to, `m:${t.mid}`, { kind: "talk", title: to === t.user_id ? "새 문의가 왔어요" : "답장이 왔어요", name: (t.sample ? "[견본] " : "") + titleOf(t.data), lines: [`“${t.body.replace(/\s+/g, " ").slice(0, 120)}${t.body.length > 120 ? "…" : ""}”`], img: t.demo === HELP ? "sangam" : (t.demo ?? t.id), url }); await flush();
}
/** 로그인하지 않은 사람이 운영자에게 남긴 문의 */
export async function onNote(admin: string, id: string, body: string) { await put(admin, `g:${id}`, { kind: "talk", title: "새 문의가 왔어요", name: "운영자에게 문의 (로그인 안 한 분)", lines: [`“${body.replace(/\s+/g, " ").slice(0, 120)}${body.length > 120 ? "…" : ""}”`], img: "sangam", url: "/admin" }); await flush(); }
/** 새 공공임대 공고를 지역에 맞춰 한 사람에 한 통으로 모읍니다. 맨 처음에는 지금 있는 공고를 '본 것'으로만 적어 둡니다. */
export async function morning(force = false) {
  const h = (new Date().getUTCHours() + 9) % 24, day = today(); if (!force && (h < 8 || h > 11)) return "시간 아님";
  const r = await loadNotices(); if (!r.ok) return "공고를 읽지 못함"; if (!(await once(`morning:${day}`))) return "오늘은 이미 함";
  const sql = await db(), [n] = await sql`select count(*)::int as n from seen_notices`, ids = r.list.map((x) => x.id), fresh = new Set(ids.length ? (await sql`insert into seen_notices (id) select unnest(${ids}::text[]) on conflict do nothing returning id`).map((x) => x.id) : []);
  await sql`delete from app_keys where k like 'morning:%' and created_at < now() - interval '7 days'`; await sql`delete from link_codes where created_at < now() - interval '1 day'`; await sql`delete from alerts where created_at < now() - interval '90 days'`; await sql`delete from notes where created_at < now() - interval '90 days'`;
  if (!n.n) return `처음: ${ids.length}건을 적어 둠`; const l = openList(r.list.filter((x) => fresh.has(x.id)), day); if (!l.length) return "새 공고 없음"; let sent = 0;
  for (const u of await sql`select user_id, json_agg(data) as l from rules where active group by user_id`) { const areas = u.l.map((q: unknown) => cleanRule(q).area), hit = l.filter((x) => areas.some((a: string) => noticeIn(a, x))); if (!hit.length) continue; sent++; const f = hit[0], c = card(f), k: Kind = "notice"; await put(u.user_id, `h:${day}`, { kind: k, title: hit.length > 1 ? `내 지역에 새 공고가 ${hit.length}건 있어요` : "내 지역에 새 공고가 있어요", name: hit.length > 1 ? `${f.name} 외 ${hit.length - 1}건` : f.name, lines: hit.length > 1 ? hit.slice(0, 4).map((x) => `· ${x.name.slice(0, 40)}`) : [[c.where, f.begin && f.end ? `신청 ${dayText(f.begin)}~${dayText(f.end)}` : "신청일은 원문 확인"].filter(Boolean).join(" · "), f.org].filter(Boolean), img: "notice", url: hit.length > 1 ? "/public-housing" : `/public-housing/${f.id}` }, new Date()); }
  return `새 공고 ${l.length}건, ${sent}명`;
}
export const testMsg = (): Msg => { const h = homes.find((x) => x.id === "seongsu")!; return { kind: "home", title: "시험 알림이에요", name: `[견본] ${h.title}`, lines: [plain(price(h.deposit, h.rent)), `${h.sqm}㎡ · ${h.floor.split(" /")[0]}`, `서울 ${h.gu}`], img: h.id, url: `/homes/${h.id}` }; };
