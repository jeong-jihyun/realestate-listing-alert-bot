import type { Metadata } from "next";
export const SITE = "https://realestate-listing-alert-bot.vercel.app";
/** 검색에 나오는 화면: 제목, 설명, 대표 주소, 공유 사진 */
export const page = (title: string, description: string, path: string, img = "/photo/mangwon-a.jpg"): Metadata => ({ title, description, alternates: { canonical: path }, openGraph: { title: `${title} | 구조부터 보는 집`, description, url: path, siteName: "구조부터 보는 집", locale: "ko_KR", type: "website", images: [img] } });
/** 로그인 뒤 쓰는 화면처럼 검색에 나오면 안 되는 곳 */
export const hidden = (title: string): Metadata => ({ title, robots: { index: false, follow: false } });
