import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  // Only admin routes need session handling — public pages stay static/fast.
  matcher: ["/admin/:path*"],
};
