// 공공데이터포털 공통 호출. 인증키는 서버에서만 읽고 화면이나 기록에 남기지 않습니다.
export type Why = "nokey" | "key" | "limit" | "down";
export class SourceError extends Error { why: Why; constructor(why: Why) { super(why); this.why = why; } }
export async function datago(path: string, params: Record<string, string>): Promise<string> {
  let key = process.env.DATA_GO_KR_KEY?.trim(); if (!key) throw new SourceError("nokey");
  if (/%[0-9a-f]{2}/i.test(key)) key = decodeURIComponent(key); // Encoding 키를 넣어도 되게
  let res: Response, text: string;
  try {
    res = await fetch(`https://apis.data.go.kr/1613000/${path}?${new URLSearchParams({ serviceKey: key, ...params })}`, { cache: "no-store", signal: AbortSignal.timeout(12000) });
    text = await res.text();
  } catch { throw new SourceError("down"); } // 원래 오류에는 주소(인증키 포함)가 들어 있을 수 있어 넘기지 않습니다
  const code = /"resultCode"\s*:\s*"(\d+)"|<(?:resultCode|returnReasonCode)>(\d+)</.exec(text), c = code?.[1] ?? code?.[2] ?? "";
  if (/LIMITED_NUMBER/.test(text) || c === "22" || res.status === 429) throw new SourceError("limit");
  if (/SERVICE_KEY|ACCESS_DENIED|PERMISSION_DENIED/.test(text) || ["20", "30", "31"].includes(c) || res.status === 401 || res.status === 403) throw new SourceError("key");
  if (!res.ok) throw new SourceError("down");
  return text;
}
