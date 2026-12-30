import type { Metadata } from "next";
import Link from "next/link";
import { DealFinder } from "@/components/deals";
import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "동네 시세 찾기" };
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string | string[]; d?: string | string[] }> }) {
  const { c, d } = await searchParams, s = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);
  return <><Link className="back" href="/area">← 동네</Link><Top title="동네 시세 찾기">전국에서 실제로 계약된 전월세 가격입니다.</Top><DealFinder key={`${s(c)}${s(d)}`} code={s(c)} dong={s(d)} /></>;
}
