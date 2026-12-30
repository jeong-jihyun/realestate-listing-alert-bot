import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link"; import { notFound } from "next/navigation";
import { Reply } from "@/components/actions-ui"; import { need } from "@/lib/auth"; import { db } from "@/lib/db"; import { HELP, titleOf, type Listing } from "@/lib/listing"; import { uuid } from "@/lib/listing-db";
export const metadata: Metadata = hidden("문의");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, u = await need(`/messages/${id}`); if (!uuid(id)) notFound(); const sql = await db();
  const [t] = await sql`select t.id, l.id as home, l.status, l.demo, l.data, l.user_id = ${u.id} as mine, a.name as asker from threads t join listings l on l.id = t.listing_id join users a on a.id = t.asker where t.id = ${id} and ${u.id} in (t.asker, l.user_id)`; if (!t) notFound();
  const m = await sql`select id, sender = ${u.id} as me, body, created_at from messages where thread_id = ${id} order by id limit 500`; await sql`update messages set read_at = now() where thread_id = ${id} and sender <> ${u.id} and read_at is null`; await sql`update alerts set read_at = now() where user_id = ${u.id} and url = ${`/messages/${id}`} and read_at is null`;
  const f = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit" });
  return <div className="nar"><Link className="back" href="/messages">← 문의</Link><div className="top"><h1>{titleOf(t.data as Listing)} {t.demo && t.demo !== HELP && <span className="ex">견본</span>}</h1><p className="m">{t.mine ? `${t.asker}님의 문의` : t.demo === HELP ? "운영자가 확인하고 이 화면에서 답장합니다." : t.demo || t.status === "live" ? <Link className="act" href={t.demo ? `/homes/${t.demo}` : `/homes/u/${t.home}`}>집 보기</Link> : "지금은 공개되지 않는 집입니다."}</p></div>
    <div className="ch">{m.map((x) => <p key={x.id} className={x.me ? "me" : ""}>{x.body}<br /><span className="sm" style={{ opacity: 0.75 }}>{f.format(x.created_at)}</span></p>)}</div><Reply id={id} />{t.demo !== HELP && <p className="m sm" style={{ marginTop: 12 }}>집을 직접 보고 등기부등본을 확인하기 전에는 돈을 보내지 마세요.</p>}</div>;
}
