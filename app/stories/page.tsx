import type { Metadata } from "next"; import { page } from "@/lib/site";
import { StoryBrowser } from "@/components/story-browser";
import { Top } from "@/components/ui";
export const metadata: Metadata = page("집 이야기", "집 구조 읽는 법, 가구 놓는 법, 계약 전에 확인할 것을 사진과 함께 읽습니다.", "/stories");
export default function Page() { return <><Top title="집 이야기">집을 보는 눈이 생기는 짧은 글을 모았습니다.</Top><StoryBrowser /></>; }
