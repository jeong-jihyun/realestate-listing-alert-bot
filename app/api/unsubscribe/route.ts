import { db } from "@/lib/db";
import { same, sign } from "@/lib/keys";
import { uuid } from "@/lib/listing-db";
import { appUrl } from "@/lib/oauth";
// 메일 앱의 '수신 거부' 버튼과 확인 화면의 버튼이 부릅니다. 주소를 열기만 해서는 꺼지지 않습니다.
export async function POST(req: Request) {
  const q = new URL(req.url).searchParams, u = q.get("u"), t = q.get("t") ?? ""; if (!uuid(u) || !same(t, await sign(`off:${u}`))) return new Response(null, { status: 404 });
  const sql = await db(); await sql`delete from channels where user_id = ${u} and kind = 'e'`; return new Response(null, { status: 303, headers: { location: `${appUrl()}/unsubscribe?done=1` } });
}
