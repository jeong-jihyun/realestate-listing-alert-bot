import type { Metadata } from "next"; import Link from "next/link"; import { notFound } from "next/navigation";
import { Ask } from "@/components/actions-ui"; import { DongPrice } from "@/components/deals"; import { Office, Spec } from "@/components/deal-info"; import { SaveButton } from "@/components/home-card";
import { me } from "@/lib/auth"; import { price } from "@/lib/calc"; import { band, dongName } from "@/lib/deals"; import { SLOTS, titleOf } from "@/lib/listing"; import { listing, photosOf } from "@/lib/listing-db"; import { dayText } from "@/lib/notices";
type P = { params: Promise<{ id: string }> };
const open = async (p: P) => { const r = await listing((await p.params).id); if (!r) return null; if (r.status === "live") return r; const u = await me(); return u && (u.id === r.user_id || u.admin) ? r : null; };
export async function generateMetadata(p: P): Promise<Metadata> { const r = await open(p); return { title: r ? titleOf(r.data) : "집" }; }
export default async function Page(p: P) {
  const r = await open(p); if (!r) notFound(); const u = await me(), d = r.data, own = u?.id === r.user_id;
  const name = <><p className="m">{titleOf(d)} {r.sample && <span className="ex">견본</span>}</p><h1 style={{ margin: "2px 0 6px" }}>{price(d.deposit ?? 0, d.rent ?? 0)}</h1><p style={{ fontWeight: 600 }}>{d.hook}</p></>;
  const seen = d.who === "owner" ? "운영자가 등기부등본과 본인인증으로 집주인을 확인했습니다." : "운영자가 중개사무소 등록번호를 확인했습니다.";
  return <><Link className="back" href="/homes">← 집 찾기</Link>{r.status !== "live" && <p className="note" style={{ marginBottom: 14 }}>아직 공개되지 않은 화면입니다. 올린 사람과 운영자만 볼 수 있습니다.</p>}
    <div className="dt"><div><div className="dgal">{photosOf(r).map((f, i) => <figure key={f.id}><img src={`/api/photos/${f.id}`} alt={`${titleOf(d)} ${SLOTS[f.slot][0]}`} loading={i ? "lazy" : "eager"} /><figcaption>{SLOTS[f.slot][0]}</figcaption>{!i && r.status === "live" && <SaveButton id={`u:${r.id}`} title={titleOf(d)} />}</figure>)}</div>
      <div className="mb" style={{ marginTop: 22 }}>{name}</div><section className="sec"><h2>집 정보</h2><Spec d={d} /></section>{d.body && <section className="sec"><h2>소개</h2><p className="pg" style={{ marginTop: 8 }}>{d.body}</p></section>}
      <section className="sec"><DongPrice code={d.code} dong={dongName(d.dong)} kind={d.kind} b={band(d.sqm ?? 0)} /></section></div>
    <aside className="side"><div className="pc1" style={{ marginBottom: 18 }}>{name}</div><div className="who">{r.sample ? <p><b>운영자가 시험으로 올린 견본입니다.</b><br /><span className="m">실제로 계약할 수 있는 집이 아닙니다.</span></p> : r.status === "live" && <p><b>{seen}</b><br /><span className="m">계약할 때는 등기부등본을 새로 떼어 다시 확인하세요.</span></p>}<Office d={d} />{own ? <Link className="btn l" href="/my">내가 올린 집 관리하기</Link> : r.status === "live" && <Ask id={r.id} logged={!!u} />}</div>{r.live_at && <p className="m sm" style={{ marginTop: 10 }}>{dayText(new Date(+r.live_at + 9 * 36e5).toISOString().slice(0, 10))}에 공개</p>}</aside></div></>;
}
