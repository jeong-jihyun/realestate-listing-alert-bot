import type { Metadata } from "next"; import { page } from "@/lib/site";
import { ToolList } from "@/components/lists";
import { Top } from "@/components/ui";
export const metadata: Metadata = page("도구 상자", "월 부담 비교, 중개보수 계산, 가구 놓아 보기, 방문 체크를 무료로 씁니다.", "/tools");
export default function Page() { return <><Top title="도구 상자">집을 고르고 계약할 때 바로 쓰는 도구입니다.</Top><ToolList /></>; }
