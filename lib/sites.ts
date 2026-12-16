/**
 * 로그인 후 돌아갈 수 있는 사이트 목록 = 공통 메뉴(menu.json)에 등록된 사이트
 * + 환경변수 ALLOWED_HOSTS(쉼표 구분)에 적은 주소. 목록에 없는 주소로는 보내지 않음(피싱 방지).
 */
export const MENU_URL = process.env.MENU_URL || "https://vac-lab-pjt-1.vercel.app/menu.json";

export interface MenuItem {
  category: string;
  title: string;
  href: string;
}

export async function loadMenu(): Promise<{ company?: string; brand?: string; items: MenuItem[] }> {
  try {
    const res = await fetch(MENU_URL, { next: { revalidate: 60 } });
    if (!res.ok) throw new Error();
    return await res.json();
  } catch {
    return { items: [] };
  }
}

export async function allowedHosts() {
  const menu = await loadMenu();
  const hosts = new Set<string>();
  for (const m of menu.items) {
    try {
      if (m.href) hosts.add(new URL(m.href).host);
    } catch {}
  }
  for (const h of (process.env.ALLOWED_HOSTS || "").split(",")) if (h.trim()) hosts.add(h.trim());
  return hosts;
}

/** 돌아갈 주소 검사: 허용된 사이트의 https 주소만 */
export async function safeReturn(raw: string | null | undefined) {
  if (!raw) return null;
  try {
    const url = new URL(raw);
    const local = url.hostname === "localhost";
    if (url.protocol !== "https:" && !local) return null;
    if (!local && !(await allowedHosts()).has(url.host)) return null;
    return url;
  } catch {
    return null;
  }
}

/** 사이트의 입장권 받는 주소: {사이트}/api/auth/callback?token=…&next=원래 경로 */
export function callbackUrl(ret: URL, token: string) {
  const cb = new URL("/api/auth/callback", ret.origin);
  cb.searchParams.set("token", token);
  cb.searchParams.set("next", ret.pathname + ret.search);
  return cb.toString();
}
