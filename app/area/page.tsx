import type { Metadata } from "next"; import { page } from "@/lib/site";
import { Suspense } from "react";
import Link from "next/link";
import { Rising } from "@/components/deals";
import { StationView } from "@/components/station-view";
import { Head, Top } from "@/components/ui";
import type { Trend } from "@/lib/deals";
import trend from "@/lib/trend.json";
export const metadata: Metadata = page("동네 읽기", "역 둘레와 동네별 전월세 실거래를 비교하고, 최근 계약이 늘어난 동네를 봅니다.", "/area");
export default function Page() { return <><Top title="동네 읽기">집만큼 중요한 역과 동네를 함께 봅니다.</Top><Head title="역에서 얼마나 걸을까?" /><Suspense><StationView /></Suspense>
  <section className="sec"><Head title="전국 동네 시세" /><Link className="btn" href="/area/prices">우리 동네 전월세 찾기</Link></section>
  <section className="sec"><Head title="요즘 뜨는 동네" rule="rising" /><p className="m" style={{ marginBottom: 12 }}>작년 같은 기간보다 전월세 계약이 많이 늘어난 순서입니다.</p><Rising t={trend as Trend} n={10} open /></section></>; }
