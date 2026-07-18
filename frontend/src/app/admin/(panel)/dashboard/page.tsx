import type { Metadata } from "next";
import Link from "next/link";
import {
  CreditCard,
  Images,
  IndianRupee,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { getDashboardCharts, getDashboardStats } from "@/lib/admin-queries";
import {
  DailyRegistrationsChart,
  PerEventChart,
} from "@/components/admin/dashboard-charts";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Admin Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [stats, charts] = await Promise.all([
    getDashboardStats(),
    getDashboardCharts(),
  ]);

  const cards = [
    {
      label: "Outside participants",
      value: stats.participants,
      sub: `+${stats.participantsToday} today`,
      icon: Users,
      href: "/admin/registrations",
    },
    {
      label: "Committee members",
      value: stats.committee,
      sub: `${stats.pendingCommittee} awaiting approval`,
      icon: UserCheck,
      href: "/admin/committee",
    },
    {
      label: "Verified revenue",
      value: `₹${stats.revenue.toLocaleString("en-IN")}`,
      sub: `₹${stats.pendingRevenue.toLocaleString("en-IN")} pending`,
      icon: IndianRupee,
      href: "/admin/payments",
    },
    {
      label: "Pending payments",
      value: stats.pendingPayments,
      sub: "need manual verification",
      icon: CreditCard,
      href: "/admin/payments",
    },
    {
      label: "Processed images",
      value: stats.images,
      sub: "background removals stored",
      icon: Images,
      href: "/admin/images",
    },
    {
      label: "Registered today",
      value: stats.participantsToday + stats.committeeToday,
      sub: "across both flows",
      icon: TrendingUp,
      href: "/admin/analytics",
    },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          The trading floor at a glance.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="glass-card hover:border-gold/30 group rounded-2xl p-5 transition-colors"
          >
            <div className="flex items-center justify-between">
              <p className="text-muted-foreground font-mono text-[0.65rem] tracking-widest uppercase">
                {card.label}
              </p>
              <card.icon className="text-sky size-4" aria-hidden />
            </div>
            <p className="mt-3 font-mono text-3xl font-semibold text-white tabular">
              {card.value}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">{card.sub}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <section className="glass-card rounded-2xl p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Registrations — last 14 days
          </h2>
          <DailyRegistrationsChart data={charts.daily} />
        </section>
        <section className="glass-card rounded-2xl p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">
            Registrations per event
          </h2>
          {charts.perEvent.length > 0 ? (
            <PerEventChart data={charts.perEvent.slice(0, 10)} />
          ) : (
            <p className="text-muted-foreground py-16 text-center text-sm">
              No event registrations yet.
            </p>
          )}
        </section>
      </div>

      <section className="glass-card rounded-2xl p-5">
        <h2 className="mb-4 text-sm font-semibold text-white">Recent activity</h2>
        {stats.activity.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-sm">
            Registrations will appear here as they come in.
          </p>
        ) : (
          <ul className="divide-y divide-white/5">
            {stats.activity.map((a) => (
              <li key={a.id} className="flex items-center gap-3 py-3">
                <Badge
                  variant="outline"
                  className={
                    a.kind === "participant"
                      ? "border-sky/40 text-sky font-mono text-[0.6rem] uppercase"
                      : "border-gold/40 text-gold font-mono text-[0.6rem] uppercase"
                  }
                >
                  {a.kind}
                </Badge>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{a.title}</p>
                  <p className="text-muted-foreground truncate text-xs">{a.detail}</p>
                </div>
                <span className="text-muted-foreground font-mono text-xs">{a.id}</span>
                <span className="text-muted-foreground/60 hidden font-mono text-xs sm:block">
                  {new Date(a.at).toLocaleString("en-IN", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
