import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const events = await getEvents();

  const staticPages = [
    "",
    "/events",
    "/gallery",
    "/leaderboard",
    "/announcements",
    "/contact",
    "/register/committee",
    "/register/participant",
    "/background-removal",
    "/certificates",
    "/verify",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));

  return [
    ...staticPages,
    ...events.map((e) => ({
      url: `${base}/events/${e.slug}`,
      lastModified: new Date(e.created_at),
    })),
  ];
}
