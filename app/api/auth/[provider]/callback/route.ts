import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { safeNext, signIn } from "@/lib/auth";
import { appUrl, isProvider, profile } from "@/lib/oauth";
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: p } = await params, q = req.nextUrl.searchParams, c = await cookies(), fail = (e: string) => NextResponse.redirect(`${appUrl()}/login?e=${e}`);
  let o: { p?: string; state?: string; next?: string } = {}; try { o = JSON.parse(c.get("sf_o")?.value ?? "{}"); } catch { /* 아래에서 거절 */ }
  c.delete({ name: "sf_o", path: "/api/auth" });
  const a = Buffer.from(q.get("state") ?? ""), b = Buffer.from(o.state ?? "");
  if (!isProvider(p) || o.p !== p || !b.length || a.length !== b.length || !timingSafeEqual(a, b)) return fail("again");
  const code = q.get("code"); if (!code) return fail("cancel");
  try { await signIn(p, await profile(p, code, o.state!)); } catch (e) { console.error(`[auth] ${p} ${e instanceof Error ? e.message.slice(0, 40) : ""}`); return fail("fail"); }
  return NextResponse.redirect(`${appUrl()}${safeNext(o.next)}`);
}
