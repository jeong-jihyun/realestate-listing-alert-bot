import "server-only";
import { db, hasDb } from "./db.ts";
import { DOC, floorOf, titleOf, type Listing, type LiveCard } from "./listing.ts";
import { regionOf } from "./regions.ts";
export type Row = { id: string; user_id: string; status: string; sample: boolean; data: Listing; reason: string | null; doc_ok_at: Date | null; live_at: Date | null; created_at: Date; updated_at: Date; files: { id: string; slot: number }[] };
export const uuid = (s: unknown): s is string => typeof s === "string" && /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(s);
const SEL = "l.*, coalesce((select json_agg(json_build_object('id', f.id, 'slot', f.slot) order by f.slot) from files f where f.listing_id = l.id), '[]') as files";
export async function listing(id: string): Promise<Row | null> { if (!uuid(id) || !hasDb) return null; const sql = await db(), [r] = await sql`select ${sql.unsafe(SEL)} from listings l where l.id = ${id}`; return (r as Row | undefined) ?? null; }
export async function mine(user: string) { const sql = await db(); return (await sql`select ${sql.unsafe(SEL)} from listings l where l.user_id = ${user} and l.status <> 'demo' order by l.updated_at desc`) as unknown as Row[]; }
export const photosOf = (r: Row) => r.files.filter((f) => f.slot < DOC);
export function toCard(r: Row): LiveCard { const d = r.data, g = regionOf(d.code); return { id: r.id, sample: r.sample, who: d.who, title: titleOf(d), where: [g?.sido.replace(/(특별|광역|특별자치)시$|도$/, ""), g && g.name !== g.sido ? g.name : ""].filter(Boolean).join(" "), deal: d.deal, deposit: d.deposit ?? 0, rent: d.rent ?? 0, sqm: d.sqm ?? 0, floor: floorOf(d).split(" /")[0], rooms: d.rooms ? `방 ${d.rooms}` : "원룸", hook: d.hook, pet: d.pet, lift: d.lift, photos: photosOf(r) }; }
/** 공개 중인 집. 데이터베이스가 없거나 고장 나면 견본만 보이도록 빈 목록을 줍니다. */
export async function liveCards(limit = 60): Promise<LiveCard[]> { if (!hasDb) return []; try { const sql = await db(); return ((await sql`select ${sql.unsafe(SEL)} from listings l where l.status = 'live' order by l.live_at desc limit ${limit}`) as unknown as Row[]).map(toCard); } catch { console.error("[db] live"); return []; } }
