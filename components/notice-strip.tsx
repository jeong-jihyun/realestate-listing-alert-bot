import { connection } from "next/server";
import { card, openList, state, today } from "@/lib/notices";
import { loadNotices } from "@/lib/notices-source";
import { NoticeRow } from "./notice-list";
import { Head } from "./ui";
/** 첫 화면: 연결이 안 됐으면 아무것도 보이지 않습니다. */
export async function NoticeStrip() {
  await connection();
  const d = await loadNotices(), t = today(); if (!d.ok) return null;
  const l = openList(d.list, t); if (!l.length) return null;
  return <section className="sec"><Head title={`지금 신청할 수 있는 공공임대 ${l.filter((n) => state(n, t) === "접수 중").length}건`} href="/public-housing" more="모두 보기" /><div className="nts" style={{ marginTop: 0 }}>{l.slice(0, 4).map((n) => <NoticeRow key={n.id} n={card(n)} t={t} />)}</div></section>;
}
