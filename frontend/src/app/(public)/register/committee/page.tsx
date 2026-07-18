import type { Metadata } from "next";
import { CommitteeWizard } from "@/components/register/committee-wizard";
import { SectionHeading } from "@/components/shared/section-heading";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";
import { getEvents } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Committee Registration",
  description:
    "Join the EL COMMERCIO 2026 organising committee — register with your details, pick events and upload your ID photo.",
};

export const dynamic = "force-dynamic";

export default async function CommitteeRegisterPage() {
  const events = await getEvents();

  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="For Chavara students"
          title={
            <>
              Join the <span className="text-gradient-gold">committee</span>
            </>
          }
          sub="Run the trading floor. Three quick steps: your details, your events, your ID photo."
        />
        <CommitteeWizard events={events} />
      </div>
    </div>
  );
}
