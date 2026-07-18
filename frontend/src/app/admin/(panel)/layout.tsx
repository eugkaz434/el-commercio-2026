import { redirect } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { createServerSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * Admin shell: middleware already requires a session; this layout adds the
 * admins-table membership check so a random authenticated user can't browse.
 * Before Supabase is configured it renders in preview mode instead — the UI
 * with no data — and locks itself the moment real credentials exist.
 */
export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const preview = !isSupabaseConfigured();

  if (!preview) {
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
      <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {preview && (
          <p className="mb-6 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/10 px-4 py-3 text-sm text-gold">
            <TriangleAlert className="size-4 shrink-0" aria-hidden />
            Preview mode — Supabase isn&apos;t connected, so the panel shows
            empty data and login is bypassed. Follow the README setup; this
            banner disappears once real credentials are in .env.local.
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
