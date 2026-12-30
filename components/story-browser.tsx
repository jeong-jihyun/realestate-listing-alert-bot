"use client";
import { useState } from "react";
import { cats, stories } from "@/lib/stories";
import { StoryList } from "./lists";
export function StoryBrowser() { const [c, setC] = useState<(typeof cats)[number]>("전체"), l = stories.filter((s) => c === "전체" || s.cat === c); return <><div className="chips" style={{ marginBottom: 20 }}>{cats.map((x) => <button key={x} type="button" aria-pressed={c === x} onClick={() => setC(x)}>{x}</button>)}</div><StoryList wide list={l} /></>; }
