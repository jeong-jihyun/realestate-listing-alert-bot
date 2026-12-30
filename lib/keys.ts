import "server-only";
import { createCipheriv, createDecipheriv, createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";
import * as webpush from "web-push";
import { db } from "./db.ts";
// 앱이 스스로 만들어 쓰는 값(휴대폰 알림 열쇠, 텔레그램 확인 값 등). 데이터베이스에만 둡니다.
const g = globalThis as { __keys?: Map<string, string> }, mem = (g.__keys ??= new Map());
export async function appKey(k: string, make: () => string): Promise<string> {
  const hit = mem.get(k); if (hit) return hit; const sql = await db();
  await sql`insert into app_keys (k, v) select ${k}, ${make()} where not exists (select 1 from app_keys where k = ${k}) on conflict do nothing`;
  const [r] = await sql`select v from app_keys where k = ${k}`; mem.set(k, r.v); return r.v;
}
export const vapid = async () => JSON.parse(await appKey("vapid", () => JSON.stringify(webpush.generateVAPIDKeys()))) as { publicKey: string; privateKey: string };
export const signKey = () => appKey("sign", () => randomBytes(32).toString("hex"));
/** 한 번만 할 일의 표시. 처음이면 true */
export async function once(k: string) { const sql = await db(), r = await sql`insert into app_keys (k, v) values (${k}, '1') on conflict do nothing returning k`; return r.length > 0; }
export const sha = (s: string) => createHash("sha256").update(s).digest("hex");
export const same = (a: string, b: string) => { const x = Buffer.from(a), y = Buffer.from(b); return x.length === y.length && timingSafeEqual(x, y); };
export const sign = async (s: string) => createHmac("sha256", await signKey()).update(s).digest("base64url");
// 카카오 전송 허락(토큰)은 Vercel에만 있는 카카오 비밀 키로 잠가서 보관합니다.
const lock = () => Buffer.from(hkdfSync("sha256", process.env.KAKAO_CLIENT_SECRET!.trim(), "sf", "kakao-token", 32));
export function seal(s: string) { const iv = randomBytes(12), c = createCipheriv("aes-256-gcm", lock(), iv), b = Buffer.concat([c.update(s, "utf8"), c.final()]); return Buffer.concat([iv, c.getAuthTag(), b]).toString("base64url"); }
export function unseal(s: string) { const b = Buffer.from(s, "base64url"), d = createDecipheriv("aes-256-gcm", lock(), b.subarray(0, 12)); d.setAuthTag(b.subarray(12, 28)); return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8"); }
