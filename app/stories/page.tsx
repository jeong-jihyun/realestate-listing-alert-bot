import type { Metadata } from "next";
import { StoryBrowser } from "@/components/story-browser";
import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "집 이야기" };
export default function Page() { return <><Top title="집 이야기">집을 보는 눈이 생기는 짧은 글을 모았습니다.</Top><StoryBrowser /></>; }
