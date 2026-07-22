import Link from "next/link";
import { Megaphone } from "lucide-react";
import { Hero } from "@/components/home/hero";
import { About } from "@/components/home/about";
import { Stats } from "@/components/home/stats";
import { FeaturedEvents } from "@/components/home/featured-events";
import { Sponsors } from "@/components/home/sponsors";
import { GalleryPreview } from "@/components/home/gallery-preview";
import { Faq } from "@/components/home/faq";
import { ContactCta } from "@/components/home/contact-cta";
import { Ticker } from "@/components/shared/ticker";
import { getSettings } from "@/lib/settings";
import {
  getAnnouncements,
  getEvents,
  getFeaturedEvents,
  getGalleryImages,
  getSponsors,
} from "@/lib/queries";

export const revalidate = 300;

export default async function HomePage() {
  const [settings, events, featured, sponsors, gallery, announcements] =
    await Promise.all([
      getSettings(["hero", "countdown", "about", "stats", "faq", "contact"]),
      getEvents(),
      getFeaturedEvents(),
      getSponsors(),
      getGalleryImages(),
      getAnnouncements(),
    ]);

  const pinned = announcements.find((a) => a.is_pinned);

  const tickerItems =
    events.length > 0
      ? events.map((e) => ({
          label: e.title,
          meta: e.registration_fee > 0 ? `₹${e.registration_fee}` : "FREE",
        }))
      : [{ label: "EL COMMERCIO 2026", meta: "JAN 22–23" }];

  return (
    <>
      {pinned && (
        <Link
          href="/announcements"
          className="fixed inset-x-0 top-16 z-40 block border-b border-gold/20 bg-gold/10 py-2 text-center text-xs text-gold backdrop-blur transition-colors hover:bg-gold/15"
        >
          <Megaphone className="mr-2 inline size-3.5" aria-hidden />
          {pinned.title}
        </Link>
      )}

      <Hero hero={settings.hero} countdown={settings.countdown} />
      <Ticker items={tickerItems} />
      <About about={settings.about} />
      <Stats stats={settings.stats} />
      <FeaturedEvents events={featured.length > 0 ? featured : events.slice(0, 6)} />
      <Sponsors sponsors={sponsors} />
      <GalleryPreview images={gallery} />
      <Faq faq={settings.faq} />
      <ContactCta contact={settings.contact} />
    </>
  );
}
