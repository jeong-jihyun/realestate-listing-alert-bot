import "server-only";
import sharp from "sharp";
import { DOC } from "./listing.ts";
import { readFileAt } from "./files.ts";
import { homes } from "./homes.ts";
import { listing } from "./listing-db.ts";
import { appUrl } from "./oauth.ts";
// 알림에 넣을 사진. img 값: 매물 번호, 견본 집 이름, 또는 'notice'(공고용 참고 그림)
const W = 1200, H = 900, G = 8;
const bytes = async (b: BodyInit | null) => (b ? Buffer.from(await new Response(b).arrayBuffer()) : null);
const shown = async (name: string) => { const r = await fetch(`${appUrl()}/photo/${name}.jpg`, { signal: AbortSignal.timeout(8000) }); return r.ok ? Buffer.from(await r.arrayBuffer()) : null; };
export const coverUrl = (img: string) => (img === "notice" ? `${appUrl()}/photo/notice.jpg` : `${appUrl()}/api/cover/${img}`);
/** 사진 석 장(거실·침실·평면도 순)을 한 장으로 이어 붙입니다. 공개 중인 집만 됩니다. */
export async function cover(img: string, one = false): Promise<Buffer | null> {
  if (img === "notice") return shown("notice");
  let l: (Buffer | null)[];
  if (homes.some((h) => h.id === img)) l = await Promise.all((one ? ["a"] : ["a", "b", "cut"]).map((s) => shown(`${img}-${s}`)));
  else {
    const r = await listing(img); if (r?.status !== "live") return null;
    const p = r.files.filter((f) => f.slot < DOC), plan = p.find((f) => f.slot === 5), rest = p.filter((f) => f !== plan), pick = one ? [rest[0] ?? plan] : [...rest.slice(0, plan ? 2 : 3), ...(plan ? [plan] : [])];
    const { db } = await import("./db.ts"), sql = await db(), rows = await sql`select id, path from files where id in ${sql(pick.filter((x) => !!x).map((x) => x!.id))}`;
    l = await Promise.all(pick.map(async (x) => bytes(await readFileAt(rows.find((r) => r.id === x!.id)!.path))));
  }
  const b = l.filter((x): x is Buffer => !!x); if (!b.length) return null;
  const fit = (x: Buffer, w: number, h: number) => sharp(x).resize(w, h, { fit: "cover" }).toBuffer();
  if (one) return sharp(b[0]).resize(480, 480, { fit: "cover" }).jpeg({ quality: 80 }).toBuffer();
  if (b.length < 3) return sharp(b[0]).resize(W, H, { fit: "cover" }).jpeg({ quality: 82 }).toBuffer();
  const lw = 796, rw = W - lw - G, rh = (H - G) / 2, [x, y, z] = await Promise.all([fit(b[0], lw, H), fit(b[1], rw, rh), fit(b[2], rw, rh)]);
  return sharp({ create: { width: W, height: H, channels: 3, background: "#ffffff" } }).composite([{ input: x, left: 0, top: 0 }, { input: y, left: lw + G, top: 0 }, { input: z, left: lw + G, top: rh + G }]).jpeg({ quality: 82 }).toBuffer();
}
