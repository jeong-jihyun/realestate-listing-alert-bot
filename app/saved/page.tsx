import type { Metadata } from "next"; import { Saved } from "@/components/finder"; import { Top } from "@/components/ui"; import { me } from "@/lib/auth";
export const metadata: Metadata = { title: "저장한 집" };
export default async function Page() { return <><Top title="저장한 집" /><Saved user={!!(await me())} /></>; }
