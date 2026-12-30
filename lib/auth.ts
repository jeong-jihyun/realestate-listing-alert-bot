import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db, hasDb } from "./db";
export type User = { id: string; name: string; provider: string; admin: boolean; verified: boolean };
const COOKIE = "sf_s", FLAG = "sf_in", DAYS = 60, hash = (t: string) => createHash("sha256").update(t).digest("hex");
const secure = process.env.NODE_ENV === "production";
// 운영자는 이 이메일로 구글 로그인한 사람뿐입니다(구글이 확인한 이메일만 인정).
const admins = () => (process.env.ADMIN_EMAILS ?? "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
export async function signIn(provider: string, p: { sub: string; name: string; email: string | null }) {
  const sql = await db(), admin = provider === "google" && !!p.email && admins().includes(p.email);
  const [u] = await sql`insert into users (provider, sub, name, email, admin) values (${provider}, ${p.sub}, ${p.name}, ${admin ? p.email : null}, ${admin}) on conflict (provider, sub) do update set name = excluded.name, email = excluded.email, admin = excluded.admin returning id`;
  const t = randomBytes(32).toString("base64url"), exp = new Date(Date.now() + DAYS * 864e5);
  await sql`delete from sessions where expires_at < now()`; await sql`insert into sessions (hash, user_id, expires_at) values (${hash(t)}, ${u.id}, ${exp})`;
  const c = await cookies(); c.set(COOKIE, t, { httpOnly: true, secure, sameSite: "lax", path: "/", expires: exp }); c.set(FLAG, "1", { secure, sameSite: "lax", path: "/", expires: exp });
}
export async function signOut() { const c = await cookies(), t = c.get(COOKIE)?.value; if (t && hasDb) { const sql = await db(); await sql`delete from sessions where hash = ${hash(t)}`; } c.delete(COOKIE); c.delete(FLAG); }
export const me = cache(async (): Promise<User | null> => {
  const t = (await cookies()).get(COOKIE)?.value; if (!t || !hasDb) return null;
  const sql = await db(), [u] = await sql`select u.id, u.name, u.provider, u.admin, u.verified_at is not null as verified from sessions s join users u on u.id = s.user_id where s.hash = ${hash(t)} and s.expires_at > now()`;
  return (u as User | undefined) ?? null;
});
export async function need(next: string): Promise<User> { const u = await me(); if (!u) redirect(`/login?next=${encodeURIComponent(next)}`); return u; }
/** 앱 안의 주소만 허용합니다 */
export const safeNext = (s: unknown) => (typeof s === "string" && /^\/(?![\/\\])[\w\-./?=&%:]*$/.test(s) ? s : "/my");
