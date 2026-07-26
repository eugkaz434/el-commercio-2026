"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import type { BackgroundsSettings, BackgroundKey } from "@/types/database";

/** Maps the current path to a background settings key. */
function keyForPath(pathname: string): BackgroundKey | null {
  if (pathname === "/") return "home";
  if (pathname.startsWith("/events")) return "events";
  if (pathname.startsWith("/register")) return "register";
  if (pathname.startsWith("/gallery")) return "gallery";
  if (pathname.startsWith("/contact")) return "contact";
  if (pathname.startsWith("/leaderboard")) return "leaderboard";
  if (pathname.startsWith("/announcements")) return "announcements";
  return null;
}

/**
 * Renders an admin-set background image (with a dark overlay for legibility)
 * fixed behind the page content. No image set → nothing renders and the
 * default navy gradient shows through.
 */
export function SiteBackground({ backgrounds }: { backgrounds: BackgroundsSettings }) {
  const pathname = usePathname();
  const key = keyForPath(pathname);
  const url = key ? backgrounds[key] : "";
  if (!url) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
      <Image src={url} alt="" fill priority unoptimized className="object-cover" />
      <div className="absolute inset-0 bg-ink/80" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/70 to-ink" />
    </div>
  );
}
