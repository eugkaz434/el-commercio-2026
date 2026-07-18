import type { Metadata } from "next";
import { ImagesManager } from "@/components/admin/images-manager";

export const metadata: Metadata = { title: "Image Manager" };
export const dynamic = "force-dynamic";

export default function ImagesPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-bold text-white">Images</h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Every background-removed PNG — download singles or the whole batch.
        </p>
      </header>
      <ImagesManager />
    </div>
  );
}
