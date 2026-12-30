import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { me, safeNext } from "@/lib/auth";
import { hasDb } from "@/lib/db";
import { appUrl, authUrl, isProvider, providers } from "@/lib/oauth";
export async function GET(req: NextRequest, { params }: { params: Promise<{ provider: string }> }) {
  const { provider: p } = await params;
  if (!isProvider(p) || !hasDb || !providers().some((x) => x.id === p)) return NextResponse.redirect(`${appUrl()}/login?e=off`);
  const state = randomBytes(24).toString("base64url"), link = p === "kakao" && req.nextUrl.searchParams.has("talk"); // talk: 로그인이 아니라 카카오톡 알림 연결
  if (link && !(await me())) return NextResponse.redirect(`${appUrl()}/login?next=${encodeURIComponent("/alerts?t=way")}`);
  (await cookies()).set("sf_o", JSON.stringify({ p, state, link, next: safeNext(req.nextUrl.searchParams.get("next")) }), { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/auth", maxAge: 600 });
  return NextResponse.redirect(authUrl(p, state, link ? "talk_message" : undefined));
}
