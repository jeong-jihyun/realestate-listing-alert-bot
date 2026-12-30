import type { Metadata } from "next"; import Link from "next/link"; import { redirect } from "next/navigation";
import { Help } from "@/components/actions-ui"; import { Top } from "@/components/ui"; import { me } from "@/lib/auth"; import { page } from "@/lib/site";
export const metadata: Metadata = page("운영자에게 문의", "앱 사용, 매물 신고, 개인정보에 대한 문의를 운영자에게 보냅니다.", "/contact");
export default async function Page() {
  const u = await me(); if (u?.admin) redirect("/messages");
  return <div className="nar"><Top title="운영자에게 문의">앱에서 막힌 점, 잘못된 정보, 개인정보에 대한 요청을 보내 주세요.</Top>{!u && <p className="note" style={{ marginBottom: 20 }}><Link className="act" href="/login?next=/contact">로그인하고 보내면</Link> 이메일을 적지 않아도 앱 안 문의함에서 답장을 볼 수 있습니다.</p>}<Help logged={!!u} />
    <p className="m sm" style={{ marginTop: 16 }}>특정 집에 대한 문의는 그 집 화면의 문의하기로 보내 주세요. 적은 내용은 답장에만 쓰고, 답장을 마치거나 90일이 지나면 지웁니다. <Link className="act" href="/privacy">개인정보 처리 안내</Link></p></div>;
}
