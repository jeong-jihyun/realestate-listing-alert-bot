import type { Metadata } from "next"; import { hidden } from "@/lib/site"; import Link from "next/link"; import { notFound, redirect } from "next/navigation";
import { ListingForm } from "@/components/listing-form"; import { Top } from "@/components/ui"; import { need } from "@/lib/auth"; import { ownerOpen } from "@/lib/identity"; import { months } from "@/lib/listing"; import { listing } from "@/lib/listing-db"; import { today } from "@/lib/notices";
export const metadata: Metadata = hidden("집 올리기");
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, u = await need(`/add/${id}`), r = await listing(id); if (!r || r.user_id !== u.id) notFound(); if (!["draft", "rejected"].includes(r.status)) redirect("/my");
  return <div className="nar"><Link className="back" href="/my">← 내 정보</Link><Top title="집 올리기" />{r.reason && <p className="note" style={{ marginBottom: 18 }}><b>운영자가 적은 고칠 점</b><br />{r.reason}</p>}<ListingForm id={r.id} owner={ownerOpen(u)} init={r.data} files={r.files} when={months(today())} /></div>;
}
