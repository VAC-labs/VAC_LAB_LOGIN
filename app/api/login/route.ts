import { NextResponse } from "next/server";
import { COOKIE, sign } from "@/lib/token";
import { callbackUrl, safeReturn } from "@/lib/sites";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { pin, remember, ret } = (await req.json().catch(() => ({}))) as { pin?: string; remember?: boolean; ret?: string };
  const password = process.env.SITE_PASSWORD;
  if (!password) return NextResponse.json({ error: "SITE_PASSWORD 환경변수가 설정되지 않았습니다." }, { status: 500 });
  if (pin !== password) {
    await new Promise((r) => setTimeout(r, 800)); // 무작위 대입을 느리게
    return NextResponse.json({ error: "비밀번호가 올바르지 않습니다." }, { status: 401 });
  }
  try {
    const { token, payload } = await sign(!!remember);
    const back = await safeReturn(ret);
    const res = NextResponse.json({ redirect: back ? callbackUrl(back, token) : "/" });
    res.cookies.set(COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      ...(payload.rem ? { maxAge: payload.exp - payload.iat } : {}),
    });
    return res;
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
