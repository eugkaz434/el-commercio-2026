"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EventRow } from "@/types/database";

/**
 * Event picker for the registration flows. `single` renders round radio-style
 * markers (participants pick exactly one); otherwise it's multi-select.
 */
export function EventsSelect({
  events,
  selected,
  onToggle,
  showFees = false,
  single = false,
}: {
  events: EventRow[];
  selected: string[];
  onToggle: (id: string) => void;
  showFees?: boolean;
  single?: boolean;
}) {
  if (events.length === 0) {
    return (
      <p className="text-muted-foreground rounded-xl border border-dashed border-white/15 p-8 text-center text-sm">
        Events will appear here once they are published. You can still submit —
        the team will follow up with event allocation.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {events.map((event) => {
        const active = selected.includes(event.id);
        return (
          <motion.button
            key={event.id}
            type="button"
            whileTap={{ scale: 0.98 }}
            onClick={() => onToggle(event.id)}
            aria-pressed={active}
            className={cn(
              "relative rounded-xl border p-4 text-left transition-all",
              active
                ? "border-gold/60 bg-gold/10 shadow-gold-glow"
                : "glass-card hover:border-white/25"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-medium text-white">{event.title}</p>
                <p className="text-muted-foreground mt-0.5 font-mono text-[0.65rem] tracking-wider uppercase">
                  {event.category}
                  {event.event_time ? ` · ${event.event_time}` : ""}
                </p>
              </div>
              <div
                className={cn(
                  "mt-0.5 flex size-5 shrink-0 items-center justify-center border transition-colors",
                  single ? "rounded-full" : "rounded-md",
                  active ? "border-gold bg-gold text-ink" : "border-white/20"
                )}
                aria-hidden
              >
                {active &&
                  (single ? (
                    <span className="size-2 rounded-full bg-ink" />
                  ) : (
                    <Check className="size-3.5" />
                  ))}
              </div>
            </div>
            {showFees && (
              <p className="text-gold mt-2 font-mono text-sm font-semibold">
                {event.registration_fee > 0
                  ? `₹${event.registration_fee}`
                  : "Free"}
              </p>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
