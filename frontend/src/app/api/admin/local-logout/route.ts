import { NextResponse } from "next/server";
import { LOCAL_ADMIN_COOKIE } from "@/lib/local-db/auth";

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(LOCAL_ADMIN_COOKIE, "", { path: "/", maxAge: 0 });
  return res;
}
