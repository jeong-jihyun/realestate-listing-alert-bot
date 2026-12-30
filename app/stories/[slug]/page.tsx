import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Checks } from "@/components/checks";
import { StoryList } from "@/components/lists";
import { Head, Img } from "@/components/ui";
import { home } from "@/lib/homes";
import { page } from "@/lib/site";
import { stories, story } from "@/lib/stories";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => stories.map((s) => ({ slug: s.slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const s = story((await params).slug); return s ? page(s.title, s.sub, `/stories/${s.slug}`, `/photo/${s.home}-${s.shot}.jpg`) : {}; }
export default async function Page({ params }: P) {
  const s = story((await params).slug); if (!s) notFound();
  const h = home(s.home)!, more = [...stories.filter((x) => x.cat === s.cat && x !== s), ...stories.filter((x) => x.cat !== s.cat)].slice(0, 4);
  return <><Link className="back" href="/stories">← 집 이야기</Link>
    <article className="art"><p className="act">{s.cat}</p><h1>{s.title}</h1><p className="m" style={{ fontSize: 17, marginTop: 8 }}>{s.sub}</p>
      {s.body.map((b, i) => <section key={i}>{b.h && <h2>{b.h}</h2>}{b.p.map((t) => <p key={t}>{t}</p>)}{b.img && <figure><div><Img id={b.img[0]} shot={b.img[1]} alt={b.img[2]} /></div><figcaption>{b.img[2]}</figcaption></figure>}</section>)}
      {s.check && <div className="who" style={{ marginTop: 32 }}><div><h3>집 보러 갈 때 확인하세요</h3><Checks id={`story-${s.slug}`} items={s.check} /></div></div>}
      {s.src && <p className="m sm" style={{ marginTop: 24 }}>참고한 곳: {s.src.map(([t, u], i) => <span key={u}>{i > 0 && ", "}<a href={u} target="_blank" rel="noreferrer" style={{ textDecoration: "underline" }}>{t}</a></span>)}. 2026년 12월 30일 기준이며 제도는 바뀔 수 있습니다.</p>}
      {s.cat !== "계약 전에" && <Link className="btn l" href={`/homes/${h.id}`} style={{ marginTop: 28 }}>이 집 구조 자세히 보기 (견본)</Link>}
    </article>
    <section className="sec"><Head title="이어서 읽기" /><StoryList wide list={more} /></section></>;
}
