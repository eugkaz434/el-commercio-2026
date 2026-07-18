import type { Metadata } from "next";
import { Medal, Trophy } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/motion";
import { getResults } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Live results and standings from EL COMMERCIO 2026 — winners by event and overall points.",
};

export const revalidate = 60;

const positionTone = ["text-gold", "text-silver", "text-amber-600"];

export default async function LeaderboardPage() {
  const results = await getResults();

  // Aggregate points per winner_detail (school / class) for the standings.
  const standings = new Map<string, number>();
  for (const r of results) {
    if (!r.winner_detail) continue;
    standings.set(r.winner_detail, (standings.get(r.winner_detail) ?? 0) + r.points);
  }
  const ranked = [...standings.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);

  // Group results by event.
  const byEvent = new Map<string, typeof results>();
  for (const r of results) {
    const key = r.events?.title ?? "Event";
    byEvent.set(key, [...(byEvent.get(key) ?? []), r]);
  }

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Market close"
          title={
            <>
              The <span className="text-gradient-gold">leaderboard</span>
            </>
          }
          sub="Standings update as judges file results. Points decide the overall championship."
        />

        {results.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Trophy className="text-muted-foreground mx-auto size-8" />
            <p className="mt-4 font-semibold text-white">No results yet</p>
            <p className="text-muted-foreground mt-1 text-sm">
              The bell hasn&apos;t rung. Results appear here live during the fest.
            </p>
          </div>
        ) : (
          <div className="grid gap-8 lg:grid-cols-5">
            {ranked.length > 0 && (
              <Reveal className="lg:col-span-2">
                <div className="gradient-border rounded-2xl p-6">
                  <p className="eyebrow mb-5">
                    <span aria-hidden>▲ </span>Overall standings
                  </p>
                  <ol className="space-y-3">
                    {ranked.map(([name, points], i) => (
                      <li
                        key={name}
                        className="flex items-center justify-between gap-3 border-b border-white/5 pb-3 last:border-0 last:pb-0"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className={`font-mono text-sm font-bold ${positionTone[i] ?? "text-muted-foreground"}`}
                          >
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span className="text-sm text-white">{name}</span>
                        </div>
                        <span className="text-gold font-mono text-sm font-semibold tabular">
                          {points} pts
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            )}

            <div className="space-y-5 lg:col-span-3">
              {[...byEvent.entries()].map(([eventTitle, rows], i) => (
                <Reveal key={eventTitle} delay={i * 0.05}>
                  <div className="glass-card rounded-2xl p-6">
                    <h2 className="font-display text-lg font-bold text-white">
                      {eventTitle}
                    </h2>
                    <ul className="mt-4 space-y-2.5">
                      {rows
                        .sort((a, b) => a.position - b.position)
                        .map((r) => (
                          <li key={r.id} className="flex items-center gap-3 text-sm">
                            <Medal
                              className={`size-4 shrink-0 ${positionTone[r.position - 1] ?? ""}`}
                              aria-hidden
                            />
                            <span className="text-white">{r.winner_name}</span>
                            {r.winner_detail && (
                              <span className="text-muted-foreground">
                                · {r.winner_detail}
                              </span>
                            )}
                            <span className="text-muted-foreground ml-auto font-mono text-xs tabular">
                              {r.points > 0 ? `${r.points} pts` : ""}
                            </span>
                          </li>
                        ))}
                    </ul>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
