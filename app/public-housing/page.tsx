import type { Metadata } from "next";
import { Head, Top } from "@/components/ui";
import { publicHousing } from "@/lib/stories";
export const metadata: Metadata = { title: "공공임대 알아보기" };
export default function Page() { return <><Top title="공공임대 알아보기">이름은 비슷해도 대상과 방식이 다릅니다. 나에게 맞는 집부터 찾아보세요.</Top>
  <div className="gr">{publicHousing.map(([t, w, d]) => <div className="who" key={t} style={{ alignContent: "start" }}><h2>{t}</h2><p><b>{w}</b></p><p>{d}</p></div>)}</div>
  <section className="sec"><Head title="지금 모집하는 곳" /><p className="note">실제 모집 공고는 2단계에서 이 자리에 자동으로 들어옵니다. 그전에는 아래 공식 사이트에서 볼 수 있습니다.</p><div className="two" style={{ marginTop: 14, gap: 12 }}><a className="btn l" href="https://www.myhome.go.kr" target="_blank" rel="noreferrer">마이홈포털 열기</a><a className="btn l" href="https://apply.lh.or.kr" target="_blank" rel="noreferrer">LH청약플러스 열기</a></div><p className="m sm" style={{ marginTop: 12 }}>소득과 자산 기준, 살 수 있는 기간은 공고마다 다르므로 원문 공고를 꼭 확인하세요.</p></section></>; }
