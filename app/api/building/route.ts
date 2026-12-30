import { unstable_cache } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { lot, readBuildings } from "@/lib/address";
import { me } from "@/lib/auth";
import { datago, SourceError } from "@/lib/datago";
// 주소를 고르면 건축물대장(15134735)에서 층수, 지은 해, 승강기를 찾아 줍니다. 하루 한도를 아끼려고 로그인한 사람만 씁니다.
const find = unstable_cache(async (bcode: string, platGbCd: string, bun: string, ji: string) => readBuildings(await datago("BldRgstHubService/getBrTitleInfo", { sigunguCd: bcode.slice(0, 5), bjdongCd: bcode.slice(5), platGbCd, bun, ji, numOfRows: "100", pageNo: "1", _type: "json" })), ["building-v1"], { revalidate: 2592000 });
export async function GET(req: NextRequest) {
  if (!(await me())) return NextResponse.json({ error: "login" }, { status: 401 });
  const q = req.nextUrl.searchParams, b = q.get("b") ?? "", l = lot(q.get("j") ?? ""); if (!/^\d{10}$/.test(b) || !l) return NextResponse.json({ error: "address" }, { status: 400 });
  try { return NextResponse.json({ list: await find(b, l.platGbCd, l.bun, l.ji) }); } catch (e) { const why = e instanceof SourceError ? e.why : "down"; console.error(`[building] ${why}`); return NextResponse.json({ error: why }, { status: 503 }); }
}
