import type { Metadata } from "next";
import { Finder } from "@/components/finder";
import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "집 찾기" };
export default function Page() { return <><Top title="집 찾기">지금은 견본 집입니다. &lsquo;집 올리기&rsquo;가 열리면 실제 매물로 바뀝니다.</Top><Finder /></>; }
