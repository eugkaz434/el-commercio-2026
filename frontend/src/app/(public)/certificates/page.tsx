import type { Metadata } from "next";
import { CertificateLookup } from "@/components/certificates/certificate-lookup";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Certificates",
  description:
    "Download your EL COMMERCIO 2026 participation certificate as a PDF.",
};

export default function CertificatesPage() {
  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Paper trail"
          title={
            <>
              Collect your <span className="text-gradient-gold">certificate</span>
            </>
          }
          sub="Enter your registration ID and download a signed participation certificate for every event you attended."
        />
        <CertificateLookup />
      </div>
    </div>
  );
}
