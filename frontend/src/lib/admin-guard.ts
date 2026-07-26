import { cookies } from "next/headers";
import { createServerSupabase } from "@/lib/supabase/server";
import { isLocalMode } from "@/lib/mode";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin-auth";

/** Returns true if the current request is an authenticated admin (any mode). */
export async function isAdminRequest(): Promise<boolean> {
  const store = await cookies();
  if (store.get(ADMIN_COOKIE)?.value === adminToken()) return true;
  if (isLocalMode()) return false;
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;
    const { data } = await supabase
      .from("admins")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    return Boolean(data);
  } catch {
    return false;
  }
}
