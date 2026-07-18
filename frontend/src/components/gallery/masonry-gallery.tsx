"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { scaleIn, stagger } from "@/components/shared/motion";
import type { GalleryImage } from "@/types/database";

/** CSS-columns masonry with a keyboard-navigable lightbox. */
export function MasonryGallery({ images }: { images: GalleryImage[] }) {
  const [lightbox, setLightbox] = useState<number | null>(null);

  const close = useCallback(() => setLightbox(null), []);
  const step = useCallback(
    (delta: number) => {
      setLightbox((cur) =>
        cur === null ? null : (cur + delta + images.length) % images.length
      );
    },
    [images.length]
  );

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, close, step]);

  if (images.length === 0) {
    return (
      <div className="glass-card mx-auto max-w-md rounded-2xl p-12 text-center">
        <p className="font-semibold text-white">The gallery opens with the fest</p>
        <p className="text-muted-foreground mt-2 text-sm">
          Photos land here as the event unfolds. Check back on fest day.
        </p>
      </div>
    );
  }

  return (
    <>
      <motion.div
        variants={stagger}
        initial="hidden"
        animate="visible"
        className="columns-2 gap-3 md:columns-3 lg:columns-4 [&>*]:mb-3"
      >
        {images.map((img, i) => (
          <motion.button
            key={img.id}
            variants={scaleIn}
            onClick={() => setLightbox(i)}
            whileHover={{ scale: 1.02 }}
            className="group relative block w-full overflow-hidden rounded-xl border border-white/5 break-inside-avoid focus-visible:ring-2 focus-visible:ring-gold"
            aria-label={`Open photo: ${img.caption || `photo ${i + 1}`}`}
          >
            <Image
              src={img.image_url}
              alt={img.caption || `Fest photo ${i + 1}`}
              width={480}
              height={640}
              sizes="(max-width: 768px) 50vw, 25vw"
              className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            {img.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 to-transparent p-3 text-left text-xs text-white opacity-0 transition-opacity group-hover:opacity-100">
                {img.caption}
              </span>
            )}
          </motion.button>
        ))}
      </motion.div>

      <AnimatePresence>
        {lightbox !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-ink/95 p-4 backdrop-blur-xl"
            onClick={close}
            role="dialog"
            aria-modal="true"
            aria-label="Photo viewer"
          >
            <button
              onClick={close}
              className="absolute top-5 right-5 rounded-full border border-white/10 bg-white/5 p-2.5 text-white transition-colors hover:bg-white/15"
              aria-label="Close viewer"
            >
              <X className="size-5" />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                step(-1);
              }}
              className="absolute left-3 rounded-full border border-white/10 bg-white/5 p-2.5 text-white transition-colors hover:bg-white/15 sm:left-6"
              aria-label="Previous photo"
            >
              <ChevronLeft className="size-5" />
            </button>

            <motion.figure
              key={lightbox}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="max-h-[85vh] max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={images[lightbox].image_url}
                alt={images[lightbox].caption || "Fest photo"}
                width={1200}
                height={900}
                sizes="90vw"
                className="max-h-[80vh] w-auto rounded-xl object-contain"
                priority
              />
              {images[lightbox].caption && (
                <figcaption className="text-silver mt-3 text-center text-sm">
                  {images[lightbox].caption}
                </figcaption>
              )}
            </motion.figure>

            <button
              onClick={(e) => {
                e.stopPropagation();
                step(1);
              }}
              className="absolute right-3 rounded-full border border-white/10 bg-white/5 p-2.5 text-white transition-colors hover:bg-white/15 sm:right-6"
              aria-label="Next photo"
            >
              <ChevronRight className="size-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
