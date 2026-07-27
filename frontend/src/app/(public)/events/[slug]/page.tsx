import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock,
  IndianRupee,
  MapPin,
  Phone,
  Trophy,
  UserRound,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { Reveal } from "@/components/shared/motion";
import { formatEventDate } from "@/lib/utils";
import { getEventBySlug, getEvents } from "@/lib/queries";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 300;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Event not found" };
  return {
    title: event.title,
    description: event.description,
  };
}

export async function generateStaticParams() {
  const events = await getEvents();
  return events.map((e) => ({ slug: e.slug }));
}

export default async function EventDetailPage({ params }: Props) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event || !event.is_active) notFound();

  const facts = [
    {
      icon: CalendarDays,
      label: "Date",
      value: event.event_date
        ? formatEventDate(event.event_date, {
            weekday: "short",
            day: "numeric",
            month: "long",
          })
        : "To be announced",
    },
    { icon: Clock, label: "Time", value: event.event_time || "To be announced" },
    { icon: MapPin, label: "Venue", value: event.venue },
    {
      icon: IndianRupee,
      label: "Registration fee",
      value: event.registration_fee > 0 ? `₹${event.registration_fee}` : "Free",
    },
    {
      icon: Users,
      label: "Slots",
      value:
        event.max_participants > 0
          ? `${event.max_participants} participants`
          : "Open entry",
    },
  ];

  const prizes = [
    { place: "1st Prize", value: event.prize_first || event.prize },
    { place: "2nd Prize", value: event.prize_second },
    { place: "3rd Prize", value: event.prize_third },
  ].filter((p) => p.value);

  const coordinators = [
    { name: event.coordinator_name, phone: event.coordinator_phone },
    { name: event.coordinator2_name, phone: event.coordinator2_phone },
  ].filter((c) => c.name || c.phone);

  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <Link
          href="/events"
          className="text-muted-foreground mb-8 inline-flex items-center gap-2 text-sm transition-colors hover:text-white"
        >
          <ArrowLeft className="size-4" /> All events
        </Link>

        <Reveal>
          <Badge
            variant="outline"
            className="border-gold/40 font-mono text-[0.65rem] tracking-widest text-gold uppercase"
          >
            {event.category}
          </Badge>
          <h1 className="mt-4 font-display text-4xl font-bold text-balance md:text-6xl">
            {event.title}
          </h1>
          <p className="text-muted-foreground mt-4 max-w-2xl text-lg">
            {event.description}
          </p>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {facts.map((f) => (
              <div key={f.label} className="glass-card rounded-xl p-4">
                <p className="text-muted-foreground flex items-center gap-2 font-mono text-[0.65rem] tracking-widest uppercase">
                  <f.icon className="size-3.5 text-sky" aria-hidden />
                  {f.label}
                </p>
                <p className="mt-1.5 font-medium text-white">{f.value}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {event.rules.length > 0 && (
          <Reveal delay={0.15} className="mt-10">
            <div className="gradient-border rounded-2xl p-7">
              <p className="eyebrow mb-4">
                <span aria-hidden>▲ </span>Rules of the floor
              </p>
              <ol className="space-y-3">
                {event.rules.map((rule, i) => (
                  <li key={i} className="flex gap-3 text-sm">
                    <span className="text-gold font-mono">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="text-silver">{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        )}

        {prizes.length > 0 && (
          <Reveal delay={0.18} className="mt-10">
            <div className="gradient-border rounded-2xl p-7">
              <p className="eyebrow mb-4">
                <span aria-hidden>▲ </span>Prizes
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {prizes.map((p) => (
                  <div key={p.place} className="glass-card rounded-xl p-4 text-center">
                    <Trophy className="mx-auto size-5 text-gold" aria-hidden />
                    <p className="text-muted-foreground mt-2 font-mono text-[0.6rem] tracking-widest uppercase">
                      {p.place}
                    </p>
                    <p className="mt-1 font-semibold text-white">{p.value}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {coordinators.length > 0 && (
          <Reveal delay={0.2} className="mt-10">
            <div className="grid gap-4 sm:grid-cols-2">
              {coordinators.map((c, i) => (
                <div
                  key={i}
                  className="glass-card flex items-center justify-between gap-4 rounded-2xl p-6"
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-full border border-white/10 bg-white/5 p-2.5">
                      <UserRound className="size-5 text-sky" aria-hidden />
                    </div>
                    <div>
                      <p className="text-muted-foreground font-mono text-[0.65rem] tracking-widest uppercase">
                        Coordinator {coordinators.length > 1 ? i + 1 : ""}
                      </p>
                      <p className="font-medium text-white">
                        {c.name || "To be announced"}
                      </p>
                    </div>
                  </div>
                  {c.phone && (
                    <a
                      href={`tel:${c.phone}`}
                      className="text-sky flex shrink-0 items-center gap-2 text-sm hover:underline"
                    >
                      <Phone className="size-4" /> {c.phone}
                    </a>
                  )}
                </div>
              ))}
            </div>
          </Reveal>
        )}

        <Reveal delay={0.25} className="mt-12 text-center">
          <Button
            asChild
            size="lg"
            className="bg-gold text-ink hover:bg-gold/90 shadow-gold-glow group font-semibold"
          >
            <Link href={`/register/participant?event=${event.slug}`}>
              Register for {event.title}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </Reveal>
      </div>
    </div>
  );
}
