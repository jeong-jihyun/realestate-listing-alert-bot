import type { Metadata } from "next"; import { page } from "@/lib/site"; import { connection } from "next/server";
import { Finder } from "@/components/finder"; import { Top } from "@/components/ui"; import { liveCards } from "@/lib/listing-db";
export const metadata: Metadata = page("집 찾기", "거실, 침실, 평면도 사진으로 구조부터 보고 고르는 전세와 월세.", "/homes");
export default async function Page() { await connection(); return <><Top title="집 찾기">&lsquo;견본&rsquo; 표시가 없는 집은 운영자가 올린 사람을 확인한 집입니다.</Top><Finder live={await liveCards()} /></>; }
