"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  Download,
  ImageUp,
  Loader2,
  RefreshCw,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import {
  ACCEPTED_IMAGE_TYPES,
  BG_REMOVAL_API_URL,
  MAX_UPLOAD_BYTES,
} from "@/lib/constants";

const checkerboard: React.CSSProperties = {
  backgroundImage:
    "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
  backgroundColor: "#0f172a",
};

/**
 * Public background-removal tool: upload → FastAPI/rembg → side-by-side
 * previews → download transparent PNG. The processed copy is also stored to
 * Supabase (best-effort) so the admin image manager can see it.
 */
export function BgRemover() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [original, setOriginal] = useState<{ file: File; url: string } | null>(null);
  const [processed, setProcessed] = useState<{ blob: Blob; url: string } | null>(null);
  const [working, setWorking] = useState(false);

  const reset = () => {
    if (original) URL.revokeObjectURL(original.url);
    if (processed) URL.revokeObjectURL(processed.url);
    setOriginal(null);
    setProcessed(null);
  };

  const handleSelect = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image is over 5 MB. Pick a smaller one.");
      return;
    }
    reset();
    setOriginal({ file, url: URL.createObjectURL(file) });
  };

  const process = async () => {
    if (!original) return;
    setWorking(true);
    try {
      const form = new FormData();
      form.append("file", original.file, original.file.name);
      const res = await fetch(`${BG_REMOVAL_API_URL}/remove-background`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const detail = await res
          .json()
          .then((j) => j.detail)
          .catch(() => null);
        throw new Error(detail ?? `Service responded ${res.status}`);
      }
      const blob = await res.blob();
      setProcessed({ blob, url: URL.createObjectURL(blob) });
      toast.success("Background removed.");
      storeProcessed(blob, original.file.name);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "The background removal service is unreachable. Is it running?"
      );
    } finally {
      setWorking(false);
    }
  };

  /** Best-effort archive to Supabase — failures don't block the download. */
  const storeProcessed = async (blob: Blob, fileName: string) => {
    try {
      const supabase = createClient();
      const path = `public/${crypto.randomUUID()}.png`;
      const { error } = await supabase.storage
        .from("processed")
        .upload(path, blob, { contentType: "image/png" });
      if (error) return;
      const url = supabase.storage.from("processed").getPublicUrl(path).data.publicUrl;
      await supabase.from("processed_images").insert({
        file_name: fileName,
        processed_url: url,
        source: "public",
      });
    } catch {
      // Storage not configured — the user still gets their download.
    }
  };

  const download = () => {
    if (!processed) return;
    const a = document.createElement("a");
    a.href = processed.url;
    a.download = "transparent.png";
    a.click();
  };

  return (
    <div className="mx-auto max-w-3xl">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(e) => handleSelect(e.target.files?.[0])}
      />

      {!original ? (
        <motion.button
          type="button"
          onClick={() => inputRef.current?.click()}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="glass-card hover:border-gold/40 mx-auto flex h-72 w-full flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed border-white/15 transition-colors"
        >
          <div className="rounded-full border border-white/10 bg-white/5 p-4">
            <ImageUp className="size-8 text-sky" aria-hidden />
          </div>
          <div className="text-center">
            <p className="font-medium text-white">Upload an image</p>
            <p className="text-muted-foreground mt-1 text-sm">
              JPG, PNG or WebP · up to 5 MB
            </p>
          </div>
        </motion.button>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <figure>
              <figcaption className="eyebrow mb-3 text-center">Original</figcaption>
              <div className="glass-card overflow-hidden rounded-2xl">
                <Image
                  src={original.url}
                  alt="Original upload"
                  width={400}
                  height={400}
                  unoptimized
                  className="h-72 w-full object-contain"
                />
              </div>
            </figure>
            <figure>
              <figcaption className="eyebrow mb-3 text-center">Transparent PNG</figcaption>
              <div
                className="flex h-72 items-center justify-center overflow-hidden rounded-2xl border border-white/10"
                style={checkerboard}
              >
                {processed ? (
                  <Image
                    src={processed.url}
                    alt="Processed result with background removed"
                    width={400}
                    height={400}
                    unoptimized
                    className="h-72 w-full object-contain"
                  />
                ) : working ? (
                  <div className="text-center">
                    <Loader2 className="mx-auto size-8 animate-spin text-gold" />
                    <p className="text-muted-foreground mt-3 text-sm">
                      Cutting out the background…
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground px-8 text-center text-sm">
                    Hit “Remove background” to see the result here.
                  </p>
                )}
              </div>
            </figure>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {!processed && (
              <Button
                onClick={process}
                disabled={working}
                className="bg-gold text-ink hover:bg-gold/90 font-semibold"
              >
                {working ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Working…
                  </>
                ) : (
                  <>
                    <Wand2 className="size-4" /> Remove background
                  </>
                )}
              </Button>
            )}
            {processed && (
              <Button
                onClick={download}
                className="bg-gold text-ink hover:bg-gold/90 font-semibold"
              >
                <Download className="size-4" /> Download PNG
              </Button>
            )}
            <Button
              variant="outline"
              onClick={() => inputRef.current?.click()}
              className="border-white/15 bg-white/5 hover:bg-white/10"
            >
              <RefreshCw className="size-4" /> Different image
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
