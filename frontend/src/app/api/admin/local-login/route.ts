import { NextResponse } from "next/server";
import { isLocalMode } from "@/lib/mode";
import {
  LOCAL_ADMIN_COOKIE,
  checkLocalCredentials,
  localAdminToken,
} from "@/lib/local-db/auth";

/** Local-mode admin login. Disabled entirely once Supabase is configured. */
export async function POST(request: Request) {
  if (!isLocalMode()) {
    return NextResponse.json({ error: "Not in local mode" }, { status: 400 });
  }
  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  if (!checkLocalCredentials(body.email ?? "", body.password ?? "")) {
    return NextResponse.json(
      { error: "Wrong email or password." },
      { status: 401 }
    );
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(LOCAL_ADMIN_COOKIE, localAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
