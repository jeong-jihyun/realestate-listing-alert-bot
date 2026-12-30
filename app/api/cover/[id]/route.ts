import { cover } from "@/lib/cover";
import { homes } from "@/lib/homes";
import { uuid } from "@/lib/listing-db";
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, none = () => new Response("없는 사진입니다.", { status: 404 }); if (!uuid(id) && !homes.some((h) => h.id === id)) return none();
  const b = await cover(id, new URL(req.url).searchParams.has("one")); return b ? new Response(new Uint8Array(b), { headers: { "content-type": "image/jpeg", "x-content-type-options": "nosniff", "cache-control": "public, max-age=600, s-maxage=600" } }) : none();
}
