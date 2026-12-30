import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { Bar } from "@/components/chrome";
import { Sync } from "@/components/sync";
import { SITE } from "@/lib/site";
const DESC = "거실과 침실, 평면도 사진으로 구조부터 보는 전월세. 공공임대 공고와 전국 동네 시세, 집 이야기까지 무료로 봅니다.";
export const metadata: Metadata = { title: { default: "구조부터 보는 집", template: "%s | 구조부터 보는 집" }, description: DESC, metadataBase: new URL(SITE), openGraph: { title: "구조부터 보는 집", description: DESC, siteName: "구조부터 보는 집", locale: "ko_KR", type: "website", images: ["/photo/mangwon-a.jpg"] } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko"><body><Bar /><Sync /><main className="wrap">{children}</main>
      <footer><ul>{[["/stories", "집 이야기"], ["/tools", "도구 상자"], ["/tools/words", "부동산 말 사전"], ["/public-housing", "공공임대 알아보기"], ["/area", "역과 동네"], ["/contact", "운영자에게 문의"], ["/privacy", "개인정보 처리 안내"]].map(([h, t]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>
        <p className="m sm">&lsquo;견본&rsquo;으로 표시한 집, 가격, 수치는 실제가 아니며 집 사진은 3D로 그린 그림입니다. 계약 전에는 등기부등본으로 권리관계와 집주인을 꼭 확인하세요.</p></footer>
    </body></html>
  );
}
