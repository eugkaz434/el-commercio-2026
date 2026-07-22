import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes with conflict resolution. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Format date-only event strings deterministically in UTC so SSR markup and
 * client hydration use the same output even if the browser timezone differs.
 */
export function formatEventDate(
  dateString: string | null,
  options?: Intl.DateTimeFormatOptions
) {
  if (!dateString) return "TBA";

  const [year, month, day] = dateString.split("-").map(Number);
  if (![year, month, day].every(Number.isFinite)) return "TBA";

  const utcDate = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    ...options,
  }).format(utcDate);
}
