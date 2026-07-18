"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Wizard progress: numbered glass pills joined by a fill line. */
export function StepIndicator({
  steps,
  current,
}: {
  steps: string[];
  current: number; // 0-based
}) {
  return (
    <ol className="mb-10 flex items-center justify-center gap-0" aria-label="Registration steps">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className="flex items-center">
            {i > 0 && (
              <div className="relative mx-1 h-px w-8 bg-white/10 sm:mx-2 sm:w-16">
                <motion.div
                  className="bg-gold absolute inset-y-0 left-0"
                  initial={{ width: 0 }}
                  animate={{ width: done || active ? "100%" : 0 }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            )}
            <div className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  "flex size-9 items-center justify-center rounded-full border font-mono text-sm transition-colors",
                  done && "border-gold bg-gold text-ink",
                  active && "border-gold text-gold shadow-gold-glow",
                  !done && !active && "text-muted-foreground border-white/15"
                )}
                aria-current={active ? "step" : undefined}
              >
                {done ? <Check className="size-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  "font-mono text-[0.6rem] tracking-wider uppercase",
                  active ? "text-gold" : "text-muted-foreground"
                )}
              >
                {label}
              </span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
