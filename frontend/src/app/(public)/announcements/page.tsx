import type { Metadata } from "next";
import { Megaphone, Pin } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/motion";
import { getAnnouncements } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Announcements",
  description: "Official notices from the EL COMMERCIO 2026 organising team.",
};

export const revalidate = 60;

export default async function AnnouncementsPage() {
  const announcements = await getAnnouncements();

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Notice board"
          title={
            <>
              From the <span className="text-gradient-gold">floor desk</span>
            </>
          }
          sub="Schedule changes, deadlines and results land here first."
        />

        {announcements.length === 0 ? (
          <div className="glass-card rounded-2xl p-12 text-center">
            <Megaphone className="text-muted-foreground mx-auto size-8" />
            <p className="mt-4 font-semibold text-white">All quiet for now</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Announcements appear here as the fest approaches.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {announcements.map((a, i) => (
              <Reveal key={a.id} delay={i * 0.05}>
                <article
                  className={
                    a.is_pinned
                      ? "gradient-border rounded-2xl p-6"
                      : "glass-card rounded-2xl p-6"
                  }
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg font-bold text-white">
                      {a.title}
                    </h2>
                    {a.is_pinned && (
                      <span className="text-gold flex shrink-0 items-center gap-1 font-mono text-[0.65rem] tracking-widest uppercase">
                        <Pin className="size-3" /> Pinned
                      </span>
                    )}
                  </div>
                  {a.body && (
                    <p className="text-muted-foreground mt-2 text-sm leading-relaxed whitespace-pre-line">
                      {a.body}
                    </p>
                  )}
                  <p className="text-muted-foreground/60 mt-4 font-mono text-xs">
                    {new Date(a.created_at).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
