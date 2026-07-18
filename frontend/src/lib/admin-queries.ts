import { createServerSupabase } from "@/lib/supabase/server";

/** Server-side aggregates for the admin dashboard (RLS: admin session). */
export async function getDashboardStats() {
  const supabase = await createServerSupabase();
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayIso = todayStart.toISOString();

  const [
    participants,
    participantsToday,
    committee,
    committeeToday,
    pendingCommittee,
    payments,
    pendingPayments,
    images,
    recentParticipants,
    recentCommittee,
  ] = await Promise.all([
    supabase.from("participants").select("id", { count: "exact", head: true }),
    supabase
      .from("participants")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayIso),
    supabase.from("committee_members").select("id", { count: "exact", head: true }),
    supabase
      .from("committee_members")
      .select("id", { count: "exact", head: true })
      .gte("created_at", todayIso),
    supabase
      .from("committee_members")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("payments").select("amount, status, created_at"),
    supabase
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("processed_images").select("id", { count: "exact", head: true }),
    supabase
      .from("participants")
      .select("name, school, created_at, registration_id")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("committee_members")
      .select("name, department, created_at, registration_id")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const allPayments = payments.data ?? [];
  const revenue = allPayments
    .filter((p) => p.status === "verified")
    .reduce((sum, p) => sum + Number(p.amount), 0);
  const pendingRevenue = allPayments
    .filter((p) => p.status === "pending")
    .reduce((sum, p) => sum + Number(p.amount), 0);

  const activity = [
    ...(recentParticipants.data ?? []).map((r) => ({
      kind: "participant" as const,
      title: r.name,
      detail: r.school,
      id: r.registration_id,
      at: r.created_at,
    })),
    ...(recentCommittee.data ?? []).map((r) => ({
      kind: "committee" as const,
      title: r.name,
      detail: r.department,
      id: r.registration_id,
      at: r.created_at,
    })),
  ]
    .sort((a, b) => +new Date(b.at) - +new Date(a.at))
    .slice(0, 8);

  return {
    participants: participants.count ?? 0,
    participantsToday: participantsToday.count ?? 0,
    committee: committee.count ?? 0,
    committeeToday: committeeToday.count ?? 0,
    pendingCommittee: pendingCommittee.count ?? 0,
    revenue,
    pendingRevenue,
    pendingPayments: pendingPayments.count ?? 0,
    images: images.count ?? 0,
    activity,
  };
}

/** Registrations-per-day for the last 14 days + per-event counts. */
export async function getDashboardCharts() {
  const supabase = await createServerSupabase();
  const since = new Date();
  since.setDate(since.getDate() - 13);
  since.setHours(0, 0, 0, 0);

  const [participants, committee, regs] = await Promise.all([
    supabase
      .from("participants")
      .select("created_at")
      .gte("created_at", since.toISOString()),
    supabase
      .from("committee_members")
      .select("created_at")
      .gte("created_at", since.toISOString()),
    supabase.from("event_registrations").select("event_id, events(title)"),
  ]);

  const days: { date: string; label: string; count: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(since);
    d.setDate(since.getDate() + i);
    days.push({
      date: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      count: 0,
    });
  }
  for (const row of [...(participants.data ?? []), ...(committee.data ?? [])]) {
    const key = row.created_at.slice(0, 10);
    const day = days.find((d) => d.date === key);
    if (day) day.count += 1;
  }

  const perEvent = new Map<string, number>();
  for (const r of regs.data ?? []) {
    const title = (r.events as unknown as { title: string })?.title ?? "Unknown";
    perEvent.set(title, (perEvent.get(title) ?? 0) + 1);
  }

  return {
    daily: days,
    perEvent: [...perEvent.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count),
  };
}
