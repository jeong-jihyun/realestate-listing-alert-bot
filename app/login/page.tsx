import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import { redirect } from "next/navigation";
import { Top } from "@/components/ui"; import { me, safeNext } from "@/lib/auth"; import { hasDb } from "@/lib/db"; import { providers } from "@/lib/oauth";
export const metadata: Metadata = hidden("로그인");
const E: Record<string, string> = { off: "아직 연결되지 않은 로그인 방법입니다.", again: "로그인 시간이 지났습니다. 다시 눌러 주세요.", cancel: "로그인을 취소했습니다.", fail: "로그인하지 못했습니다. 잠시 뒤 다시 해 주세요." };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; e?: string }> }) {
  const { next, e } = await searchParams, to = safeNext(next); if (await me()) redirect(to); const l = hasDb ? providers() : [];
  return <div className="lgb"><Top title="로그인">저장한 집을 이어 보고, 집을 올리고, 문의를 주고받을 때 씁니다. 집과 공고를 보는 데는 로그인이 필요 없습니다.</Top>
    {e && E[e] && <p className="note" role="alert" style={{ marginBottom: 14 }}>{E[e]}</p>}
    {l.length ? <div className="lg">{l.map((p) => <a key={p.id} className={`btn ${p.id}`} href={`/api/auth/${p.id}?next=${encodeURIComponent(to)}`}>{p.name}로 계속하기</a>)}</div> : <p className="note">로그인을 준비하고 있습니다. 저장한 집은 지금도 이 기기에 남습니다.</p>}
    <p className="m sm" style={{ marginTop: 16 }}>로그인하면 이름(별명)과 계정 구분 번호만 받습니다. <a className="act" href="/privacy">개인정보 처리 안내</a></p></div>;
}
