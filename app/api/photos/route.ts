import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { me } from "@/lib/auth";
import { db } from "@/lib/db";
import { dropFiles, saveFile } from "@/lib/files";
import { DOC, SLOTS } from "@/lib/listing";
import { listing } from "@/lib/listing-db";
export const maxDuration = 30;
const no = (error: string, status = 400) => NextResponse.json({ error }, { status });
// 사진을 다시 그려 저장하므로 촬영 위치 같은 숨은 정보는 남지 않습니다
export async function POST(req: Request) {
  const o = req.headers.get("origin"); if (o && new URL(o).host !== req.headers.get("host")) return no("허용되지 않은 요청입니다.", 403);
  const u = await me(); if (!u) return no("로그인이 필요합니다.", 401);
  if (Number(req.headers.get("content-length") ?? 0) > 4.4e6) return no("사진이 너무 큽니다.", 413);
  let f: FormData; try { f = await req.formData(); } catch { return no("사진을 읽지 못했습니다."); }
  const id = String(f.get("id")), slot = Number(f.get("slot")), file = f.get("file");
  if (!(file instanceof File) || !Number.isInteger(slot) || (slot !== DOC && !(slot >= 0 && slot < SLOTS.length))) return no("사진을 읽지 못했습니다.");
  const r = await listing(id); if (!r || r.user_id !== u.id || !["draft", "rejected"].includes(r.status)) return no("지금은 사진을 바꿀 수 없는 집입니다.", 403);
  let body: Buffer; try { const s = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 5e7 }), m = await s.metadata(); if (!["jpeg", "png", "webp"].includes(m.format ?? "")) throw new Error("type"); body = await s.rotate().resize(slot === DOC ? 2000 : 1600, slot === DOC ? 2800 : 1600, { fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer(); } catch { return no("이 파일은 사진으로 열 수 없습니다."); }
  const path = await saveFile(`${slot === DOC ? "doc" : "photo"}/${id}/${randomUUID()}.webp`, body), sql = await db(), old = await sql`select path from files where listing_id = ${id} and slot = ${slot}`;
  const [n] = await sql`insert into files (listing_id, slot, path) values (${id}, ${slot}, ${path}) on conflict (listing_id, slot) do update set path = excluded.path, id = gen_random_uuid(), created_at = now() returning id`;
  await dropFiles(old.map((x) => x.path)); return NextResponse.json({ id: n.id });
}
