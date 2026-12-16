import { NextResponse } from "next/server";
import { COOKIE } from "@/lib/token";

/** 로그인 사이트의 로그인 상태 해제 */
export async function GET(req: Request) {
  const res = NextResponse.redirect(new URL("/", req.url));
  res.cookies.set(COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
