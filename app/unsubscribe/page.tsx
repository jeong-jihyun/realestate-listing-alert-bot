import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link"; import { Top } from "@/components/ui";
export const metadata: Metadata = hidden("이메일 알림 끄기");
export default async function Page({ searchParams }: { searchParams: Promise<{ u?: string; t?: string; done?: string }> }) {
  const { u = "", t = "", done } = await searchParams; return <div className="lgb">{done ? <><Top title="이메일 알림을 껐습니다">더는 이메일을 보내지 않습니다. 앱의 ‘받는 방법’에서 다시 연결할 수 있습니다.</Top><Link className="btn l" href="/alerts?t=way">받는 방법 보기</Link></> : <><Top title="이메일 알림 끄기">이메일로 오는 알림만 끕니다. 만든 조건과 다른 알림은 그대로입니다.</Top><form method="post" action={`/api/unsubscribe?u=${encodeURIComponent(String(u))}&t=${encodeURIComponent(String(t))}`}><button className="btn">그만 받기</button></form></>}</div>;
}
