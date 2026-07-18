"use client";

import { motion, useScroll, useSpring } from "framer-motion";

/** Thin gold progress bar under the navbar tracking page scroll. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="from-gold via-gold to-sky fixed inset-x-0 top-16 z-40 h-px origin-left bg-gradient-to-r"
    />
  );
}
