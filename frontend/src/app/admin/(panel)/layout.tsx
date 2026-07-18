import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { createServerSupabase } from "@/lib/supabase/server";
import { isLocalMode } from "@/lib/mode";
import { hasLocalAdminSession } from "@/lib/local-db/auth";

/**
 * Admin shell: middleware already requires a session; this layout re-checks so
 * a random authenticated user can't browse. Local mode uses the local cookie.
 */
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isLocalMode()) {
    if (!(await hasLocalAdminSession())) redirect("/admin/login");
  } else {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect("/admin/login");

    const { data: adminRow } = await supabase
      .from("admins")
      .select("id")
      .eq("auth_user_id", user.id)
      .maybeSingle();
    if (!adminRow) redirect("/admin/login");
  }

  return (
    <div className="flex min-h-svh flex-col lg:flex-row">
      <AdminSidebar />
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
    </div>
  );
}
