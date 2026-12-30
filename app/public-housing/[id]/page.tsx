import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NoticeRow } from "@/components/notice-list";
import { card, dayText, due, money, openList, region, state, today } from "@/lib/notices";
import { loadNotices } from "@/lib/notices-source";
import { publicHousing } from "@/lib/stories";
export const dynamic = "force-dynamic";
export const maxDuration = 60;
type P = { params: Promise<{ id: string }> };
const find = async (p: P["params"]) => { const { id } = await p, d = await loadNotices(); return { d, n: d.ok ? d.list.find((x) => x.id === id) : undefined }; };
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: (await find(params)).n?.name ?? "모집공고" }; }
export default async function Page({ params }: P) {
  const { d, n } = await find(params);
  const back = <Link className="back" href="/public-housing">← 모집공고</Link>;
  if (!d.ok) return <>{back}<p className="note">지금은 이 공고를 불러오지 못했습니다. 잠시 뒤 다시 열어 주세요.</p></>;
  if (!n) notFound();
  const t = today(), s = state(n, t), [a, b] = due(n, t), c = card(n), kind = publicHousing.find(([k]) => n.type.includes(k)), more = openList(d.list, t).filter((x) => x.id !== n.id && card(x).regions.some((r) => c.regions.includes(r))).sort((x, y) => Number(card(x).regions.length > 3) - Number(card(y).regions.length > 3)).slice(0, 4);
  const spec: [string, string][] = [["접수 시작", dayText(n.begin)], ["접수 마감", dayText(n.end)], ["당첨 발표", dayText(n.result)], ["공고일", dayText(n.posted)], ["공급 기관", n.org || "원문 확인"], ["집 종류", n.house || "원문 확인"], ["모집", c.units ? `${c.units.toLocaleString("ko-KR")}호` : "원문 확인"]];
  return <>{back}
    <p className="act">{[n.type, n.org].filter(Boolean).join(" · ")}{n.fixed && " · 정정된 공고"}</p><h1 style={{ margin: "4px 0 8px" }}>{n.name}</h1><p className="m">{c.where}</p>
    <div className="dt" style={{ marginTop: 22 }}><div>
      <div className={`dl ${s === "접수 중" ? "on" : ""}`}><b>{a} {b}</b><span>{s === "접수 예정" ? `${dayText(n.begin)}부터 접수` : s === "일정 확인" ? "접수 날짜는 원문에서 확인하세요" : `${dayText(n.end)}까지 접수${n.end === t ? ". 몇 시까지인지는 원문에서 확인하세요" : ""}`}</span></div>
      <dl className="spx">{spec.map(([x, y]) => <div key={x} className="w"><dt>{x}</dt><dd>{y}</dd></div>)}{n.ask && <div className="w"><dt>문의</dt><dd>{n.ask}</dd></div>}</dl>
      <section className="sec"><h2 style={{ marginBottom: 12 }}>모집하는 곳 {n.places.length > 1 && `${n.places.length}곳`}</h2><div className="pls">{n.places.map((p, i) => <div key={i}><h3>{p.name || [region(p.sido), p.sigungu].filter(Boolean).join(" ") || "원문 확인"}</h3><p className="m">{p.addr || [p.sido, p.sigungu].filter(Boolean).join(" ")}</p><p>{[p.units && `${p.units.toLocaleString("ko-KR")}호`, p.deposit !== null && `보증금 ${money(p.deposit)}`, p.rent !== null && `월 ${money(p.rent)}`, p.heat].filter(Boolean).join(" · ") || "모집 수와 임대료는 원문에서 확인하세요."}</p></div>)}</div><p className="m sm" style={{ marginTop: 12 }}>보증금과 임대료는 집 크기, 소득, 신청 자격에 따라 달라집니다.</p></section>
    </div>
    <aside className="side"><div className="who"><p><b>사진과 평면도는 원문에서 확인하세요.</b><br /><span className="m">마이홈포털이 앱에 보내 주는 자료에는 사진이 없습니다. 신청 자격과 준비 서류도 원문 공고가 기준입니다.</span></p>
      {n.url && <a className="btn" href={n.url} target="_blank" rel="noreferrer">마이홈포털에서 공고 보기</a>}{n.origin && <a className="btn l" href={n.origin} target="_blank" rel="noreferrer">{n.org || "공급 기관"} 공고 보기</a>}</div>
      {kind && <div className="note" style={{ marginTop: 16 }}><b>{kind[0]}</b><br />{kind[1]}. {kind[2]}</div>}</aside></div>
    {more.length > 0 && <section className="sec"><h2>같은 지역의 다른 공고</h2><div className="nts">{more.map((x) => <NoticeRow key={x.id} n={card(x)} t={t} />)}</div></section>}
  </>;
}
