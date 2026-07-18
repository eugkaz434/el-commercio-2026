import type { Metadata } from "next";
import { ParticipantForm } from "@/components/register/participant-form";
import { SectionHeading } from "@/components/shared/section-heading";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { getEvents } from "@/lib/queries";
import { getSettings } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Participant Registration",
  description:
    "Register for EL COMMERCIO 2026 events — open to schools everywhere. Pick events, pay by UPI, get your entry QR.",
};

export const dynamic = "force-dynamic";

export default async function ParticipantRegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ event?: string }>;
}) {
  const [{ event }, events, { payment }] = await Promise.all([
    searchParams,
    getEvents(),
    getSettings(["payment"]),
  ]);

  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Open to all schools"
          title={
            <>
              Claim your seat on the{" "}
              <span className="text-gradient-gold">floor</span>
            </>
          }
          sub="Three steps: your details, your events, your payment. Your QR pass is issued instantly."
        />
        <ParticipantForm
          events={events}
          payment={payment}
          preselectedSlug={event}
        />
      </div>
    </div>
  );
}
