"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/shared/brand-logo";
import { cn } from "@/lib/utils";
import type { BrandingSettings } from "@/types/database";

const links = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/gallery", label: "Gallery" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/announcements", label: "Announcements" },
  { href: "/contact", label: "Contact" },
];

/** Wordmark that highlights the accent word within the brand name. */
function Wordmark({ branding }: { branding: BrandingSettings }) {
  const { wordmark, wordmark_accent } = branding;
  if (wordmark_accent && wordmark.includes(wordmark_accent)) {
    const [before, after] = wordmark.split(wordmark_accent);
    return (
      <span className="font-display text-lg font-bold tracking-tight text-white">
        {before}
        <span className="text-gradient-gold">{wordmark_accent}</span>
        {after}
      </span>
    );
  }
  return (
    <span className="font-display text-lg font-bold tracking-tight text-white">
      {wordmark}
    </span>
  );
}

export function Navbar({ branding }: { branding: BrandingSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled || open
          ? "border-b border-white/5 bg-ink/80 backdrop-blur-xl"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="group flex items-center gap-2">
          {branding.logo_url ? (
            <Image
              src={branding.logo_url}
              alt={branding.wordmark}
              width={140}
              height={40}
              unoptimized
              className="h-9 w-auto object-contain"
              priority
            />
          ) : (
            <>
              <Wordmark branding={branding} />
              <span className="text-muted-foreground font-mono text-xs">
                ’{branding.year.slice(-2)}
              </span>
            </>
          )}
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm transition-colors",
                  active
                    ? "text-white"
                    : "text-muted-foreground hover:text-white"
                )}
              >
                {link.label}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="bg-gold absolute inset-x-3 -bottom-px h-px"
                  />
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden md:block">
          <Button
            asChild
            className="bg-gold text-ink hover:bg-gold/90 font-semibold"
          >
            <Link href="/register">Register</Link>
          </Button>
        </div>

        <button
          className="text-white md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-white/5 md:hidden"
          >
            <div className="space-y-1 px-4 pt-2 pb-4">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-muted-foreground block rounded-md px-3 py-2.5 text-base hover:bg-white/5 hover:text-white"
                >
                  {link.label}
                </Link>
              ))}
              <Button
                asChild
                className="bg-gold text-ink hover:bg-gold/90 mt-2 w-full font-semibold"
              >
                <Link href="/register">Register</Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
