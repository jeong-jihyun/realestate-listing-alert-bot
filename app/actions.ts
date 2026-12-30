"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { onLive, onMessage, onNote } from "@/lib/alert-jobs";
import { me, signOut, type User } from "@/lib/auth";
import { db } from "@/lib/db";
import { dropFiles } from "@/lib/files";
import { home as sampleHome, homes, kindOf } from "@/lib/homes";
import { ownerOpen, identityOn, identityPublic, verifiedName } from "@/lib/identity";
import { blank, clean, DOC, HELP, missing, sameName, type LiveCard } from "@/lib/listing";
import { sidos } from "@/lib/regions";
import { listing, liveCards, photosOf, toCard, uuid, type Row } from "@/lib/listing-db";
type R = { error?: string; id?: string };
const OWNER_OFF = "집주인 등록은 휴대폰 본인인증을 준비한 뒤 엽니다. 쓰던 내용은 그대로 남습니다.";
const LOGIN = { error: "로그인이 필요합니다. 다시 로그인해 주세요." }, GONE = { error: "찾을 수 없거나 바꿀 수 없는 집입니다." };
const own = async (id: string): Promise<[User, Row] | null> => { const u = await me(), r = u && (await listing(id)); return u && r && r.user_id === u.id ? [u, r] : null; };
const paths = async (id: string, doc?: boolean) => { const sql = await db(); return (await sql`select path from files where listing_id = ${id} ${doc ? sql`and slot >= ${DOC}` : sql``}`).map((x) => x.path as string); };

export async function saveListing(id: string | null, data: unknown): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const sql = await db(), d = clean(data);
  if (!id) { const [n] = await sql`select count(*)::int as n from listings where user_id = ${u.id} and status not in ('done', 'demo')`; if (n.n >= 20) return { error: "한 사람이 올릴 수 있는 집은 20곳까지입니다." }; const [r] = await sql`insert into listings (user_id, sample, data) values (${u.id}, ${u.admin}, ${sql.json(d as never)}) returning id`; return { id: r.id }; }
  if (!uuid(id)) return GONE;
  const r = await sql`update listings set data = ${sql.json(d as never)}, updated_at = now() where id = ${id} and user_id = ${u.id} and status in ('draft', 'rejected') returning id`; return r.length ? { id } : GONE;
}
export async function submitListing(id: string): Promise<R> {
  const o = await own(id); if (!o) return GONE; const [, r] = o; if (!["draft", "rejected"].includes(r.status)) return GONE;
  if (r.data.who === "owner" && !ownerOpen(o[0])) return { error: OWNER_OFF };
  const m = missing(r.data, photosOf(r).length, r.files.some((f) => f.slot === DOC)); if (m.length) return { error: `아직 채울 것이 있습니다: ${m.join(", ")}` };
  const sql = await db(); await sql`update listings set status = 'review', reason = null, updated_at = now() where id = ${id} and status in ('draft', 'rejected')`; revalidatePath("/my"); return { id };
}
/** 고치려면 공개를 멈추고 다시 확인을 받습니다 */
export async function editListing(id: string): Promise<R> { const o = await own(id); if (!o || !["live", "hold", "review", "done"].includes(o[1].status)) return GONE; const sql = await db(); await sql`update listings set status = 'draft', doc_ok_at = null, owner_name = null, updated_at = now() where id = ${id}`; return { id }; }
export async function doneListing(id: string): Promise<R> { const o = await own(id); if (!o || o[1].status !== "live") return GONE; const sql = await db(); await sql`update listings set status = 'done', updated_at = now() where id = ${id}`; revalidatePath("/my"); return { id }; }
export async function deleteListing(id: string): Promise<R> { const o = await own(id); if (!o) return GONE; await dropFiles(await paths(id)); const sql = await db(); await sql`delete from listings where id = ${id}`; revalidatePath("/my"); return { id }; }
export async function deleteFile(listingId: string, slot: number): Promise<R> { const o = await own(listingId); if (!o || !["draft", "rejected"].includes(o[1].status)) return GONE; const sql = await db(), r = await sql`select path from files where listing_id = ${listingId} and slot = ${slot}`; await dropFiles(r.map((x) => x.path)); await sql`delete from files where listing_id = ${listingId} and slot = ${slot}`; return { id: listingId }; }

/** 운영자 확인. 결과와 상관없이 등기부 사진은 바로 지웁니다. */
export async function reviewListing(id: string, ok: boolean, reason: string, owner = ""): Promise<R> {
  const u = await me(); if (!u?.admin) return GONE; const r = await listing(id); if (!r || r.status !== "review") return GONE;
  const why = reason.trim().slice(0, 300); if (!ok && !why) return { error: "고칠 내용을 적어 주세요." };
  const need = r.data.who === "owner" && !r.sample, who = owner.trim().slice(0, 40); if (ok && need && !who) return { error: "등기부에 적힌 소유자 이름을 적어 주세요." };
  const sql = await db(), [w] = await sql`select verified_name from users where id = ${r.user_id}`; if (ok && need && w.verified_name && !sameName(who, w.verified_name)) return { error: "본인인증한 이름과 등기부 소유자 이름이 다릅니다. 돌려보내 주세요." };
  const free = !need || sameName(who, w.verified_name), st = !ok ? "rejected" : free ? "live" : "hold";
  await dropFiles(await paths(id, true)); await sql`delete from files where listing_id = ${id} and slot >= ${DOC}`;
  await sql`update listings set status = ${st}, reason = ${ok ? null : why}, doc_ok_at = ${ok ? sql`now()` : null}, owner_name = ${st === "hold" ? who : null}, live_at = ${st === "live" ? sql`now()` : null}, updated_at = now() where id = ${id} and status = 'review'`; if (st === "live") after(() => onLive(id)); revalidatePath("/admin"); return { id };
}
export async function hideListing(id: string, reason: string): Promise<R> { const u = await me(); if (!u?.admin || !uuid(id)) return GONE; const sql = await db(); await sql`update listings set status = 'rejected', reason = ${reason.trim().slice(0, 300) || "신고가 들어와 공개를 멈췄습니다."}, updated_at = now() where id = ${id} and status = 'live'`; await sql`delete from reports where listing_id = ${id}`; revalidatePath("/admin"); return { id }; }

export async function report(id: string, reason: string): Promise<R> { const u = await me(); if (!u) return LOGIN; const r = await listing(id); if (r?.status !== "live") return GONE; const t = reason.trim().slice(0, 300); if (!t) return { error: "이유를 적어 주세요." }; const sql = await db(); await sql`insert into reports (listing_id, user_id, reason) values (${id}, ${u.id}, ${t}) on conflict (listing_id, user_id) do update set reason = excluded.reason, created_at = now()`; return { id }; }
const body = (s: string) => s.trim().slice(0, 1000);
const tooMany = async (u: User) => { const sql = await db(), [n] = await sql`select count(*)::int as n from messages where sender = ${u.id} and created_at > now() - interval '1 day'`; return n.n >= 100; };
export async function ask(id: string, text: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const r = await listing(id); if (r?.status !== "live") return GONE; if (r.user_id === u.id) return { error: "내가 올린 집에는 문의할 수 없습니다." };
  const t = body(text); if (!t) return { error: "문의할 내용을 적어 주세요." }; if (await tooMany(u)) return { error: "오늘 보낼 수 있는 문의를 모두 보냈습니다." };
  const sql = await db(), [h] = await sql`insert into threads (listing_id, asker) values (${id}, ${u.id}) on conflict (listing_id, asker) do update set asker = excluded.asker returning id`; await sql`insert into messages (thread_id, sender, body) values (${h.id}, ${u.id}, ${t})`; after(() => onMessage(h.id, u.id)); return { id: h.id };
}
/** 앱에 들어 있는 견본 집 문의는 운영자 문의함으로 갑니다. 문의를 묶어 둘 자리만 만들고 집 찾기에는 나오지 않습니다(status demo). */
export async function askSample(key: string, text: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; const h = homes.find((x) => x.id === key) && sampleHome(key); if (!h) return GONE; const t = body(text); if (!t) return { error: "문의할 내용을 적어 주세요." };
  const sql = await db(), [a] = await sql`select id from users where admin order by created_at limit 1`; if (!a) return { error: "아직 문의를 받을 운영자 계정이 없습니다." };
  if (a.id === u.id) return { error: "지금 계정은 견본 문의를 받는 운영자 계정입니다. 다른 계정으로 로그인하면 보낼 수 있습니다." }; if (await tooMany(u)) return { error: "오늘 보낼 수 있는 문의를 모두 보냈습니다." };
  const d = { ...blank, kind: kindOf(h), code: sidos["서울특별시"].find(([, n]) => n === h.gu)![0], dong: h.dong, deal: h.kind, deposit: h.deposit, rent: h.rent, sqm: h.sqm, hook: h.hook };
  const [l] = await sql`insert into listings (user_id, status, sample, demo, data) values (${a.id}, 'demo', true, ${key}, ${sql.json(d as never)}) on conflict (demo) do update set user_id = excluded.user_id, data = excluded.data returning id`, [q] = await sql`insert into threads (listing_id, asker) values (${l.id}, ${u.id}) on conflict (listing_id, asker) do update set asker = excluded.asker returning id`; await sql`insert into messages (thread_id, sender, body) values (${q.id}, ${u.id}, ${t})`; after(() => onMessage(q.id, u.id)); return { id: q.id };
}
/** 운영자에게 문의. 로그인했으면 문의함에서 대화로 이어지고, 아니면 답장받을 이메일과 함께 남깁니다. */
export async function askHelp(text: string, mail: string, trap: string): Promise<R> {
  const u = await me(), t = body(String(text)); if (!t) return { error: "문의할 내용을 적어 주세요." }; if (trap) return {};
  const sql = await db(), [a] = await sql`select id from users where admin order by created_at limit 1`; if (!a) return { error: "아직 문의를 받을 운영자 계정이 없습니다." };
  if (!u) {
    const m = String(mail).trim().slice(0, 120); if (!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(m)) return { error: "답장받을 이메일 주소를 확인해 주세요." };
    const [n] = await sql`select count(*)::int as n, count(*) filter (where reply_to = ${m})::int as mine from notes where created_at > now() - interval '1 day'`; if (n.n >= 100 || n.mine >= 5) return { error: "오늘 받을 수 있는 문의가 찼습니다. 로그인하면 보낼 수 있습니다." };
    const [r] = await sql`insert into notes (body, reply_to) values (${t}, ${m}) returning id`; after(() => onNote(a.id, String(r.id), t)); return {};
  }
  if (a.id === u.id) return { error: "지금 계정은 문의를 받는 운영자 계정입니다." }; if (await tooMany(u)) return { error: "오늘 보낼 수 있는 문의를 모두 보냈습니다." };
  const [l] = await sql`insert into listings (user_id, status, demo, data) values (${a.id}, 'demo', ${HELP}, ${sql.json({ ...blank, dong: HELP } as never)}) on conflict (demo) do update set user_id = excluded.user_id returning id`, [q] = await sql`insert into threads (listing_id, asker) values (${l.id}, ${u.id}) on conflict (listing_id, asker) do update set asker = excluded.asker returning id`; await sql`insert into messages (thread_id, sender, body) values (${q.id}, ${u.id}, ${t})`; after(() => onMessage(q.id, u.id)); return { id: q.id };
}
export async function doneNote(id: string): Promise<R> { const u = await me(); if (!u?.admin || !/^\d+$/.test(id)) return GONE; const sql = await db(); await sql`delete from notes where id = ${id}`; revalidatePath("/admin"); return { id }; }
export async function reply(thread: string, text: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; if (!uuid(thread)) return GONE; const t = body(text); if (!t) return { error: "내용을 적어 주세요." }; if (await tooMany(u)) return { error: "오늘 보낼 수 있는 답장을 모두 보냈습니다." };
  const sql = await db(), [h] = await sql`select t.id from threads t join listings l on l.id = t.listing_id where t.id = ${thread} and ${u.id} in (t.asker, l.user_id)`; if (!h) return GONE;
  await sql`insert into messages (thread_id, sender, body) values (${thread}, ${u.id}, ${t})`; after(() => onMessage(thread, u.id)); revalidatePath(`/messages/${thread}`); return { id: thread };
}

const okHome = async (h: string) => homes.some((x) => x.id === h) || (h.startsWith("u:") && (await listing(h.slice(2)))?.status === "live");
export async function setSaved(home: string, on: boolean): Promise<void> { const u = await me(); if (!u) return; const sql = await db(); if (!on) await sql`delete from saved where user_id = ${u.id} and home = ${home}`; else if (await okHome(home)) await sql`insert into saved (user_id, home) values (${u.id}, ${home}) on conflict do nothing`; }
/** 이 기기에서 저장한 집을 계정에 더하고 계정의 목록을 돌려줍니다 */
export async function syncSaved(local: string[]): Promise<string[] | null> { const u = await me(); if (!u) return null; const sql = await db(); for (const h of (Array.isArray(local) ? local : []).slice(0, 100)) if (typeof h === "string" && (await okHome(h))) await sql`insert into saved (user_id, home) values (${u.id}, ${h}) on conflict do nothing`; return (await sql`select home from saved where user_id = ${u.id} order by created_at desc`).map((x) => x.home as string); }
export async function savedCards(ids: string[]): Promise<LiveCard[]> { const w = new Set((Array.isArray(ids) ? ids : []).slice(0, 200)); if (![...w].some((x) => String(x).startsWith("u:"))) return []; const out: LiveCard[] = []; for (const x of w) if (typeof x === "string" && x.startsWith("u:")) { const r = await listing(x.slice(2)); if (r?.status === "live") out.push(toCard(r)); } return out; }
export async function recent(): Promise<LiveCard[]> { return liveCards(4); }

export async function startIdentity(): Promise<{ error?: string; id?: string; storeId?: string; channelKey?: string }> { const u = await me(); if (!u) return LOGIN; if (!identityOn()) return { error: "본인인증을 준비하고 있습니다." }; const sql = await db(), id = `idv-${randomUUID()}`; await sql`insert into identity_requests (id, user_id) values (${id}, ${u.id})`; return { id, ...identityPublic() }; }
export async function finishIdentity(id: string): Promise<R> {
  const u = await me(); if (!u) return LOGIN; if (!identityOn()) return GONE; const sql = await db(), [q] = await sql`delete from identity_requests where id = ${String(id)} and user_id = ${u.id} and created_at > now() - interval '1 hour' returning id`; if (!q) return { error: "인증 요청이 만료됐습니다. 다시 해 주세요." };
  const n = await verifiedName(q.id); if (!n) return { error: "본인인증이 끝나지 않았습니다." };
  await sql`update users set verified_name = ${n}, verified_at = now() where id = ${u.id}`; let bad = 0;
  for (const l of await sql`select id, owner_name from listings where user_id = ${u.id} and status = 'hold'`) if (sameName(l.owner_name, n)) await sql`update listings set status = 'live', live_at = now(), owner_name = null where id = ${l.id}`.then(() => after(() => onLive(l.id))); else { bad++; await sql`update listings set status = 'rejected', owner_name = null, doc_ok_at = null, reason = '본인인증한 이름이 등기부 소유자 이름과 다릅니다. 집주인 본인만 올릴 수 있습니다.' where id = ${l.id}`; } revalidatePath("/my"); return bad ? { error: "본인인증한 이름이 등기부 소유자 이름과 달라 공개하지 않았습니다." } : { id: u.id };
}
export async function logout() { await signOut(); redirect("/"); }
/** 탈퇴: 올린 집, 사진, 문의, 저장 목록을 모두 지웁니다 */
export async function leave() { const u = await me(); if (!u) redirect("/"); const sql = await db(), f = await sql`select f.path from files f join listings l on l.id = f.listing_id where l.user_id = ${u.id}`; await dropFiles(f.map((x) => x.path)); await signOut(); await sql`delete from users where id = ${u.id}`; redirect("/"); }
