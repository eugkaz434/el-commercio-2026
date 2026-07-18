import type { Metadata } from "next";
import { MasonryGallery } from "@/components/gallery/masonry-gallery";
import { SectionHeading } from "@/components/shared/section-heading";
import { getGalleryImages } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from EL COMMERCIO — the fest floor in pictures.",
};

export const revalidate = 300;

export default async function GalleryPage() {
  const images = await getGalleryImages();

  return (
    <div className="pt-28 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHeading
          eyebrow="The archive"
          title={
            <>
              The floor, in <span className="text-gradient-gold">frames</span>
            </>
          }
          sub="Every deal, every stage, every win — captured by the media committee."
        />
        <MasonryGallery images={images} />
      </div>
    </div>
  );
}
