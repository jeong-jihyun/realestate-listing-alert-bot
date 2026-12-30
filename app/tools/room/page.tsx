import type { Metadata } from "next"; import Link from "next/link"; import { Suspense } from "react";
import { RoomPlanner } from "@/components/room-planner"; import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "가구 놓아 보기" };
export default function Page() { return <><Link className="back" href="/tools">← 도구 상자</Link><Top title="가구 놓아 보기">이사 가기 전에 침대와 책상이 들어가는지 확인하세요.</Top><Suspense><RoomPlanner /></Suspense></>; }
