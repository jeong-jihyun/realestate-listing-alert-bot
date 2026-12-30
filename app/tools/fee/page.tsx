import type { Metadata } from "next"; import { page } from "@/lib/site"; import Link from "next/link";
import { FeeCalc } from "@/components/calcs"; import { Top } from "@/components/ui";
export const metadata: Metadata = page("중개보수 계산기", "전세와 월세 계약의 중개보수 상한을 계산합니다.", "/tools/fee");
export default function Page() { return <><Link className="back" href="/tools">← 도구 상자</Link><Top title="중개보수 계산기">전세와 월세 계약에서 낼 수 있는 가장 큰 금액입니다.</Top><FeeCalc /></>; }
