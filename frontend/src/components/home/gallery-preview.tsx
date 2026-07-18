"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { stagger, scaleIn } from "@/components/shared/motion";
import type { GalleryImage } from "@/types/database";

export function GalleryPreview({ images }: { images: GalleryImage[] }) {
  if (images.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6">
      <SectionHeading
        eyebrow="From the floor"
        title={
          <>
            Moments from the <span className="text-gradient-gold">market</span>
          </>
        }
      />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="grid grid-cols-2 gap-3 md:grid-cols-4"
      >
        {images.slice(0, 8).map((img, i) => (
          <motion.div
            key={img.id}
            variants={scaleIn}
            whileHover={{ scale: 1.03 }}
            className={`relative overflow-hidden rounded-xl border border-white/5 ${
              i % 3 === 0 ? "row-span-2 aspect-3/4" : "aspect-square"
            }`}
          >
            <Image
              src={img.image_url}
              alt={img.caption || "Fest moment"}
              fill
              sizes="(max-width: 768px) 50vw, 25vw"
              className="object-cover transition-transform duration-500 hover:scale-105"
            />
          </motion.div>
        ))}
      </motion.div>

      <div className="mt-10 text-center">
        <Button
          asChild
          variant="outline"
          className="border-white/15 bg-white/5 hover:bg-white/10"
        >
          <Link href="/gallery">Open the gallery</Link>
        </Button>
      </div>
    </section>
  );
}
