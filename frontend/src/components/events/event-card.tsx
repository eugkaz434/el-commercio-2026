"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { CalendarDays, Clock, MapPin, Trophy, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fadeUp } from "@/components/shared/motion";
import type { EventRow } from "@/types/database";

const categoryTone: Record<string, string> = {
  Management: "border-gold/40 text-gold",
  Finance: "border-sky/40 text-sky",
  Marketing: "border-pink-400/40 text-pink-300",
  Entrepreneurship: "border-emerald-400/40 text-emerald-300",
  Creative: "border-violet-400/40 text-violet-300",
  General: "border-silver/40 text-silver",
  Fun: "border-orange-400/40 text-orange-300",
};

export function EventCard({ event, index = 0 }: { event: EventRow; index?: number }) {
  const fee =
    event.registration_fee > 0 ? `₹${event.registration_fee}` : "Free";

  return (
    <motion.article
      variants={fadeUp}
      custom={index}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="gradient-border group relative flex h-full flex-col rounded-2xl p-6 transition-shadow hover:shadow-premium"
    >
      <div className="flex items-start justify-between gap-3">
        <Badge
          variant="outline"
          className={`font-mono text-[0.65rem] tracking-widest uppercase ${
            categoryTone[event.category] ?? "border-silver/40 text-silver"
          }`}
        >
          {event.category}
        </Badge>
        <span className="font-mono text-sm font-semibold text-gold">{fee}</span>
      </div>

      <h3 className="mt-4 font-display text-xl font-bold text-white transition-colors group-hover:text-gold">
        <Link href={`/events/${event.slug}`} className="focus:outline-none">
          <span className="absolute inset-0" aria-hidden />
          {event.title}
        </Link>
      </h3>

      <p className="text-muted-foreground mt-2 line-clamp-2 text-sm">
        {event.description}
      </p>

      <dl className="text-muted-foreground mt-5 grid grid-cols-2 gap-2.5 text-xs">
        <div className="flex items-center gap-1.5">
          <CalendarDays className="size-3.5 text-sky" aria-hidden />
          <dd>
            {event.event_date
              ? new Date(event.event_date).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })
              : "TBA"}
          </dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Clock className="size-3.5 text-sky" aria-hidden />
          <dd>{event.event_time || "TBA"}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <MapPin className="size-3.5 text-sky" aria-hidden />
          <dd className="truncate">{event.venue}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Trophy className="size-3.5 text-gold" aria-hidden />
          <dd className="truncate">{event.prize || "—"}</dd>
        </div>
      </dl>

      <div className="mt-6 flex items-center justify-between border-t border-white/5 pt-4">
        <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
          <Users className="size-3.5" aria-hidden />
          {event.max_participants > 0
            ? `${event.max_participants} slots`
            : "Open entry"}
        </span>
        <Button
          asChild
          size="sm"
          variant="ghost"
          className="relative z-10 text-sky hover:bg-sky/10 hover:text-sky"
        >
          <Link href={`/register/participant?event=${event.slug}`}>
            Register →
          </Link>
        </Button>
      </div>
    </motion.article>
  );
}
