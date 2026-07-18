import type { Metadata } from "next";
import { EventsExplorer } from "@/components/events/events-explorer";
import { SectionHeading } from "@/components/shared/section-heading";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { getEvents } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Events",
  description:
    "All events at EL COMMERCIO 2026 — auctions, pitches, quizzes and more. Search, filter and register.",
};

export const revalidate = 300;

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-50" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The listings"
          title={
            <>
              Every event on the{" "}
              <span className="text-gradient-gold">exchange</span>
            </>
          }
          sub="Pick your market. Solo interviews to team auctions — each listing shows fee, venue, slots and prize."
        />
        <EventsExplorer events={events} />
      </div>
    </div>
  );
}
