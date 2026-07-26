import { NextResponse } from "next/server";
import {
  ADMIN_COOKIE,
  adminToken,
  checkAdminCredentials,
} from "@/lib/admin-auth";

/** Username/password admin login. Works in all modes. */
export async function POST(request: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (!checkAdminCredentials(body.username ?? "", body.password ?? "")) {
    return NextResponse.json(
      { error: "Wrong ID or password." },
      { status: 401 }
    );
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_COOKIE, adminToken(), {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}
