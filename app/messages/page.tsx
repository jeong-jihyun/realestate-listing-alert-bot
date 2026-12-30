import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link";
import { Top } from "@/components/ui"; import { need } from "@/lib/auth"; import { db } from "@/lib/db"; import { titleOf, type Listing } from "@/lib/listing";
export const metadata: Metadata = hidden("문의");
export default async function Page() {
  const u = await need("/messages"), sql = await db();
  const l = await sql`select t.id, l.data, l.user_id = ${u.id} as mine, a.name as asker, x.body, x.created_at, (select count(*)::int from messages m where m.thread_id = t.id and m.read_at is null and m.sender <> ${u.id}) as n from threads t join listings l on l.id = t.listing_id join users a on a.id = t.asker join lateral (select body, created_at from messages m where m.thread_id = t.id order by m.id desc limit 1) x on true where ${u.id} in (t.asker, l.user_id) order by x.created_at desc limit 100`;
  return <div className="nar"><Link className="back" href="/my">← 내 정보</Link><Top title="문의" />{l.length ? <div>{l.map((r) => <Link className="ln2" key={r.id} href={`/messages/${r.id}`}><b className="one">{titleOf(r.data as Listing)}{r.mine && ` · ${r.asker}님`}</b>{r.n > 0 ? <span className="act">새 글 {r.n}</span> : <span />}<span className="m one">{r.body}</span></Link>)}</div> : <p className="m">주고받은 문의가 없습니다.</p>}</div>;
}
