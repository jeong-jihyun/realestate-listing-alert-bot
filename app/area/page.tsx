import type { Metadata } from "next";
import { Suspense } from "react";
import { TownList } from "@/components/lists";
import { StationView } from "@/components/station-view";
import { Head, Top } from "@/components/ui";
export const metadata: Metadata = { title: "동네 읽기" };
export default function Page() { return <><Top title="동네 읽기">집만큼 중요한 역과 동네를 함께 봅니다.</Top><Head title="역에서 얼마나 걸을까?" /><Suspense><StationView /></Suspense>
  <section className="sec"><Head title="요즘 뜨는 동네" tag="예시 수치" /><p className="m" style={{ marginBottom: 12 }}>전월세 계약이 많이 늘어난 순서로 보여 줄 자리입니다. 지금 숫자는 화면 확인용이며 실제 순위가 아닙니다.</p><TownList open /></section></>; }
