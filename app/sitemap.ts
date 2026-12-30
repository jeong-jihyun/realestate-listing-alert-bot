import type { MetadataRoute } from "next"; import { connection } from "next/server";
import { db, hasDb } from "@/lib/db"; import { SITE } from "@/lib/site"; import { stories } from "@/lib/stories";
// 견본 집은 실제 매물로 오해할 수 있어 넣지 않습니다.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); const base = ["", "/homes", "/area", "/area/prices", "/public-housing", "/stories", "/tools", "/tools/rent", "/tools/fee", "/tools/room", "/tools/checklist", "/tools/words", "/add", "/contact", "/privacy"].map((p) => ({ url: SITE + p }));
  const live = hasDb ? await db().then((sql) => sql`select id, live_at from listings where status = 'live' and not sample order by live_at desc limit 5000`).catch(() => []) : [];
  return [...base, ...stories.map((s) => ({ url: `${SITE}/stories/${s.slug}` })), ...live.map((l) => ({ url: `${SITE}/homes/u/${l.id}`, lastModified: l.live_at as Date }))];
}
