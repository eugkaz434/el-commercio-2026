import type { Metadata } from "next";
import { VerifyPanel } from "@/components/verify/verify-panel";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Verify Registration",
  description:
    "Scan a registration QR or enter an ID to verify an EL COMMERCIO 2026 pass.",
};

export default function VerifyPage() {
  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Gate check"
          title={
            <>
              Verify a <span className="text-gradient-blue">pass</span>
            </>
          }
          sub="For gate volunteers and coordinators: scan the QR on a confirmation receipt to check its holder and payment status."
        />
        <VerifyPanel />
      </div>
    </div>
  );
}
