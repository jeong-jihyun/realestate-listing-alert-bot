import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { me, safeNext, signIn } from "@/lib/auth";
import { appUrl, isProvider, kakaoGrant, profile } from "@/lib/oauth";
import { saveKakao } from "@/lib/send";
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: p } = await params, q = req.nextUrl.searchParams, c = await cookies(), fail = (e: string) => NextResponse.redirect(`${appUrl()}/login?e=${e}`);
  let o: { p?: string; state?: string; next?: string; link?: boolean } = {}; try { o = JSON.parse(c.get("sf_o")?.value ?? "{}"); } catch { /* 아래에서 거절 */ }
  c.delete({ name: "sf_o", path: "/api/auth" });
  const a = Buffer.from(q.get("state") ?? ""), b = Buffer.from(o.state ?? "");
  if (!isProvider(p) || o.p !== p || !b.length || a.length !== b.length || !timingSafeEqual(a, b)) return fail("again");
  const code = q.get("code"), way = (e: string) => NextResponse.redirect(`${appUrl()}/alerts?t=way&${e}`);
  if (o.link) { const u = await me(); if (!u) return fail("again"); if (!code) return way("e=k0"); try { const t = await kakaoGrant(code, o.state!); if (!t) return way("e=k0"); await saveKakao(u.id, t); return way("ok=k"); } catch (e) { console.error(`[talk] ${e instanceof Error ? e.message.slice(0, 40) : ""}`); return way("e=k1"); } }
  if (!code) return fail("cancel");
  try { await signIn(p, await profile(p, code, o.state!)); } catch (e) { console.error(`[auth] ${p} ${e instanceof Error ? e.message.slice(0, 40) : ""}`); return fail("fail"); }
  return NextResponse.redirect(`${appUrl()}${safeNext(o.next)}`);
}
