import { flush, morning } from "@/lib/alert-jobs";
import { hasDb } from "@/lib/db";
// 매일 아침 8시대(한국 시각)에 Vercel이 부릅니다. 하루 한 번만, 보낼 때가 된 것만 보내므로 여러 번 불려도 더 나가지 않습니다.
export const dynamic = "force-dynamic", maxDuration = 300;
export async function GET(req: Request) {
  const k = process.env.CRON_SECRET; if (k && req.headers.get("authorization") !== `Bearer ${k}`) return new Response(null, { status: 401 }); if (!hasDb) return Response.json({ ok: false });
  let r = ""; try { r = await morning(); } catch (e) { r = "고장"; console.error("[morning]", e instanceof Error ? e.message.slice(0, 100) : ""); } await flush(); console.log(`[morning] ${r}`); return Response.json({ ok: true });
}
