import { unstable_cache } from "next/cache";
import { group, readPage, type Notice } from "./notices.ts";
// 마이홈포털 공공주택 모집공고(공공데이터포털 15108420). 인증키는 서버에서만 읽고 화면이나 기록에 남기지 않습니다.
const URL_ = "https://apis.data.go.kr/1613000/HWSPR02/rsdtRcritNtcList", ROWS = 100, MAX_PAGES = 20;
export type Loaded = { ok: true; at: string; list: Notice[] } | { ok: false; why: "nokey" | "key" | "limit" | "down" };
type Why = "key" | "limit" | "down";
class SourceError extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }

async function page(key: string, n: number) {
  let res: Response, text: string;
  try {
    res = await fetch(`${URL_}?${new URLSearchParams({ serviceKey: key, pageNo: String(n), numOfRows: String(ROWS) })}`, { cache: "no-store", signal: AbortSignal.timeout(8000) });
    text = await res.text();
  } catch { throw new SourceError("down"); } // 원래 오류에는 주소(인증키 포함)가 들어 있을 수 있어 넘기지 않습니다
  if (/LIMITED_NUMBER|"resultCode"\s*:\s*"22"/.test(text) || res.status === 429) throw new SourceError("limit");
  if (/SERVICE_KEY|SERVICE_ACCESS_DENIED|"resultCode"\s*:\s*"(20|30|31)"/.test(text) || res.status === 401 || res.status === 403) throw new SourceError("key");
  try { return readPage(JSON.parse(text)); } catch { throw new SourceError("down"); }
}
async function collect(): Promise<{ at: string; list: Notice[] }> {
  let key = process.env.DATA_GO_KR_KEY!.trim();
  if (/%[0-9a-f]{2}/i.test(key)) key = decodeURIComponent(key); // Encoding 키를 넣어도 되게
  const first = await page(key, 1), items = [...first.items], pages = Math.min(Math.ceil(first.total / ROWS), MAX_PAGES);
  for (let n = 2; n <= pages; n++) items.push(...(await page(key, n)).items);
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
