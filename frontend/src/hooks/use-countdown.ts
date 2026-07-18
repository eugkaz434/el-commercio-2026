"use client";

import { useEffect, useState } from "react";

export type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isOver: boolean;
};

function diff(target: Date): Countdown {
  const ms = target.getTime() - Date.now();
  if (ms <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isOver: true };
  }
  return {
    days: Math.floor(ms / 86_400_000),
    hours: Math.floor(ms / 3_600_000) % 24,
    minutes: Math.floor(ms / 60_000) % 60,
    seconds: Math.floor(ms / 1000) % 60,
    isOver: false,
  };
}

/** Ticks once a second toward `targetIso`. Returns null before hydration. */
export function useCountdown(targetIso: string): Countdown | null {
  const [value, setValue] = useState<Countdown | null>(null);

  useEffect(() => {
    const target = new Date(targetIso);
    setValue(diff(target));
    const id = setInterval(() => setValue(diff(target)), 1000);
    return () => clearInterval(id);
  }, [targetIso]);

  return value;
}
