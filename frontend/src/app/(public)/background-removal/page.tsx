import type { Metadata } from "next";
import { BgRemover } from "@/components/bg-removal/bg-remover";
import { SectionHeading } from "@/components/shared/section-heading";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";

export const metadata: Metadata = {
  title: "Photo Background Remover",
  description:
    "Free AI background removal for committee ID photos — upload, preview and download a transparent PNG.",
};

export default function BackgroundRemovalPage() {
  return (
    <div className="relative overflow-hidden pt-28 pb-24">
      <AnimatedBlobs className="opacity-40" />
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="Free AI tool"
          title={
            <>
              Cut the <span className="text-gradient-blue">background</span>,
              keep the person
            </>
          }
          sub="Built for committee ID photos, open to everyone. Processing happens on our own server — nothing leaves the fest."
        />
        <BgRemover />
      </div>
    </div>
  );
}
