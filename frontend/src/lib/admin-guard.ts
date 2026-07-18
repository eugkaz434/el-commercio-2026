import { createServerSupabase } from "@/lib/supabase/server";
import { isLocalMode } from "@/lib/mode";
import { hasLocalAdminSession } from "@/lib/local-db/auth";

/** Returns true if the current request is an authenticated admin (either mode). */
export async function isAdminRequest(): Promise<boolean> {
  if (isLocalMode()) return hasLocalAdminSession();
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
