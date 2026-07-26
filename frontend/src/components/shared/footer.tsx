import Link from "next/link";
import Image from "next/image";
import { Mail, Phone } from "lucide-react";
import {
  InstagramIcon,
  YoutubeIcon,
  FacebookIcon,
} from "@/components/shared/social-icons";
import { getSettings } from "@/lib/settings";

export async function Footer() {
  const { contact, branding } = await getSettings(["contact", "branding"]);
  const year = new Date().getFullYear();

  const accent = branding.wordmark_accent;
  const [before, after] =
    accent && branding.wordmark.includes(accent)
      ? branding.wordmark.split(accent)
      : [branding.wordmark, ""];

  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            {branding.logo_url ? (
              <Image
                src={branding.logo_url}
                alt={branding.wordmark}
                width={160}
                height={44}
                unoptimized
                className="h-10 w-auto object-contain"
              />
            ) : (
              <p className="font-display text-xl font-bold text-white">
                {before}
                {after ? <span className="text-gradient-gold">{accent}</span> : null}
                {after}{" "}
                <span className="text-muted-foreground font-mono text-sm">
                  {branding.year}
                </span>
              </p>
            )}
            <p className="text-muted-foreground mt-3 max-w-sm text-sm">
              {branding.footer_tagline}
            </p>
            <div className="mt-5 flex gap-3">
              {[
                { href: contact.instagram, icon: InstagramIcon, label: "Instagram" },
                { href: contact.youtube, icon: YoutubeIcon, label: "YouTube" },
                { href: contact.facebook, icon: FacebookIcon, label: "Facebook" },
              ]
                .filter((s) => s.href)
                .map(({ href, icon: Icon, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={label}
                    className="text-muted-foreground rounded-md border border-white/10 p-2 transition-colors hover:border-gold/40 hover:text-gold"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
            </div>
          </div>

          <div>
            <p className="eyebrow mb-4">Navigate</p>
            <ul className="text-muted-foreground space-y-2.5 text-sm">
              {[
                { href: "/events", label: "Events" },
                { href: "/register/participant", label: "Register" },
                { href: "/gallery", label: "Gallery" },
                { href: "/leaderboard", label: "Leaderboard" },
                { href: "/certificates", label: "Certificates" },
                { href: "/background-removal", label: "Photo tool" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow mb-4">Reach us</p>
            <ul className="text-muted-foreground space-y-2.5 text-sm">
              <li className="flex items-center gap-2">
                <Mail className="size-3.5 shrink-0" />
                <a
                  href={`mailto:${contact.email}`}
                  className="transition-colors hover:text-white"
                >
                  {contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="size-3.5 shrink-0" />
                <a
                  href={`tel:${contact.phone}`}
                  className="transition-colors hover:text-white"
                >
                  {contact.phone}
                </a>
              </li>
              <li>{contact.address}</li>
            </ul>
          </div>
        </div>

        <div className="text-muted-foreground mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/5 pt-6 font-mono text-xs sm:flex-row">
          <p>
            © {year} EL COMMERCIO · Chavara Public School, Pala
          </p>
          <Link href="/admin/login" className="transition-colors hover:text-white">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
