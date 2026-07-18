"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import type { StatsSettings } from "@/types/database";

function CountUp({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      // easeOutExpo
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      setDisplay(Math.round(eased * value));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular">
      {prefix}
      {display.toLocaleString("en-IN")}
      {suffix}
    </span>
  );
}

/** Market-index stat board: gold delta, mono numerals, hairline dividers. */
export function Stats({ stats }: { stats: StatsSettings }) {
  return (
    <section className="border-y border-white/5 bg-surface/50">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-white/5 md:grid-cols-4">
        {stats.items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="flex flex-col items-center gap-1 px-4 py-10"
          >
            <p className="font-mono text-3xl font-semibold text-white md:text-4xl">
              <span className="text-gold mr-1 text-xl align-middle" aria-hidden>
                ▲
              </span>
              <CountUp
                value={item.value}
                prefix={item.prefix}
                suffix={item.suffix}
              />
            </p>
            <p className="text-muted-foreground font-mono text-xs tracking-[0.2em] uppercase">
              {item.label}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
