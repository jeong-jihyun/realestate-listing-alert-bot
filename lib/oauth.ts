import "server-only";
export type Provider = "google" | "kakao" | "naver";
const P = {
  kakao: { name: "카카오", env: "KAKAO", auth: "https://kauth.kakao.com/oauth/authorize", token: "https://kauth.kakao.com/oauth/token", me: "https://kapi.kakao.com/v2/user/me", scope: "" },
  naver: { name: "네이버", env: "NAVER", auth: "https://nid.naver.com/oauth2.0/authorize", token: "https://nid.naver.com/oauth2.0/token", me: "https://openapi.naver.com/v1/nid/me", scope: "" },
  google: { name: "구글", env: "GOOGLE", auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", me: "https://openidconnect.googleapis.com/v1/userinfo", scope: "openid email profile" },
} as const;
const key = (p: Provider) => ({ id: process.env[`${P[p].env}_CLIENT_ID`]?.trim(), secret: process.env[`${P[p].env}_CLIENT_SECRET`]?.trim() });
export const providerName = (p: string) => (isProvider(p) ? P[p].name : p);
export const isProvider = (p: string): p is Provider => Object.hasOwn(P, p);
export const providers = () => (Object.keys(P) as Provider[]).filter((p) => key(p).id && key(p).secret).map((p) => ({ id: p, name: P[p].name as string }));
export const appUrl = () => process.env.APP_URL ?? "https://realestate-listing-alert-bot.vercel.app";
const back = (p: Provider) => `${appUrl()}/api/auth/${p}/callback`;
export const authUrl = (p: Provider, state: string, scope: string = P[p].scope) => `${P[p].auth}?${new URLSearchParams({ response_type: "code", client_id: key(p).id!, redirect_uri: back(p), state, ...(scope ? { scope } : {}) })}`;
const opts = () => ({ signal: AbortSignal.timeout(10000), cache: "no-store" as const });
async function exchange(p: Provider, code: string, state: string) {
  const k = key(p), t = await fetch(P[p].token, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: k.id!, client_secret: k.secret!, redirect_uri: back(p), code, state }), ...opts() }).then((r) => r.json());
  if (typeof t.access_token !== "string") throw new Error("token"); return t;
}
export const kakaoOn = () => !!(key("kakao").id && key("kakao").secret);
/** 카카오톡 '나에게 보내기' 허락. 받는 사람이 보내기에 동의하지 않았으면 null */
export async function kakaoGrant(code: string, state: string) { const t = await exchange("kakao", code, state); return String(t.scope ?? "").split(" ").includes("talk_message") && t.refresh_token ? { access: String(t.access_token), until: Date.now() + Number(t.expires_in ?? 0) * 1000, refresh: String(t.refresh_token) } : null; }
/** 새 토큰을 받습니다. 연결이 끊겼으면 'gone', 잠깐 고장이면 null */
export async function kakaoRefresh(refresh: string): Promise<{ access: string; until: number; refresh?: string } | "gone" | null> {
  const k = key("kakao"), r = await fetch(P.kakao.token, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", client_id: k.id!, client_secret: k.secret!, refresh_token: refresh }), ...opts() }), t = await r.json().catch(() => ({}));
  return typeof t.access_token === "string" ? { access: t.access_token, until: Date.now() + Number(t.expires_in ?? 0) * 1000, refresh: t.refresh_token } : t.error === "invalid_grant" ? "gone" : null;
}
export async function profile(p: Provider, code: string, state: string): Promise<{ sub: string; name: string; email: string | null }> {
  const opt = opts(), t = await exchange(p, code, state);
  const m = await fetch(P[p].me, { headers: { authorization: `Bearer ${t.access_token}` }, ...opt }).then((r) => r.json());
  const x = p === "google" ? { sub: m.sub, name: m.name, email: m.email_verified === true ? m.email : null } : p === "kakao" ? { sub: m.id, name: m.kakao_account?.profile?.nickname ?? m.properties?.nickname, email: null } : { sub: m.response?.id, name: m.response?.nickname, email: null };
  if (!x.sub) throw new Error("profile");
  return { sub: String(x.sub), name: String(x.name || "이름 없음").slice(0, 40), email: x.email ? String(x.email).toLowerCase() : null };
}
