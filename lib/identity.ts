import "server-only";
// 휴대폰 본인인증(포트원 V2). 계약 뒤 세 값을 Vercel에 넣으면 켜집니다. 그전에는 집주인 매물이 '본인인증 대기'에서 멈춥니다.
const cfg = () => ({ store: process.env.PORTONE_STORE_ID?.trim(), channel: process.env.PORTONE_CHANNEL_KEY?.trim(), secret: process.env.PORTONE_API_SECRET?.trim() });
export const identityOn = () => { const c = cfg(); return !!(c.store && c.channel && c.secret); };
export const identityPublic = () => ({ storeId: cfg().store!, channelKey: cfg().channel! });
export async function verifiedName(id: string): Promise<string | null> {
  const r = await fetch(`https://api.portone.io/identity-verifications/${encodeURIComponent(id)}?storeId=${encodeURIComponent(cfg().store!)}`, { headers: { authorization: `PortOne ${cfg().secret}` }, cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (!r.ok) return null; const j = await r.json(), n = j?.verifiedCustomer?.name;
  return j?.status === "VERIFIED" && typeof n === "string" && n ? n.slice(0, 40) : null;
}
