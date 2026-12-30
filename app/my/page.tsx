import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link";
import { logout } from "@/app/actions"; import { Leave, MyButtons, Verify } from "@/components/actions-ui"; import { Head, Top } from "@/components/ui";
import { need } from "@/lib/auth"; import { price } from "@/lib/calc"; import { db } from "@/lib/db"; import { identityOn } from "@/lib/identity"; import { STATUS, titleOf } from "@/lib/listing"; import { mine, photosOf } from "@/lib/listing-db"; import { providerName } from "@/lib/oauth";
export const metadata: Metadata = hidden("내 정보");
export default async function Page({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const u = await need("/my"), { sent } = await searchParams, l = await mine(u.id), sql = await db();
  const [n] = await sql`select count(*)::int as n from messages m join threads t on t.id = m.thread_id join listings l on l.id = t.listing_id where m.read_at is null and m.sender <> ${u.id} and ${u.id} in (t.asker, l.user_id)`;
  return <div className="nar"><Top title={`${u.name}님`}>{`${providerName(u.provider)}로 로그인${u.admin ? " · 운영자 계정" : ""}${u.verified ? " · 휴대폰 본인인증 마침" : ""}`}</Top>{sent && <p className="note" role="status" style={{ marginBottom: 16 }}>확인 요청을 보냈습니다. 결과는 이 화면에서 볼 수 있습니다.</p>}
    <div className="act2" style={{ marginTop: 0 }}><Link href="/messages">문의{n.n > 0 && <b className="act" style={{ marginLeft: 6 }}>새 글 {n.n}</b>}</Link><Link href="/saved">저장한 집</Link>{u.admin && <Link href="/admin">운영자 확인</Link>}</div>
    {!u.verified && <section className="sec"><Head title="본인인증" /><Verify on={identityOn()} /></section>}
    <section className="sec"><Head title={`내가 올린 집 ${l.length || ""}`} href="/add" more="새로 올리기" />{l.length ? <div className="mine">{l.map((r) => { const p = photosOf(r)[0]; return <div className="who" key={r.id}><span className="pc">{p && <img src={`/api/photos/${p.id}`} alt="" />}</span><div><p className="act sm">{STATUS[r.status][0]}{r.sample && " · 견본"}</p><h3>{titleOf(r.data)}</h3><p className="m">{r.data.deposit ? price(r.data.deposit, r.data.rent ?? 0) : "가격을 아직 적지 않았습니다"}</p><p className="sm">{r.reason ?? STATUS[r.status][1]}</p></div><MyButtons id={r.id} status={r.status} /></div>; })}</div> : <p className="m">아직 올린 집이 없습니다.</p>}</section>
    <section className="sec"><form action={logout}><button className="btn l" style={{ maxWidth: 320 }}>로그아웃</button></form><Leave /></section></div>;
}
