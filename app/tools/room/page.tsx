import type { Metadata } from "next"; import { page } from "@/lib/site"; import Link from "next/link"; import { Suspense } from "react";
import { RoomPlanner } from "@/components/room-planner"; import { Top } from "@/components/ui";
export const metadata: Metadata = page("가구 놓아 보기", "방 크기를 넣고 침대와 책상을 놓아 보며 들어갈지 미리 봅니다.", "/tools/room");
export default function Page() { return <><Link className="back" href="/tools">← 도구 상자</Link><Top title="가구 놓아 보기">이사 가기 전에 침대와 책상이 들어가는지 확인하세요.</Top><Suspense><RoomPlanner /></Suspense></>; }
