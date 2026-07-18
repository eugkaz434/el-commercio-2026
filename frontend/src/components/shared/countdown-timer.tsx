"use client";

import { useCountdown } from "@/hooks/use-countdown";
import { cn } from "@/lib/utils";

/**
 * Market-clock countdown: mono tabular digits in glass cells with gold
 * separators. Renders a skeleton until hydrated to avoid SSR clock drift.
 */
export function CountdownTimer({
  target,
  label,
  className,
}: {
  target: string;
  label?: string;
  className?: string;
}) {
  const t = useCountdown(target);

  const cells = [
    { value: t?.days, unit: "days" },
    { value: t?.hours, unit: "hrs" },
    { value: t?.minutes, unit: "min" },
    { value: t?.seconds, unit: "sec" },
  ];

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      {label && (
        <p className="eyebrow" aria-hidden>
          {label}
        </p>
      )}
      <div
        className="flex items-center gap-2 sm:gap-3"
        role="timer"
        aria-label={
          t
            ? `${t.days} days ${t.hours} hours ${t.minutes} minutes remaining`
            : "Loading countdown"
        }
      >
        {cells.map((cell, i) => (
          <div key={cell.unit} className="flex items-center gap-2 sm:gap-3">
            {i > 0 && (
              <span className="text-gold/60 font-mono text-xl sm:text-2xl" aria-hidden>
                :
              </span>
            )}
            <div className="gradient-border shadow-premium flex h-16 w-16 flex-col items-center justify-center rounded-xl sm:h-20 sm:w-20">
              <span className="tabular font-mono text-2xl font-semibold text-white sm:text-3xl">
                {t ? String(cell.value).padStart(2, "0") : "--"}
              </span>
              <span className="text-muted-foreground font-mono text-[0.6rem] tracking-[0.2em] uppercase">
                {cell.unit}
              </span>
            </div>
          </div>
        ))}
      </div>
      {t?.isOver && (
        <p className="text-gold font-mono text-sm tracking-widest uppercase">
          The market is open
        </p>
      )}
    </div>
  );
}
