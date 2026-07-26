import type { Metadata } from "next";
import { createServerSupabase } from "@/lib/supabase/server";
import { getDashboardCharts } from "@/lib/admin-queries";
import {
  DailyRegistrationsChart,
  PerEventChart,
} from "@/components/admin/dashboard-charts";
import {
  CategoryBarChart,
  DepartmentPieChart,
  RevenueAreaChart,
} from "@/components/admin/analytics-charts";

export const metadata: Metadata = { title: "Analytics" };
export const dynamic = "force-dynamic";

export default async function AnalyticsPage() {
  const charts = await getDashboardCharts();
  let committee: { data: { operations_bureau: string[] | null; departments: string[] | null }[] | null } = { data: [] };
  let payments: {
    data: { amount: number; status: string; verified_at: string | null; created_at: string }[] | null;
  } = { data: [] };
  let regs: { data: { events: unknown }[] | null } = { data: [] };
  try {
    const supabase = await createServerSupabase();
    [committee, payments, regs] = await Promise.all([
      supabase.from("committee_members").select("operations_bureau, departments"),
      supabase
        .from("payments")
        .select("amount, status, verified_at, created_at")
        .eq("status", "verified"),
      supabase.from("event_registrations").select("events(category)"),
    ]);
  } catch {
    // Supabase unreachable (preview mode) — charts render their empty states.
  }

  // Volunteer participation across bureau roles + departments
  const dutyMap = new Map<string, number>();
  for (const row of committee.data ?? []) {
    const roles = [...(row.operations_bureau ?? []), ...(row.departments ?? [])];
    if (roles.length === 0) dutyMap.set("Unassigned", (dutyMap.get("Unassigned") ?? 0) + 1);
    for (const role of roles) dutyMap.set(role, (dutyMap.get(role) ?? 0) + 1);
  }
  const departments = [...dutyMap.entries()].map(([name, value]) => ({ name, value }));

  // Revenue by day (verified payments over the last 14 days)
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);
  const revenueDays: { date: string; label: string; revenue: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    revenueDays.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      revenue: 0,
    });
  }
  for (const p of payments.data ?? []) {
    const key = (p.verified_at ?? p.created_at).slice(0, 10);
    const day = revenueDays.find((d) => d.date === key);
    if (day) day.revenue += Number(p.amount);
  }

  // Registrations per category
  const catMap = new Map<string, number>();
  for (const r of regs.data ?? []) {
    const cat = (r.events as unknown as { category: string })?.category ?? "Other";
    catMap.set(cat, (catMap.get(cat) ?? 0) + 1);
  }
  const categories = [...catMap.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Analytics</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Registrations, revenue and participation — live from the database.
        </p>
      </header>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="glass-card rounded-2xl p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Daily registrations
          </h2>
          <DailyRegistrationsChart data={charts.daily} />
        </section>
        <section className="glass-card rounded-2xl p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Verified revenue — last 14 days
          </h2>
          <RevenueAreaChart data={revenueDays} />
        </section>
        <section className="glass-card rounded-2xl p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Registrations per event
          </h2>
          {charts.perEvent.length > 0 ? (
            <PerEventChart data={charts.perEvent} />
          ) : (
            <p className="text-muted-foreground py-16 text-center text-sm">
              No registrations yet.
            </p>
          )}
        </section>
        <div className="space-y-4">
          <section className="glass-card rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">
              Volunteers by duty
            </h2>
            {departments.length > 0 ? (
              <DepartmentPieChart data={departments} />
            ) : (
              <p className="text-muted-foreground py-16 text-center text-sm">
                No committee members yet.
              </p>
            )}
          </section>
          <section className="glass-card rounded-2xl p-5">
            <h2 className="mb-4 text-sm font-semibold text-white">
              Registrations by category
            </h2>
            {categories.length > 0 ? (
              <CategoryBarChart data={categories} />
            ) : (
              <p className="text-muted-foreground py-16 text-center text-sm">
                No data yet.
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
