import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, verify } from "@/lib/token";
import { callbackUrl, loadMenu, safeReturn } from "@/lib/sites";
import LoginForm from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ return?: string }> }) {
  const { return: rawReturn } = await searchParams;
  const ret = await safeReturn(rawReturn);
  const token = (await cookies()).get(COOKIE)?.value;
  let payload = null;
  try {
    payload = await verify(token);
  } catch {
    payload = null;
  }

  // 이미 로그인한 상태면 비밀번호를 다시 묻지 않고 바로 돌려보냄
  if (payload && token && ret) redirect(callbackUrl(ret, token));

  if (payload) {
    const menu = await loadMenu();
    const sites = menu.items.filter((m) => m.href);
    return (
      <div className="login">
        <div className="login-box">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="login-logo" src="/vm-logo-white.png" alt="밸류맵감정평가법인" />
          <h1 className="login-title">VAC lab.</h1>
          <p className="login-sub">Valuemap Appraisal Assistance System</p>
          <ul className="portal">
            {sites.map((m) => (
              <li key={m.href}>
                <a href={m.href}>
                  <span className="portal-tag">{m.category}</span>
                  <span className="portal-title">{m.title}</span>
                  <span className="portal-arrow">→</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="portal-logout" href="/logout">로그아웃</a>
        </div>
      </div>
    );
  }

  return <LoginForm ret={ret?.toString() ?? ""} />;
}
