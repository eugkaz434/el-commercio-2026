import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, School, Users } from "lucide-react";
import { SectionHeading } from "@/components/shared/section-heading";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { Reveal } from "@/components/shared/motion";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Register for EL COMMERCIO 2026 — as a committee volunteer (Chavara students) or as a participant from any school.",
};

const options = [
  {
    href: "/register/committee",
    icon: Users,
    eyebrow: "Chavara students",
    title: "Committee volunteer",
    description:
      "Help run the fest. Pick your events and preferred duty, and upload your photo — we cut the background automatically for your ID card.",
    fields: ["Name", "Event", "Duty (optional)", "Gender", "Email", "Photo"],
    cta: "Join the committee",
    accent: true,
  },
  {
    href: "/register/participant",
    icon: School,
    eyebrow: "All schools",
    title: "Participant",
    description:
      "Compete in the events. Register, pay by UPI, and get your QR entry pass instantly — no photo needed.",
    fields: ["Name", "School", "Event", "Gender", "Email"],
    cta: "Register to compete",
    accent: false,
  },
];

export default function RegisterChooserPage() {
  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Two ways in"
          title={
            <>
              Choose your <span className="text-gradient-gold">side</span> of
              the floor
            </>
          }
          sub="Run the market as a committee volunteer, or trade in it as a participant."
        />

        <div className="grid gap-6 md:grid-cols-2">
          {options.map((opt, i) => (
            <Reveal key={opt.href} delay={i * 0.1}>
              <Link
                href={opt.href}
                className={`group flex h-full flex-col rounded-3xl p-8 transition-all hover:-translate-y-1 ${
                  opt.accent
                    ? "gradient-border hover:shadow-gold-glow"
                    : "glass-card hover:shadow-premium"
                }`}
              >
                <div className="mb-5 w-fit rounded-2xl border border-white/10 bg-white/5 p-3">
                  <opt.icon
                    className={`size-6 ${opt.accent ? "text-gold" : "text-sky"}`}
                    aria-hidden
                  />
                </div>
                <p className="eyebrow mb-2">{opt.eyebrow}</p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {opt.title}
                </h2>
                <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                  {opt.description}
                </p>
                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {opt.fields.map((f) => (
                    <li
                      key={f}
                      className="text-silver rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-wider uppercase"
                    >
                      {f}
                    </li>
                  ))}
                </ul>
                <span
                  className={`mt-auto inline-flex items-center gap-2 pt-7 text-sm font-semibold ${
                    opt.accent ? "text-gold" : "text-sky"
                  }`}
                >
                  {opt.cta}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </div>
  );
}
