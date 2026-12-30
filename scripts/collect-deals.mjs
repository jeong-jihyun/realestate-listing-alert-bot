// 전국 시군구의 전월세 실거래 정리본을 앱에서 받아 public/deals 와 lib/trend.json 에 저장합니다.
// 사용: node --experimental-strip-types scripts/collect-deals.mjs [앱 주소]   인증키는 필요 없습니다(앱 서버가 가지고 있음).
import { readFile, writeFile } from "node:fs/promises";
import { growth, rising } from "../lib/deals.ts";
import { codes } from "../lib/regions.ts";
const base = process.argv[2] ?? "https://realestate-listing-alert-bot.vercel.app", dir = new URL("../public/deals/", import.meta.url), out = new URL("../lib/trend.json", import.meta.url);
const got = new Map(), bad = []; let i = 0, stop = null, limits = 0;
async function one(code) {
  for (let n = 0; n < 4; n++) {
    try {
      const r = await fetch(`${base}/api/deals?code=${code}`, { signal: AbortSignal.timeout(130000) }), j = await r.json();
      if (r.ok && Array.isArray(j.dongs)) { limits = 0; return j; }
      if (["key", "nokey"].includes(j.error) || (j.error === "limit" && ++limits > 8)) { stop = j.error; return null; } // 쉬어도 계속 막히면 하루 한도로 보고 멈춥니다
      if (j.error === "limit") await new Promise((r) => setTimeout(r, 20000));
    } catch { /* 다시 시도 */ }
    await new Promise((r) => setTimeout(r, 4000 * (n + 1)));
  }
  return null;
}
await Promise.all(Array.from({ length: 2 }, async () => { while (i < codes.length && !stop) { const c = codes[i++], j = await one(c.code); if (j) got.set(c.code, j); else bad.push(`${c.sido} ${c.name}`); if (i % 25 === 0) console.log(`${got.size}/${codes.length}`); } }));
if (stop) { console.error(`멈춤: ${stop}`); process.exit(1); }
if (got.size < codes.length * 0.95) { console.error(`${got.size}곳만 받아 저장하지 않습니다. 실패: ${bad.join(", ")}`); process.exit(1); }
let total = 0; const empty = [], first = got.values().next().value, list = [];
for (const c of codes) {
  let j = got.get(c.code);
  if (j) { total += j.dongs.reduce((s, d) => s + d.c, 0); if (!j.dongs.length) empty.push(`${c.sido} ${c.name}`); await writeFile(new URL(`${c.code}.json`, dir), JSON.stringify(j)); }
  else { try { j = JSON.parse(await readFile(new URL(`${c.code}.json`, dir), "utf8")); } catch { continue; } if (j.now.join() !== first.now.join()) continue; }
  for (const d of j.dongs) if (rising(d)) list.push([c.code, d.n, d.c, d.p]);
}
list.sort((a, b) => growth(b[2], b[3]) - growth(a[2], a[3]) || b[2] - a[2]);
await writeFile(out, JSON.stringify({ at: first.at, now: first.now, prev: first.prev, list }) + "\n");
console.log(`저장 ${got.size}곳, 최근 석 달 계약 ${total.toLocaleString("ko-KR")}건, 늘어난 동네 ${list.length}곳`);
if (bad.length) console.log(`이번에 못 받은 곳: ${bad.join(", ")}`); if (empty.length) console.log(`거래가 0건인 곳(코드 확인 필요): ${empty.join(", ")}`);
