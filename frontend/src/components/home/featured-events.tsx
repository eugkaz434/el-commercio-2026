"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { EventCard } from "@/components/events/event-card";
import { stagger } from "@/components/shared/motion";
import type { EventRow } from "@/types/database";

export function FeaturedEvents({ events }: { events: EventRow[] }) {
  if (events.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Blue-chip listings"
        title={
          <>
            Featured <span className="text-gradient-gold">events</span>
          </>
        }
        sub="The headline acts of the trading floor. Limited slots, serious prizes."
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
      >
        {events.map((event, i) => (
          <EventCard key={event.id} event={event} index={i} />
        ))}
      </motion.div>

      <div className="mt-10 text-center">
        <Button
          asChild
          variant="outline"
          className="border-white/15 bg-white/5 hover:bg-white/10"
        >
          <Link href="/events">View all events</Link>
        </Button>
      </div>
    </section>
  );
}
