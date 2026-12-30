import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Gallery } from "@/components/gallery";
import { StoryList } from "@/components/lists";
import { compare, price, pyeong, won } from "@/lib/calc";
import { home, homes, spots } from "@/lib/homes";
import { stories } from "@/lib/stories";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => homes.map((h) => ({ id: h.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const h = home((await params).id); return { title: h ? `${h.title} 견본` : "집" }; }
export default async function Page({ params }: P) {
  const h = home((await params).id); if (!h) notFound();
  const c = compare(h.deposit, h.rent, h.avg), mine = h.rent || h.deposit, mx = Math.max(mine, h.avg), f = (v: number) => (h.rent ? `월 ${v}만원` : won(v)), st = stories.filter((s) => s.home === h.id).slice(0, 2);
  const spec: [string, string][] = [["전용면적", `${h.sqm}㎡ (${pyeong(h.sqm)}평)`], ["층", h.floor], ["방", h.rooms], ["방향", `${h.face} (거실)`], ["관리비", `월 ${h.upkeep}만원`], ["준공", h.built], ["입주", h.moveIn], ["난방", h.heat], ["승강기", h.lift], ["주차", h.park], ["반려동물", h.pet], ["등록", h.from === "집주인" ? "집주인 직접" : "중개사무소"]];
  const name = <><p className="m">{h.title} · {h.gu} <span className="ex">견본</span></p><h1 style={{ margin: "2px 0 6px" }}>{price(h.deposit, h.rent)}</h1><p style={{ fontWeight: 600 }}>{h.hook}</p></>;
  return <>
    <Link className="back" href="/homes">← 집 찾기</Link>
    <div className="dt"><div>
      <Gallery h={h} spots={spots(h.id)} />
      <div className="mb" style={{ marginTop: 22 }}>{name}</div>
      <section className="sec"><h2>집 정보</h2><dl className="spx">{spec.map(([a, b]) => <div key={a} className={b.length > 10 ? "w" : ""}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></section>
      <section className="sec"><h2>{c.text}</h2><div className="ba"><div className="on"><span>이 집</span><span><i style={{ width: `${(mine / mx) * 100}%` }} /></span><b>{f(mine)}</b></div><div><span>동네 평균</span><span><i style={{ width: `${(h.avg / mx) * 100}%` }} /></span><b>{f(h.avg)}</b></div></div><p className="m sm">{h.gu}에서 면적{h.rent ? "과 보증금" : ""}이 비슷한 거래 {h.deals}건의 평균이라는 가정으로 만든 견본 수치입니다. 3단계에서 국토교통부 실거래로 바뀝니다.</p></section>
      <section className="sec"><h2>걸어서 만나는 동네</h2><dl className="spx"><div className="w"><dt>지하철</dt><dd>{h.station} 걸어서 {h.walk}분</dd></div>{h.around.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}분</dd></div>)}</dl><Link className="btn l" style={{ marginTop: 14 }} href={`/area?s=${h.stationSlug}`}>{h.station} 둘레 살펴보기</Link></section>
    </div>
    <aside className="side"><div className="pc1" style={{ marginBottom: 18 }}>{name}</div>
      <div className="who"><p><b>구조를 보여 주려고 만든 견본 집입니다.</b><br /><span className="m">실제로 계약할 수 있는 집이 아니라서 문의는 받지 않습니다.</span></p><Link className="btn" href={`/tools/room?w=${spots(h.id)[0].w}&d=${spots(h.id)[0].d}`}>이 {spots(h.id)[0].name}에 가구 놓아 보기</Link></div>
      {st.length > 0 && <div style={{ marginTop: 24 }}><h2 style={{ marginBottom: 12 }}>이 구조 이야기</h2><div style={{ display: "grid" }}><StoryList list={st} /></div></div>}
    </aside></div>
  </>;
}
