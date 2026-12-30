import "server-only";
import nodemailer from "nodemailer";
import * as webpush from "web-push";
import { KINDS, type Kind } from "./alerts.ts";
import { cover, coverUrl } from "./cover.ts";
import { db } from "./db.ts";
import { appKey, seal, sha, sign, signKey, unseal, vapid } from "./keys.ts";
import { appUrl, kakaoOn, kakaoRefresh } from "./oauth.ts";
// 텔레그램, 이메일, 휴대폰 앱 알림, 카카오톡 '나에게 보내기'로 실제로 보내는 곳입니다.
export type Msg = { kind: Kind; title: string; name: string; lines: string[]; img: string; url: string };
/** ok: 보냄, gone: 받는 사람이 끊음(다시 보내지 않음), retry: 잠깐 고장 */
type Out = "ok" | "gone" | "retry";
export const BUTTON: Record<Kind, string> = { home: "집 보기", price: "집 보기", talk: "대화 열기", notice: "공고 보기" };
const FOOT = "그림은 실제 단지가 아닌 참고 그림입니다.", wait = () => ({ signal: AbortSignal.timeout(15000), cache: "no-store" as const });
const all = (m: Msg) => [...m.lines, ...(m.img === "notice" ? [FOOT] : [])], full = (u: string) => appUrl() + u;
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const log = (w: string, e: unknown) => console.error(`[send] ${w} ${String(e instanceof Error ? e.message : e).replace(/bot[\w:-]+/g, "bot").slice(0, 120)}`);

// ── 텔레그램
const bot = () => process.env.TELEGRAM_BOT_TOKEN?.trim();
export const telegramOn = () => !!bot();
export async function tg(method: string, body: object | FormData): Promise<{ ok: boolean; error_code?: number; description?: string; result?: Record<string, unknown> }> {
  const form = body instanceof FormData; return fetch(`https://api.telegram.org/bot${bot()}/${method}`, { method: "POST", ...(form ? {} : { headers: { "content-type": "application/json" } }), body: form ? body : JSON.stringify(body), ...wait() }).then((r) => r.json());
}
export const hookSecret = async () => sha(`tg:${await signKey()}`);
/** 봇 이름을 알아내고, 대화 시작을 이 앱으로 알려 주도록 한 번만 설정합니다 */
export async function botName(): Promise<string> {
  const k = `tgbot:${sha(bot()!).slice(0, 16)}`, sql = await db(), [r] = await sql`select v from app_keys where k = ${k}`; if (r) return r.v;
  const m = await tg("getMe", {}), name = m.result?.username; if (!m.ok || typeof name !== "string") throw new Error("getMe");
  const h = await tg("setWebhook", { url: full("/api/telegram"), secret_token: await hookSecret(), allowed_updates: ["message"] }); if (!h.ok) throw new Error("setWebhook"); return appKey(k, () => name);
}
async function telegram(chat: string, m: Msg): Promise<Out> {
  const pic = await cover(m.img).catch(() => null), text = `${esc(m.title)}\n<b>${esc(m.name)}</b>\n${all(m).map(esc).join("\n")}`.slice(0, 1000), keys = { inline_keyboard: [[{ text: BUTTON[m.kind], url: full(m.url) }]] };
  let r; if (pic) { const f = new FormData(); f.set("chat_id", chat); f.set("caption", text); f.set("parse_mode", "HTML"); f.set("reply_markup", JSON.stringify(keys)); f.set("photo", new Blob([new Uint8Array(pic)], { type: "image/jpeg" }), "home.jpg"); r = await tg("sendPhoto", f); } else r = await tg("sendMessage", { chat_id: chat, text, parse_mode: "HTML", reply_markup: keys });
  if (r.ok) return "ok"; log("telegram", `${r.error_code} ${r.description}`); return r.error_code === 403 || /chat not found/.test(r.description ?? "") ? "gone" : "retry";
}
// ── 이메일
export const mailOn = () => !!process.env.SMTP_URL || !!(process.env.GMAIL_USER?.trim() && process.env.GMAIL_APP_PASSWORD?.trim());
const box = () => nodemailer.createTransport(process.env.SMTP_URL ?? ({ service: "gmail", auth: { user: process.env.GMAIL_USER!.trim(), pass: process.env.GMAIL_APP_PASSWORD!.replace(/\s/g, "") }, connectionTimeout: 10000, socketTimeout: 15000 } as object));
const from = () => ({ name: "구조부터 보는 집", address: process.env.GMAIL_USER?.trim() ?? "test@example.com" });
const wrap = (x: string) => `<div style="background:#f6f3ef;padding:24px 12px"><div style="max-width:480px;margin:0 auto;background:#fff;border-radius:16px;overflow:hidden;font:16px/1.6 'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#1f1b18">${x}</div></div>`;
export async function mailCode(to: string, code: string) { await box().sendMail({ from: from(), to, subject: `확인 번호 ${code}`, text: `구조부터 보는 집 알림을 받으려면 앱에 이 번호를 넣어 주세요: ${code}\n10분 안에 넣어야 합니다. 요청하지 않았다면 이 메일을 무시하세요.`, html: wrap(`<div style="padding:28px 24px"><p style="margin:0">구조부터 보는 집 알림을 받으려면 앱에 이 번호를 넣어 주세요.</p><p style="margin:14px 0;font-size:32px;font-weight:800;letter-spacing:4px">${code}</p><p style="margin:0;color:#6f675f;font-size:14px">10분 안에 넣어야 합니다. 요청하지 않았다면 이 메일을 무시하세요.</p></div>`) }); }
async function mail(user: string, to: string, m: Msg): Promise<Out> {
  const pic = await cover(m.img).catch(() => null), off = `${full("/unsubscribe")}?u=${user}&t=${await sign(`off:${user}`)}`, one = off.replace("/unsubscribe", "/api/unsubscribe");
  try {
    await box().sendMail({ from: from(), to, subject: `${m.title}: ${m.name}`.replace(/\s+/g, " ").slice(0, 120), headers: { "List-Unsubscribe": `<${one}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" }, text: [m.title, m.name, ...all(m), "", `${BUTTON[m.kind]}: ${full(m.url)}`, `이메일 알림 그만 받기: ${off}`].join("\n"), attachments: pic ? [{ filename: "home.jpg", content: pic, cid: "pic" }] : [],
      html: wrap(`<p style="margin:0;padding:20px 24px 14px;font-size:20px;font-weight:800">${esc(m.title)}</p>${pic ? `<img src="cid:pic" alt="${esc(m.name)}" width="480" style="display:block;width:100%;height:auto">` : ""}<div style="padding:18px 24px 24px"><p style="margin:0 0 4px;font-size:18px;font-weight:700">${esc(m.name)}</p>${all(m).map((x) => `<p style="margin:0">${esc(x)}</p>`).join("")}<a href="${full(m.url)}" style="display:block;margin-top:18px;background:#1f1b18;color:#fff;text-decoration:none;text-align:center;border-radius:14px;padding:14px;font-weight:700">${BUTTON[m.kind]}</a></div><p style="margin:0;padding:14px 24px;border-top:1px solid #e7e1da;font-size:14px"><a href="${off}" style="color:#6f675f">이메일 알림 그만 받기</a></p>`) }); return "ok";
  } catch (e) { log("mail", e); const c = (e as { responseCode?: number }).responseCode; return c && c >= 550 && c <= 553 && (e as { command?: string }).command === "RCPT TO" ? "gone" : "retry"; }
}
// ── 휴대폰 앱 알림
const PUSH = /^(fcm\.googleapis\.com|[\w.-]+\.push\.apple\.com|[\w.-]+\.push\.services\.mozilla\.com|[\w.-]+\.notify\.windows\.com)$/;
export const pushHost = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" && !x.port && PUSH.test(x.hostname); } catch { return false; } };
async function push(user: string, m: Msg): Promise<Out> {
  const sql = await db(), subs = await sql`select endpoint, p256dh, auth from push_subs where user_id = ${user}`, k = await vapid(); let good = 0, bad = 0;
  const data = JSON.stringify({ title: m.title, body: [m.name, m.lines[0]].filter(Boolean).join("\n"), icon: m.img === "notice" ? full("/photo/notice.jpg") : `${coverUrl(m.img)}?one`, image: coverUrl(m.img), url: m.url });
  await Promise.all(subs.map(async (s) => { try { const d = webpush.generateRequestDetails({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, data, { TTL: 86400, urgency: "high", vapidDetails: { subject: appUrl().startsWith("https:") ? appUrl() : "https://realestate-listing-alert-bot.vercel.app", ...k } }), h = { ...d.headers } as Record<string, string>; delete h["Content-Length"]; const r = await fetch(d.endpoint, { method: "POST", headers: h, body: new Uint8Array(d.body as Buffer), ...wait() }); if (r.ok) good++; else if ([404, 410].includes(r.status)) await sql`delete from push_subs where endpoint = ${s.endpoint}`; else { bad++; log("push", r.status); } } catch (e) { bad++; log("push", e); } }));
  return good ? "ok" : bad ? "retry" : "gone";
}
// ── 카카오톡 나에게 보내기
export { kakaoOn };
type Tok = { access: string; until: number; refresh: string };
export async function saveKakao(user: string, t: Tok) { const sql = await db(); await sql`insert into channels (user_id, kind, addr) values (${user}, 'k', ${seal(JSON.stringify(t))}) on conflict (user_id, kind) do update set addr = excluded.addr, ok = true`; }
async function kakao(user: string, addr: string, m: Msg): Promise<Out> {
  let t: Tok; try { t = JSON.parse(unseal(addr)); } catch { return "gone"; }
  if (t.until < Date.now() + 60000) { const n = await kakaoRefresh(t.refresh); if (n === "gone") return "gone"; if (!n) return "retry"; t = { access: n.access, until: n.until, refresh: n.refresh ?? t.refresh }; await saveKakao(user, t); }
  const link = { web_url: full(m.url), mobile_web_url: full(m.url) }, body = new URLSearchParams({ template_object: JSON.stringify({ object_type: "feed", content: { title: `${m.title}\n${m.name}`, description: all(m).join("\n"), image_url: coverUrl(m.img), image_width: 1200, image_height: 900, link }, buttons: [{ title: BUTTON[m.kind], link }] }) });
  const r = await fetch("https://kapi.kakao.com/v2/api/talk/memo/default/send", { method: "POST", headers: { authorization: `Bearer ${t.access}` }, body, ...wait() }), j = await r.json().catch(() => ({})); if (r.ok && j.result_code === 0) return "ok";
  log("kakao", `${r.status} ${j.code} ${j.msg}`); return r.status === 401 || j.code === -402 || j.code === -401 ? "gone" : "retry";
}
// ── 한 사람에게 연결된 모든 곳으로
export const CH: Record<string, string> = { t: "텔레그램", e: "이메일", p: "휴대폰 앱 알림", k: "카카오톡" };
export async function deliver(user: string, m: Msg, skip: string[] = []): Promise<Record<string, Out>> {
  const sql = await db(), l = await sql`select kind, addr from channels where user_id = ${user} and ok`, [p] = await sql`select 1 from push_subs where user_id = ${user} limit 1`, out: Record<string, Out> = {};
  const go: [string, () => Promise<Out>][] = [...l.map((c): [string, () => Promise<Out>] => [c.kind, () => (c.kind === "t" ? (telegramOn() ? telegram(c.addr, m) : Promise.resolve("retry")) : c.kind === "e" ? (mailOn() ? mail(user, c.addr, m) : Promise.resolve("retry")) : kakaoOn() ? kakao(user, c.addr, m) : Promise.resolve("retry"))]), ...(p ? [["p", () => push(user, m)] as [string, () => Promise<Out>]] : [])];
  await Promise.all(go.filter(([k]) => !skip.includes(k)).map(async ([k, f]) => { out[k] = await f().catch((e) => { log(k, e); return "retry" as const; }); if (out[k] === "gone" && k !== "p") await sql`update channels set ok = false where user_id = ${user} and kind = ${k}`; }));
  return out;
}
export const kindOk = (k: string): k is Kind => KINDS.some(([x]) => x === k);
