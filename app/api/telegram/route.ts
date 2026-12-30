import { db, hasDb } from "@/lib/db";
import { same, sha } from "@/lib/keys";
import { appUrl } from "@/lib/oauth";
import { hookSecret, telegramOn, tg } from "@/lib/send";
// 텔레그램이 대화 내용을 알려 주는 곳. '시작'과 '/stop'만 처리합니다.
export async function POST(req: Request) {
  if (!telegramOn() || !hasDb || !same(req.headers.get("x-telegram-bot-api-secret-token") ?? "", await hookSecret())) return new Response(null, { status: 404 });
  const m = (await req.json().catch(() => null))?.message, chat = m?.chat?.id, text = String(m?.text ?? "").trim(); if (!chat || m.chat.type !== "private") return Response.json({}); const sql = await db();
  const say = (t: string, b?: string) => tg("sendMessage", { chat_id: chat, text: t, ...(b ? { reply_markup: { inline_keyboard: [[{ text: b, url: `${appUrl()}/alerts?t=way` }]] } } : {}) }).catch(() => null);
  const code = /^\/start\s+([\w-]{20,64})$/.exec(text)?.[1];
  if (code) { const [c] = await sql`delete from link_codes where hash = ${sha(code)} and kind = 't' and created_at > now() - interval '30 minutes' returning user_id`; if (!c) await say("연결 시간이 지났습니다. 앱에서 '연결'을 다시 눌러 주세요.", "앱 열기"); else { await sql`insert into channels (user_id, kind, addr) values (${c.user_id}, 't', ${String(chat)}) on conflict (user_id, kind) do update set addr = excluded.addr, ok = true`; await say("연결됐습니다. 조건에 맞는 집이 올라오면 사진과 함께 알려 드립니다. 그만 받으려면 /stop 을 보내세요.", "앱으로 돌아가기"); } }
  else if (text === "/stop") { await sql`delete from channels where kind = 't' and addr = ${String(chat)}`; await say("텔레그램 알림을 껐습니다."); }
  else await say("앱의 '알림 > 받는 방법'에서 '연결'을 누르면 이어집니다.", "앱 열기");
  return Response.json({});
}
