import type { Metadata } from "next"; import Link from "next/link";
import { RentCalc } from "@/components/calcs"; import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "월 부담 비교" };
export default function Page() { return <><Link className="back" href="/tools">← 도구 상자</Link><Top title="월 부담 비교">보증금과 월세가 다른 두 집을 같은 기준으로 견줍니다.</Top><RentCalc /></>; }
