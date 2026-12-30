import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { LiveHome } from "@/components/live-card";
import { liveCards } from "@/lib/listing-db";
import { HomeCard } from "@/components/home-card";
import { NoticeStrip } from "@/components/notice-strip";
import { PlanStrip, StoryList, ToolList, pickStories } from "@/components/lists";
import { Quiz } from "@/components/quiz";
import { Splash } from "@/components/splash";
import { Head, Img } from "@/components/ui";
import { Rising } from "@/components/deals";
import type { Trend } from "@/lib/deals";
import trend from "@/lib/trend.json";
import { stations } from "@/lib/areas";
import { homes } from "@/lib/homes";
import { publicHousing, stories } from "@/lib/stories";
export const metadata: Metadata = { alternates: { canonical: "/" } };
async function NewHomes() { await connection(); const l = await liveCards(4); return l.length ? <section className="sec"><Head title="새로 올라온 집" href="/homes" more="모두 보기" /><div className="gr n3">{l.map((h) => <LiveHome key={h.id} h={h} />)}</div></section> : null; }
export default function Page() {
  const lead = stories[0];
  return <>
    <Splash />
    <Link className="hero" href={`/stories/${lead.slug}`}><Img id={lead.home} shot={lead.shot} eager /><div><h1>{lead.title}</h1><p>{lead.sub}</p></div></Link>
    <Suspense><NoticeStrip /></Suspense>
    <Suspense><NewHomes /></Suspense>
    <section className="sec"><Head title="구경하는 집" tag="견본" href="/homes" more="모두 보기" /><div className="gr n3">{homes.slice(0, 4).map((h) => <HomeCard key={h.id} h={h} />)}</div></section>
    <section className="sec"><Head title="구조가 마음에 드는 집" tag="견본" /><PlanStrip /></section>
    <section className="sec"><Head title="집 이야기" href="/stories" more={`${stories.length}편 모두 보기`} /><StoryList wide list={pickStories("table-instead-of-sofa", "read-sunlight", "first-visit", "living-room-between")} /></section>
    <section className="sec"><Head title="도구 상자" href="/tools" more="모두 보기" /><ToolList /></section>
    <section className="sec"><Head title="요즘 뜨는 동네" href="/area" more="동네 읽기" /><Rising t={trend as Trend} n={3} /></section>
    <section className="sec"><Head title="역에서 집 찾기" /><div className="chips">{stations.map((s) => <Link key={s.slug} href={`/area?s=${s.slug}`}>{s.name}</Link>)}</div></section>
    <section className="sec"><Quiz /></section>
    <section className="sec"><Head title="계약 전에 읽어 두세요" /><StoryList wide list={pickStories("registry", "after-moving", "broker-fee", "upkeep")} /></section>
    <section className="sec"><Head title="공공임대, 나에게 맞는 집은" href="/public-housing" more="알아보기" /><div className="chips">{publicHousing.map(([t]) => <Link key={t} href="/public-housing">{t}</Link>)}</div></section>
  </>;
}
