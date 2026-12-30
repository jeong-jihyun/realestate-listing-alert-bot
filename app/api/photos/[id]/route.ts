import { me } from "@/lib/auth";
import { db, hasDb } from "@/lib/db";
import { readFileAt } from "@/lib/files";
import { DOC } from "@/lib/listing";
import { uuid } from "@/lib/listing-db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, none = () => new Response("없는 사진입니다.", { status: 404 }); if (!uuid(id) || !hasDb) return none();
  const sql = await db(), [f] = await sql`select f.path, f.slot, l.status, l.user_id from files f join listings l on l.id = f.listing_id where f.id = ${id}`; if (!f) return none();
  const open = f.status === "live" && f.slot < DOC; if (!open) { const u = await me(); if (!u || (u.id !== f.user_id && !u.admin)) return none(); }
  const b = await readFileAt(f.path); return b ? new Response(b, { headers: { "content-type": "image/webp", "x-content-type-options": "nosniff", "cache-control": open ? "public, max-age=600, s-maxage=600" : "private, no-store" } }) : none();
}
