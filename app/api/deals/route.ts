import { unstable_cache } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { datago, SourceError } from "@/lib/datago";
import { KINDS, months, readDeals, summarize, type Deal, type Region } from "@/lib/deals";
import { today } from "@/lib/notices";
import { regionOf } from "@/lib/regions";
// 주간 자동 작업(scripts/collect-deals.mjs)이 부르는 주소. 시군구 하나의 석 달 전월세를 동네별로 정리해 돌려줍니다.
export const maxDuration = 120;
// 아파트 15126474, 연립다세대 15126473, 단독·다가구 15126472, 오피스텔 15126475
const SVC = ["AptRent", "RHRent", "SHRent", "OffiRent"], ROWS = 1000;
async function month(code: string, kind: number, ym: string): Promise<Deal[]> {
  const out: Deal[] = [], name = `RTMSDataSvc${SVC[kind]}`; let seen = 0;
  for (let n = 1; n <= 30; n++) {
    let r; const text = await datago(`${name}/get${name}`, { LAWD_CD: code, DEAL_YMD: ym, pageNo: String(n), numOfRows: String(ROWS) });
    try { r = readDeals(text); } catch { throw new SourceError("down"); }
    out.push(...r.deals); seen += r.rows; if (!r.rows || seen >= r.total) return out;
  }
  throw new SourceError("down");
}
// 짧은 시간에 많이 부르면 잠시 막히므로(limit) 쉬었다가 다시 부릅니다
async function again<T>(f: () => Promise<T>): Promise<T> {
  for (let n = 0; ; n++) try { return await f(); } catch (e) { if (n > 2 || !(e instanceof SourceError) || (e.why !== "down" && e.why !== "limit")) throw e; await new Promise((r) => setTimeout(r, 2000 * (n + 1))); }
}
async function collect(code: string, now: string[], prev: string[]): Promise<Region> {
  const jobs = [...now, ...prev].flatMap((ym) => SVC.map((_, k) => ({ ym, k }))), a: Deal[][] = SVC.map(() => []), b: Deal[][] = SVC.map(() => []);
  let i = 0;
  await Promise.all(Array.from({ length: 3 }, async () => { while (i < jobs.length) { const j = jobs[i++]; const l = await again(() => month(code, j.k, j.ym)); const t = (now.includes(j.ym) ? a : b)[j.k]; for (const x of l) t.push(x); } }));
  return { code, at: today(), now, prev, dongs: summarize(a, b) };
}
const cached = unstable_cache(collect, ["deals-v1"], { revalidate: 172800 });
// ?check=1 은 네 가지 자료의 활용신청이 모두 되었는지만 확인합니다
const check = unstable_cache(async (ym: string) => Promise.all(SVC.map(async (_, k) => { try { return [KINDS[k], (await month("11440", k, ym)).length] as const; } catch (e) { return [KINDS[k], e instanceof SourceError ? e.why : "down"] as const; } })), ["deals-check-v1"], { revalidate: 60 });
export async function GET(req: NextRequest) {
  const m = months(today()), q = req.nextUrl.searchParams;
  if (q.get("check")) return NextResponse.json(await check(m.now[2]));
  const r = regionOf(q.get("code") ?? ""); if (!r) return NextResponse.json({ error: "code" }, { status: 400 });
  try { return NextResponse.json(await cached(r.code, m.now, m.prev)); } catch (e) {
    const why = e instanceof SourceError ? e.why : "down"; console.error(`[deals] ${r.code} ${why}`);
    return NextResponse.json({ error: why }, { status: 503 });
  }
}
