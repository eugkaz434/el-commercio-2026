"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Tap-to-toggle chips for choosing several options from a fixed list. */
export function MultiChipSelect({
  options,
  selected,
  onToggle,
}: {
  options: readonly string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <motion.button
            key={opt}
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onToggle(opt)}
            aria-pressed={active}
            className={cn(
              "flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm transition-all",
              active
                ? "border-gold/60 bg-gold/10 text-gold shadow-gold-glow"
                : "glass-card text-silver hover:border-white/25"
            )}
          >
            {active && <Check className="size-3.5" aria-hidden />}
            {opt}
          </motion.button>
        );
      })}
    </div>
  );
}
