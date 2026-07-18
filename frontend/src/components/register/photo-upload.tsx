"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ImageUp, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ACCEPTED_IMAGE_TYPES,
  BG_REMOVAL_API_URL,
  MAX_UPLOAD_BYTES,
} from "@/lib/constants";

export type PhotoResult = {
  /** The file the volunteer picked. */
  original: File;
  /** Transparent PNG from the bg-removal service; null if it was unreachable. */
  processed: Blob | null;
};

/**
 * Volunteer photo picker. On select, the background is removed automatically
 * and the transparent result is shown. If the service is down, the original
 * is kept and the volunteer is told — registration is never blocked.
 */
export function PhotoUpload({
  onChange,
}: {
  onChange: (result: PhotoResult | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setProcessed(false);
    onChange(null);
  };

  const handleSelect = async (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Image is over 5 MB. Pick a smaller one.");
      return;
    }

    // Show the original immediately, then swap in the transparent result.
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setProcessed(false);
    onChange({ original: file, processed: null });

    setProcessing(true);
    try {
      const form = new FormData();
      form.append("file", file, file.name);
      const res = await fetch(`${BG_REMOVAL_API_URL}/remove-background`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error(`Service responded ${res.status}`);
      const blob = await res.blob();
      setPreview((old) => {
        if (old) URL.revokeObjectURL(old);
        return URL.createObjectURL(blob);
      });
      setProcessed(true);
      onChange({ original: file, processed: blob });
      toast.success("Background removed — this is your ID photo.");
    } catch {
      toast.error(
        "Background removal is offline right now. Your original photo will be used."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(",")}
        className="hidden"
        onChange={(e) => handleSelect(e.target.files?.[0])}
      />

      {preview ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          {/* checkerboard so the transparent PNG reads as transparent */}
          <div
            className="relative overflow-hidden rounded-2xl border border-white/10"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
              backgroundSize: "16px 16px",
              backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
              backgroundColor: "#0f172a",
            }}
          >
            <Image
              src={preview}
              alt="Your photo preview"
              width={220}
              height={220}
              unoptimized
              className={`h-56 w-56 object-contain transition-opacity ${processing ? "opacity-40" : ""}`}
            />
            {processing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                <Loader2 className="size-6 animate-spin text-gold" />
                <span className="text-xs text-silver">Removing background…</span>
              </div>
            )}
          </div>
          {processed && !processing && (
            <span className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-gold/40 bg-ink px-3 py-1 font-mono text-[0.6rem] tracking-wider text-gold uppercase">
              <Sparkles className="size-3" aria-hidden /> background removed
            </span>
          )}
          <button
            type="button"
            onClick={clear}
            className="absolute -top-2 -right-2 rounded-full border border-white/10 bg-ink p-1.5 text-white transition-colors hover:bg-destructive"
            aria-label="Remove photo"
          >
            <X className="size-4" />
          </button>
        </motion.div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="glass-card hover:border-gold/40 flex h-56 w-56 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-white/15 transition-colors"
        >
          <ImageUp className="text-muted-foreground size-8" aria-hidden />
          <span className="text-muted-foreground px-6 text-center text-sm">
            Tap to upload a clear front-facing photo
          </span>
          <span className="text-muted-foreground/60 font-mono text-[0.65rem] uppercase">
            JPG · PNG · WebP · ≤5 MB
          </span>
        </button>
      )}

      {preview && !processing && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          className="border-white/15 bg-white/5 hover:bg-white/10"
        >
          Choose a different photo
        </Button>
      )}
    </div>
  );
}
