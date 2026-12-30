import type { Metadata } from "next"; import { page } from "@/lib/site";
import { connection } from "next/server";
import { Suspense } from "react";
import { NoticeBrowser } from "@/components/notice-list";
import { Head, Top } from "@/components/ui";
import { card, openList, today } from "@/lib/notices";
import { loadNotices } from "@/lib/notices-source";
import { publicHousing } from "@/lib/stories";
export const metadata: Metadata = page("공공임대 모집공고", "행복주택, 국민임대, 매입임대 등 지금 신청할 수 있는 공공임대 공고를 지역별로 봅니다.", "/public-housing");
export const maxDuration = 60;
const when = (s: string) => new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(s));
const Official = () => <div className="two" style={{ marginTop: 14, gap: 12 }}><a className="btn l" href="https://www.myhome.go.kr" target="_blank" rel="noreferrer">마이홈포털 열기</a><a className="btn l" href="https://apply.lh.or.kr" target="_blank" rel="noreferrer">LH청약플러스 열기</a></div>;
async function Live() {
  await connection();
  const d = await loadNotices(), t = today();
  if (!d.ok) return <><p className="note" data-source={d.why}>{d.why === "nokey" ? "모집공고 자동 연결을 준비하고 있습니다. 연결되기 전에는 아래 공식 사이트에서 볼 수 있습니다." : "지금은 모집공고를 불러오지 못했습니다. 잠시 뒤 다시 열거나 아래 공식 사이트에서 확인해 주세요."}</p><Official /></>;
  return <><NoticeBrowser list={openList(d.list, t).map(card)} t={t} /><p className="m sm" style={{ marginTop: 18 }}>국토교통부 마이홈포털 자료를 {when(d.at)}에 받았습니다. 접수 중이거나 접수를 앞둔 공고만 보입니다.</p></>;
}
export default function Page() { return <><Top title="공공임대 모집공고" rule="notice">접수가 끝나 가는 순서로 모았습니다.</Top>
  <Suspense fallback={<p className="note">모집공고를 불러오는 중입니다.</p>}><Live /></Suspense>
  <section className="sec"><p className="note">여기에 모든 기관의 공고가 있지는 않습니다. 서울의 SH와 경기의 GH 공고는 각 기관 사이트에서 따로 확인하세요.</p><div className="two" style={{ marginTop: 14, gap: 12 }}><a className="btn l" href="https://www.i-sh.co.kr" target="_blank" rel="noreferrer">SH 사이트 열기</a><a className="btn l" href="https://apply.gh.or.kr" target="_blank" rel="noreferrer">GH 청약 사이트 열기</a></div></section>
  <section className="sec"><Head title="종류별로 무엇이 다를까" /><div className="gr">{publicHousing.map(([t, w, d]) => <div className="who" key={t} style={{ alignContent: "start" }}><h3>{t}</h3><p><b>{w}</b></p><p>{d}</p></div>)}</div><p className="m sm" style={{ marginTop: 14 }}>소득과 자산 기준, 살 수 있는 기간은 공고마다 다르므로 원문 공고를 꼭 확인하세요.</p></section></>; }
