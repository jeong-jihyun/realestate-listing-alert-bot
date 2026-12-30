import type { Metadata } from "next"; import { AddHome } from "@/components/add-home"; import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "집 올리기" };
export default function Page() { return <><Top title="집 올리기">사진 순서만 따라오면 첫인상이 좋은 매물이 됩니다.</Top><AddHome /></>; }
