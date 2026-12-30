import type { Metadata } from "next"; import { Saved } from "@/components/finder"; import { Top } from "@/components/ui";
export const metadata: Metadata = { title: "저장한 집" };
export default function Page() { return <><Top title="저장한 집" /><Saved /></>; }
