import type { Metadata } from "next";
import { ToolList } from "@/components/lists";
import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "도구 상자" };
export default function Page() { return <><Top title="도구 상자">집을 고르고 계약할 때 바로 쓰는 도구입니다.</Top><ToolList /></>; }
