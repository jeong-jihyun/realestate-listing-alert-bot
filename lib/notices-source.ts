import { unstable_cache } from "next/cache";
import { datago, SourceError, type Why } from "./datago.ts";
import { group, readPage, type Notice } from "./notices.ts";
// 마이홈포털 공공주택 모집공고(공공데이터포털 15108420)
const ROWS = 100, MAX_PAGES = 20;
export type Loaded = { ok: true; at: string; list: Notice[] } | { ok: false; why: Why };
async function page(n: number) {
  const text = await datago("HWSPR02/rsdtRcritNtcList", { pageNo: String(n), numOfRows: String(ROWS) });
  try { return readPage(JSON.parse(text)); } catch { throw new SourceError("down"); }
}
async function collect(): Promise<{ at: string; list: Notice[] }> {
  const first = await page(1), items = [...first.items], pages = Math.min(Math.ceil(first.total / ROWS), MAX_PAGES);
  for (let n = 2; n <= pages; n++) items.push(...(await page(n)).items);
  return { at: new Date().toISOString(), list: group(items) };
}
// 3시간마다 새로 받습니다. 새로 받다가 실패하면 직전에 받은 목록이 그대로 쓰입니다.
const cached = unstable_cache(collect, ["public-notices-v1"], { revalidate: 10800, tags: ["notices"] });
let failed: { t: number; why: Why } | null = null;
export async function loadNotices(): Promise<Loaded> {
  if (!process.env.DATA_GO_KR_KEY?.trim()) return { ok: false, why: "nokey" };
  if (failed && Date.now() - failed.t < 60000) return { ok: false, why: failed.why }; // 고장 났을 때 모든 방문자가 기다리지 않게
  try { return { ok: true, ...(await cached()) }; } catch (e) {
    const why = e instanceof SourceError ? e.why : "down"; failed = { t: Date.now(), why };
    console.error(`[notices] ${why}`);
    return { ok: false, why };
  }
}
