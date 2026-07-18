"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/shared/section-heading";
import { stagger, fadeUp } from "@/components/shared/motion";
import type { AboutSettings } from "@/types/database";

export function About({ about }: { about: AboutSettings }) {
  return (
    <section id="about" className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="About the fest"
        title={about.heading}
        sub={about.body}
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="grid gap-5 sm:grid-cols-3"
      >
        {about.highlights.map((h, i) => (
          <motion.div
            key={h.title}
            variants={fadeUp}
            custom={i}
            whileHover={{ y: -4 }}
            className="glass-card rounded-2xl p-6 transition-shadow hover:shadow-premium"
          >
            <p className="font-display text-2xl font-bold text-white">
              {h.title}
            </p>
            <p className="text-muted-foreground mt-2 text-sm">{h.detail}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
