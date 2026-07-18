"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SectionHeading } from "@/components/shared/section-heading";
import { stagger, fadeUp } from "@/components/shared/motion";
import type { Sponsor } from "@/types/database";

const tierLabel: Record<Sponsor["tier"], string> = {
  title: "Title sponsor",
  gold: "Gold",
  silver: "Silver",
  partner: "Partner",
};

const tierTone: Record<Sponsor["tier"], string> = {
  title: "text-gold border-gold/40",
  gold: "text-gold/80 border-gold/25",
  silver: "text-silver border-silver/30",
  partner: "text-sky border-sky/30",
};

export function Sponsors({ sponsors }: { sponsors: Sponsor[] }) {
  if (sponsors.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="Backed by"
        title={
          <>
            Our <span className="text-gradient-silver">sponsors</span>
          </>
        }
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="flex flex-wrap items-stretch justify-center gap-5"
      >
        {sponsors.map((s, i) => {
          const card = (
            <motion.div
              variants={fadeUp}
              custom={i}
              whileHover={{ y: -4 }}
              className="glass-card flex h-full min-w-44 flex-col items-center justify-center gap-3 rounded-2xl px-8 py-7"
            >
              {s.logo_url ? (
                <Image
                  src={s.logo_url}
                  alt={s.name}
                  width={120}
                  height={48}
                  className="max-h-12 w-auto object-contain opacity-90"
                />
              ) : (
                <span className="font-display text-lg font-semibold text-white">
                  {s.name}
                </span>
              )}
              <span
                className={`rounded-full border px-2.5 py-0.5 font-mono text-[0.6rem] tracking-[0.2em] uppercase ${tierTone[s.tier]}`}
              >
                {tierLabel[s.tier]}
              </span>
            </motion.div>
          );

          return s.website ? (
            <a key={s.id} href={s.website} target="_blank" rel="noreferrer">
              {card}
            </a>
          ) : (
            <div key={s.id}>{card}</div>
          );
        })}
      </motion.div>
    </section>
  );
}
