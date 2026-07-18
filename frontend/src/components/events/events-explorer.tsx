"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { EventCard } from "@/components/events/event-card";
import { useDebounce } from "@/hooks/use-debounce";
import { EVENT_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { EventRow } from "@/types/database";

/** Client-side search + category filter over the server-fetched event list. */
export function EventsExplorer({ events }: { events: EventRow[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");
  const debounced = useDebounce(query, 250);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return events.filter((e) => {
      const matchesCategory = category === "All" || e.category === category;
      const matchesQuery =
        q === "" ||
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [events, debounced, category]);

  const categories = ["All", ...EVENT_CATEGORIES];

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4">
        <div className="relative mx-auto w-full max-w-md">
          <Search
            className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, venues…"
            className="glass-card h-11 border-white/10 pl-9"
            aria-label="Search events"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                "rounded-full border px-4 py-1.5 font-mono text-xs tracking-wider uppercase transition-all",
                category === c
                  ? "border-gold/60 bg-gold/10 text-gold"
                  : "text-muted-foreground border-white/10 hover:border-white/25 hover:text-white"
              )}
              aria-pressed={category === c}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <p className="text-muted-foreground mb-6 text-center font-mono text-xs tracking-widest uppercase">
        {filtered.length} {filtered.length === 1 ? "listing" : "listings"}
      </p>

      <AnimatePresence mode="popLayout">
        {filtered.length > 0 ? (
          <motion.div
            layout
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
          >
            {filtered.map((event, i) => (
              <EventCard key={event.id} event={event} index={i % 6} />
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass-card mx-auto max-w-md rounded-2xl p-10 text-center"
          >
            <SearchX className="text-muted-foreground mx-auto size-8" />
            <p className="mt-4 font-semibold text-white">No listings match</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Try a different search term or clear the category filter.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
