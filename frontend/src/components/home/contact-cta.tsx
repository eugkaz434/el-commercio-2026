import Link from "next/link";
import { ArrowRight, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/shared/motion";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import type { ContactSettings } from "@/types/database";

export function ContactCta({ contact }: { contact: ContactSettings }) {
  const heading = "Ready to enter the market?";
  const subtext = "Slots for stage events close fast. Register now, or talk to the team if you have questions.";
  return (
    <section className="relative overflow-hidden px-4 py-24 sm:px-6">
      <AnimatedBlobs className="opacity-60" />
      <Reveal className="relative z-10 mx-auto max-w-3xl">
        <div className="gradient-border shadow-premium rounded-3xl p-10 text-center md:p-14">
          <p className="eyebrow mb-4">
            <span aria-hidden>▲ </span>Closing bell
          </p>
          <h2 className="font-display text-3xl font-bold text-balance md:text-5xl">
            {heading.split(" ").slice(0, -1).join(" ")} {" "}
            <span className="text-gradient-gold">{heading.split(" ").slice(-1)[0]}</span>
          </h2>
          <p className="text-muted-foreground mx-auto mt-4 max-w-md">{subtext}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="bg-gold text-ink hover:bg-gold/90 shadow-gold-glow group font-semibold"
            >
              <Link href="/register">
                Register now
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-white/15 bg-white/5 hover:bg-white/10"
            >
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
          <div className="text-muted-foreground mt-8 flex flex-col items-center justify-center gap-4 text-sm sm:flex-row">
            <a
              href={`mailto:${contact.email}`}
              className="flex items-center gap-2 transition-colors hover:text-white"
            >
              <Mail className="size-4 text-sky" /> {contact.email}
            </a>
            <a
              href={`tel:${contact.phone}`}
              className="flex items-center gap-2 transition-colors hover:text-white"
            >
              <Phone className="size-4 text-sky" /> {contact.phone}
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
