import type { MetadataRoute } from "next"; import { SITE } from "@/lib/site";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: ["/", "/api/photos/", "/api/cover/"], disallow: "/api/" }, sitemap: `${SITE}/sitemap.xml` }; }
