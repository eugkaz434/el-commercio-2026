import { createServerSupabase } from "@/lib/supabase/server";
import { isLocalMode } from "@/lib/mode";
import { localGetEvents, localGetEventBySlug } from "@/lib/local-db";
import type {
  Announcement,
  EventRow,
  GalleryImage,
  ResultRow,
  Sponsor,
} from "@/types/database";

/** Public content queries. Every helper degrades to [] when Supabase is unset. */

export async function getEvents(): Promise<EventRow[]> {
  if (isLocalMode()) return localGetEvents();
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("is_active", true)
      .order("sort_order");
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getEventBySlug(slug: string): Promise<EventRow | null> {
  if (isLocalMode()) return localGetEventBySlug(slug);
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    return data;
  } catch {
    return null;
  }
}

export async function getFeaturedEvents(): Promise<EventRow[]> {
  if (isLocalMode()) {
    const events = await localGetEvents();
    return events.filter((e) => e.is_featured).slice(0, 4);
  }
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("events")
      .select("*")
      .eq("is_active", true)
      .eq("is_featured", true)
      .order("sort_order")
      .limit(4);
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getSponsors(): Promise<Sponsor[]> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("sponsors")
      .select("*")
      .order("sort_order");
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getGalleryImages(): Promise<GalleryImage[]> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("gallery_images")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order");
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getAnnouncements(): Promise<Announcement[]> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("announcements")
      .select("*")
      .eq("is_visible", true)
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    return data ?? [];
  } catch {
    return [];
  }
}

export async function getResults(): Promise<ResultRow[]> {
  try {
    const supabase = await createServerSupabase();
    const { data } = await supabase
      .from("results")
      .select("*, events(title, category)")
      .order("created_at", { ascending: false });
    return (data as ResultRow[]) ?? [];
  } catch {
    return [];
  }
}
