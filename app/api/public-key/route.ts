import { NextResponse } from "next/server";
import { publicJwk } from "@/lib/token";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json(publicJwk(), { headers: { "Cache-Control": "public, max-age=3600" } });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
