import { codes, regionOf } from "./regions.ts";
// 카카오 우편번호 서비스가 돌려주는 값 가운데 쓰는 것만
export type Picked = { bcode: string; sigunguCode: string; sido: string; sigungu: string; bname: string; bname1: string; bname2: string; roadAddress: string; jibunAddress: string; autoJibunAddress: string; buildingName: string; apartment: string };
/** 고른 주소를 매물 칸에 맞춥니다. 지번이 여러 개인 건물이면 첫 지번이 들어가 사용자가 확인해야 합니다. */
export function fromPicked(p: Picked): { code: string; dong: string; jibun: string; road: string; bcode: string } {
  const sido = p.sido.slice(0, 2), code = regionOf(p.sigunguCode)?.code ?? regionOf(p.bcode.slice(0, 5))?.code ?? codes.find((x) => x.sido.startsWith(sido) && (x.name === p.sigungu || (!p.sigungu && x.name === x.sido)))?.code ?? "";
  const dong = [p.bname1, p.bname2 || p.bname].filter(Boolean).join(" "), full = p.jibunAddress || p.autoJibunAddress, last = p.bname2 || p.bname, at = last ? full.lastIndexOf(`${last} `) : -1;
  const jibun = at < 0 ? "" : /^(산\s?)?\d+(-\d+)?/.exec(full.slice(at + last.length).trim())?.[0].replace(/\s/g, "") ?? "";
  return { code, dong, jibun, road: p.roadAddress, bcode: /^\d{10}$/.test(p.bcode) ? p.bcode : "" };
}
export type Building = { dong: string; floors: string; built: string; lift: boolean; kind: number | null };
/** 지번을 건축물대장 조회 값으로 */
export function lot(jibun: string): { platGbCd: string; bun: string; ji: string } | null { const m = /^(산)?\s?(\d{1,4})(?:-(\d{1,4}))?$/.exec(jibun.trim()); return m ? { platGbCd: m[1] ? "1" : "0", bun: m[2].padStart(4, "0"), ji: (m[3] ?? "").padStart(4, "0") } : null; }
/** 건축물대장 표제부에서 사람이 사는 건물만 추립니다 */
export function readBuildings(text: string): Building[] {
  const items = JSON.parse(text)?.response?.body?.items?.item, l: Record<string, unknown>[] = Array.isArray(items) ? items : items ? [items] : [], s = (v: unknown) => String(v ?? "").trim();
  const out = l.filter((x) => s(x.mainAtchGbCdNm) !== "부속건축물" && Number(x.grndFlrCnt) > 0).map((x) => {
    const use = `${s(x.mainPurpsCdNm)} ${s(x.etcPurps)}`, day = s(x.useAprDay), kind = /아파트/.test(use) ? 0 : /오피스텔/.test(use) ? 3 : /다세대|연립/.test(use) ? 1 : /단독주택|다가구|다중주택/.test(use) ? 2 : null;
    return { dong: s(x.dongNm), floors: s(x.grndFlrCnt), built: /^(19|20)\d{6}$/.test(day) ? day.slice(0, 4) : "", lift: Number(x.rideUseElvtCnt) + Number(x.emgenUseElvtCnt || 0) > 0, kind };
  });
  return out.sort((a, b) => a.dong.localeCompare(b.dong, "ko", { numeric: true }));
}
