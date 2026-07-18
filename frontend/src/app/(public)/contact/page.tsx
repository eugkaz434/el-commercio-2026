import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/motion";
import {
  FacebookIcon,
  InstagramIcon,
  YoutubeIcon,
} from "@/components/shared/social-icons";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Reach the EL COMMERCIO 2026 team — directions, phone, email and socials.",
};

export const revalidate = 300;

export default async function ContactPage() {
  const { contact } = await getSettings(["contact"]);

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Front desk"
          title={
            <>
              Talk to the <span className="text-gradient-gold">team</span>
            </>
          }
          sub="Questions about events, fees, travel or sponsorship — we answer fast during fest season."
        />

        <div className="grid gap-8 lg:grid-cols-2">
          <Reveal className="space-y-5">
            <div className="glass-card space-y-4 rounded-3xl p-6 sm:p-8">
              {[
                {
                  icon: MapPin,
                  label: "Find us",
                  value: contact.address,
                  href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.map_query)}`,
                },
                {
                  icon: Phone,
                  label: "Call",
                  value: contact.phone,
                  href: `tel:${contact.phone}`,
                },
                {
                  icon: Mail,
                  label: "Write",
                  value: contact.email,
                  href: `mailto:${contact.email}`,
                },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target={item.label === "Find us" ? "_blank" : undefined}
                  rel="noreferrer"
                  className="group flex items-start gap-4 rounded-xl p-2 transition-colors hover:bg-white/5"
                >
                  <div className="rounded-lg border border-white/10 bg-white/5 p-2.5">
                    <item.icon className="size-5 text-sky" aria-hidden />
                  </div>
                  <div>
                    <p className="text-muted-foreground font-mono text-[0.65rem] tracking-widest uppercase">
                      {item.label}
                    </p>
                    <p className="mt-0.5 text-sm text-white transition-colors group-hover:text-gold">
                      {item.value}
                    </p>
                  </div>
                </a>
              ))}

              <div className="flex gap-3 border-t border-white/5 pt-5">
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
                      className="text-muted-foreground rounded-md border border-white/10 p-2.5 transition-colors hover:border-gold/40 hover:text-gold"
                    >
                      <Icon className="size-4" />
                    </a>
                  ))}
              </div>
            </div>

            <div className="gradient-border overflow-hidden rounded-3xl">
              <iframe
                title="Map to Chavara Public School, Pala"
                src={`https://www.google.com/maps?q=${encodeURIComponent(contact.map_query)}&output=embed`}
                className="h-72 w-full grayscale-[0.4] contrast-[1.05]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
