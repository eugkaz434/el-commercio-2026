"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { CountdownTimer } from "@/components/shared/countdown-timer";
import type { CountdownSettings, HeroSettings } from "@/types/database";

/**
 * Hero: parallax layers over animated blobs + grid. The headline sets the
 * metallic register — silver EL / gold COMMERCIO / outlined year.
 */
export function Hero({
  hero,
  countdown,
}: {
  hero: HeroSettings;
  countdown: CountdownSettings;
}) {
  const { scrollY } = useScroll();
  const yHeadline = useTransform(scrollY, [0, 600], [0, -80]);
  const yBadge = useTransform(scrollY, [0, 600], [0, -30]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0.2]);

  return (
    <section className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 pt-24 pb-16">
      <AnimatedBlobs />
      <div className="bg-grid absolute inset-0" aria-hidden />

      <motion.div
        style={{ y: yBadge, opacity }}
        className="relative z-10"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <p className="gradient-border rounded-full px-4 py-1.5 font-mono text-xs tracking-[0.25em] text-silver uppercase">
          {hero.eyebrow}
        </p>
      </motion.div>

      <motion.div
        style={{ y: yHeadline, opacity }}
        className="relative z-10 mt-8 text-center"
      >
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-6xl leading-none font-bold tracking-tight sm:text-7xl md:text-8xl lg:text-9xl"
        >
          <span className="text-gradient-silver">{hero.title_top}</span>{" "}
          <span className="text-gradient-gold">{hero.title_accent}</span>
          <span
            aria-hidden
            className="mt-2 block font-mono text-2xl font-medium tracking-[0.5em] text-sky/70 sm:text-3xl"
          >
            {hero.year}
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.35 }}
          className="text-muted-foreground mx-auto mt-6 max-w-xl text-base text-balance sm:text-lg"
        >
          {hero.tagline}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.5 }}
          className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Button
            asChild
            size="lg"
            className="bg-gold text-ink hover:bg-gold/90 shadow-gold-glow group w-full font-semibold sm:w-auto"
          >
            <Link href="/register/participant">
              {hero.cta_primary}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full border-white/15 bg-white/5 backdrop-blur hover:bg-white/10 sm:w-auto"
          >
            <Link href="/events">{hero.cta_secondary}</Link>
          </Button>
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.7 }}
        className="relative z-10 mt-14"
      >
        <CountdownTimer target={countdown.target} label={countdown.label} />
      </motion.div>

      <div
        aria-hidden
        className="absolute bottom-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold/40 to-transparent"
      />
    </section>
  );
}
