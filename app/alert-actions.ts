"use server";
import { randomBytes, randomInt } from "node:crypto";
import { cleanRule, MAX_RULES } from "@/lib/alerts";
import { testMsg } from "@/lib/alert-jobs";
import { me } from "@/lib/auth";
import { db } from "@/lib/db";
import { sha, vapid } from "@/lib/keys";
import { uuid } from "@/lib/listing-db";
import { botName, CH, deliver, kindOk, mailCode, mailOn, pushHost, telegramOn } from "@/lib/send";
type R = { error?: string; url?: string; text?: string };
const LOGIN = { error: "로그인이 필요합니다. 다시 로그인해 주세요." }, LATER = { error: "잠시 뒤 다시 해 주세요." };
export async function saveRule(id: string | null, x: unknown): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const sql = await db(), d = sql.json(cleanRule(x)); if (id) { if (uuid(id)) await sql`update rules set data = ${d} where id = ${id} and user_id = ${u.id}`; return {}; }
  const r = await sql`insert into rules (user_id, data) select ${u.id}, ${d} where (select count(*) from rules where user_id = ${u.id}) < ${MAX_RULES} returning id`; return r.length ? {} : { error: `조건은 ${MAX_RULES}개까지 만들 수 있습니다.` };
}
export async function setRule(id: string, on: boolean | null): Promise<R> { const u = await me(); if (!u) return LOGIN; if (!uuid(id)) return LATER; const sql = await db(); if (on === null) await sql`delete from rules where id = ${id} and user_id = ${u.id}`; else await sql`update rules set active = ${on === true} where id = ${id} and user_id = ${u.id}`; return {}; }
export async function setKind(k: string, on: boolean): Promise<R> { const u = await me(); if (!u) return LOGIN; if (!kindOk(k)) return LATER; const sql = await db(); await sql`update users set alert_off = array_remove(alert_off, ${k}) || ${on ? [] : [k]}::text[] where id = ${u.id}`; return {}; }
export async function startTelegram(): Promise<R> {
  const u = await me(); if (!u) return LOGIN; if (!telegramOn()) return LATER; const c = randomBytes(24).toString("base64url");
  try { const n = await botName(), sql = await db(); await sql`delete from link_codes where user_id = ${u.id} and kind = 't'`; await sql`insert into link_codes (hash, user_id, kind) values (${sha(c)}, ${u.id}, 't')`; return { url: `https://t.me/${n}?start=${c}` }; } catch (e) { console.error("[telegram]", e instanceof Error ? e.message : ""); return { error: "텔레그램에 연결하지 못했습니다. 잠시 뒤 다시 해 주세요." }; }
}
export async function startEmail(to: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; if (!mailOn()) return LATER; const a = String(to).trim().toLowerCase(); if (a.length > 100 || !/^[^\s@<>"',;:()]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(a)) return { error: "이메일 주소를 다시 확인해 주세요." };
  const sql = await db(), [n] = await sql`select count(*)::int as n, count(*) filter (where created_at > now() - interval '1 minute')::int as m from link_codes where user_id = ${u.id} and kind in ('e', 'x') and created_at > now() - interval '1 day'`; if (n.m) return { error: "방금 보냈습니다. 1분 뒤에 다시 눌러 주세요." }; if (n.n >= 5) return { error: "확인 메일은 하루에 다섯 번까지 보냅니다." };
  const c = String(randomInt(1000000)).padStart(6, "0"); await sql`update link_codes set kind = 'x' where user_id = ${u.id} and kind = 'e'`; await sql`insert into link_codes (hash, user_id, kind, addr) values (${sha(`${u.id}:${c}:${randomBytes(4).toString("hex")}`)}, ${u.id}, 'e', ${`${sha(`${u.id}:${c}`)} ${a}`})`;
  try { await mailCode(a, c); return {}; } catch (e) { console.error("[mail]", e instanceof Error ? e.message.slice(0, 80) : ""); return { error: "확인 메일을 보내지 못했습니다. 주소를 확인하고 잠시 뒤 다시 해 주세요." }; }
}
export async function endEmail(code: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const sql = await db(), [r] = await sql`update link_codes set tries = tries + 1 where user_id = ${u.id} and kind = 'e' and created_at > now() - interval '10 minutes' returning hash, addr, tries`; if (!r || r.tries > 5) return { error: "번호가 만료됐습니다. 확인 메일을 다시 받아 주세요." };
  const [h, a] = r.addr.split(" "); if (h !== sha(`${u.id}:${String(code).trim()}`)) return { error: "번호가 다릅니다. 다시 확인해 주세요." };
  await sql`insert into channels (user_id, kind, addr) values (${u.id}, 'e', ${a}) on conflict (user_id, kind) do update set addr = excluded.addr, ok = true`; await sql`update link_codes set kind = 'x' where hash = ${r.hash}`; return {};
}
export async function pushKey(): Promise<string> { return (await me()) ? (await vapid()).publicKey : ""; }
export async function addPush(s: { endpoint?: string; keys?: { p256dh?: string; auth?: string } }): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const e = String(s?.endpoint ?? ""), p = String(s?.keys?.p256dh ?? ""), a = String(s?.keys?.auth ?? ""); if (e.length > 1000 || !pushHost(e) || !/^[\w-]{80,100}=?$/.test(p) || !/^[\w-]{20,30}={0,2}$/.test(a)) return { error: "이 브라우저의 알림은 아직 지원하지 않습니다." };
  const sql = await db(); await sql`insert into push_subs (endpoint, user_id, p256dh, auth) values (${e}, ${u.id}, ${p}, ${a}) on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`; await sql`delete from push_subs where user_id = ${u.id} and endpoint not in (select endpoint from push_subs where user_id = ${u.id} order by created_at desc limit 5)`; return {};
}
export async function dropPush(e: string): Promise<R> { const u = await me(); if (!u) return LOGIN; const sql = await db(); await sql`delete from push_subs where endpoint = ${String(e)} and user_id = ${u.id}`; return {}; }
export async function dropChannel(k: string): Promise<R> { const u = await me(); if (!u) return LOGIN; const sql = await db(); await sql`delete from channels where user_id = ${u.id} and kind = ${String(k)}`; return {}; }
export async function sendTest(): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const sql = await db(), [c] = await sql`select 1 from channels where user_id = ${u.id} and ok union all select 1 from push_subs where user_id = ${u.id} limit 1`; if (!c) return { error: "먼저 받을 곳을 하나 연결하세요." };
  const [w] = await sql`insert into app_keys (k, v) values (${`test:${u.id}`}, '1') on conflict (k) do update set created_at = now() where app_keys.created_at < now() - interval '20 seconds' returning k`; if (!w) return { error: "방금 보냈습니다. 20초 뒤에 다시 눌러 주세요." };
  const r = await deliver(u.id, testMsg()), l = Object.entries(r), good = l.filter(([, x]) => x === "ok").map(([k]) => CH[k]), bad = l.filter(([, x]) => x !== "ok").map(([k]) => CH[k]);
  return { ...(good.length ? { text: `시험 알림을 보냈습니다: ${good.join(", ")}` } : {}), ...(bad.length ? { error: `보내지 못한 곳: ${bad.join(", ")}. 연결을 끊었다가 다시 연결해 주세요.` } : {}) };
}
export async function readAll(): Promise<void> { const u = await me(); if (!u) return; const sql = await db(); await sql`update alerts set read_at = now() where user_id = ${u.id} and read_at is null`; }
export async function unread(): Promise<number> { const u = await me(); if (!u) return 0; const sql = await db(), [n] = await sql`select count(*)::int as n from alerts where user_id = ${u.id} and read_at is null`; return n.n; }
