import type { Metadata } from "next"; import { page } from "@/lib/site"; import Link from "next/link";
import { Top } from "@/components/ui"; import { words } from "@/lib/stories";
export const metadata: Metadata = page("부동산 말 사전", "전용면적, 확정일자, 대항력처럼 계약 때 만나는 말을 쉽게 풀었습니다.", "/tools/words");
export default function Page() { return <><Link className="back" href="/tools">← 도구 상자</Link><Top title="부동산 말 사전">계약서와 등기부등본에 나오는 말을 쉽게 풀었습니다.</Top><dl style={{ maxWidth: 760 }}>{words.map(([a, b]) => <div className="wd1" key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></>; }
