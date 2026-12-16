/**
 * VAC lab 공통 입장권 (ES256 서명)
 * - 로그인 사이트만 개인키(AUTH_PRIVATE_KEY)로 서명
 * - 각 사이트는 /api/public-key 의 공개키로 확인 → 사이트마다 비밀값을 둘 필요 없음
 * 형식: base64url(JSON payload) + "." + base64url(서명)
 */
export interface TokenPayload {
  iat: number; // 발급 시각 (초)
  exp: number; // 만료 시각 (초)
  rem: 0 | 1; // 로그인 상태 유지 여부
}

export const COOKIE = "vac_sso";
const DAY = 60 * 60 * 24;
/** 로그인 상태 유지: 30일, 아니면 12시간 (쿠키는 브라우저를 닫으면 사라짐) */
export const lifetime = (remember: boolean) => (remember ? 30 * DAY : DAY / 2);

const enc = new TextEncoder();
const b64url = (buf: ArrayBuffer | Uint8Array) => {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const ALG = { name: "ECDSA", namedCurve: "P-256" } as const;
const SIG = { name: "ECDSA", hash: "SHA-256" } as const;

function privateJwk(): JsonWebKey {
  const raw = process.env.AUTH_PRIVATE_KEY;
  if (!raw) throw new Error("AUTH_PRIVATE_KEY 환경변수가 없습니다.");
  return JSON.parse(raw);
}

export function publicJwk(): JsonWebKey {
  const { kty, crv, x, y } = privateJwk();
  return { kty, crv, x, y };
}

export async function sign(remember: boolean): Promise<{ token: string; payload: TokenPayload }> {
  const now = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = { iat: now, exp: now + lifetime(remember), rem: remember ? 1 : 0 };
  const body = b64url(enc.encode(JSON.stringify(payload)));
  const key = await crypto.subtle.importKey("jwk", privateJwk(), ALG, false, ["sign"]);
  const sig = await crypto.subtle.sign(SIG, key, enc.encode(body));
  return { token: `${body}.${b64url(sig)}`, payload };
}

export async function verify(token: string | undefined, jwk: JsonWebKey = publicJwk()): Promise<TokenPayload | null> {
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  try {
    const key = await crypto.subtle.importKey("jwk", jwk, ALG, false, ["verify"]);
    const ok = await crypto.subtle.verify(SIG, key, fromB64url(sig), enc.encode(body));
    if (!ok) return null;
    const payload = JSON.parse(new TextDecoder().decode(fromB64url(body))) as TokenPayload;
    return payload.exp > Date.now() / 1000 ? payload : null;
  } catch {
    return null;
  }
}
