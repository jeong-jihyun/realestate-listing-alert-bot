import type { Metadata } from "next"; import Link from "next/link";
import { ListingForm } from "@/components/listing-form"; import { Top } from "@/components/ui"; import { me } from "@/lib/auth"; import { blank, months, SLOTS } from "@/lib/listing"; import { today } from "@/lib/notices";
export const metadata: Metadata = { title: "집 올리기" };
export default async function Page() {
  const u = await me(), top = <Top title="집 올리기">사진 순서만 따라오면 첫인상이 좋은 매물이 됩니다.</Top>;
  if (u) return <div className="nar">{top}<ListingForm id={null} init={blank} files={[]} when={months(today())} /></div>;
  return <>{top}<div className="gr">{([["1. 사진 찍기", `${SLOTS.map(([k]) => k).join(", ")} 순서로 찍습니다. 세 장부터 올릴 수 있습니다.`], ["2. 사실대로 적기", "주소, 층, 면적, 가격, 입주 시기를 적습니다. 직거래 광고에 꼭 있어야 하는 내용입니다."], ["3. 확인받고 공개", "집주인은 등기부등본과 휴대폰 본인인증으로, 중개사는 등록번호로 확인합니다."]]).map(([a, b]) => <div className="who" key={a} style={{ alignContent: "start" }}><h2>{a}</h2><p>{b}</p></div>)}</div>
    <Link className="btn" style={{ maxWidth: 420, marginTop: 24 }} href="/login?next=/add">로그인하고 집 올리기</Link><p className="m sm" style={{ marginTop: 12 }}>공인중개사 또는 집주인 본인만 올릴 수 있습니다. 올리는 비용은 없습니다.</p></>;
}
