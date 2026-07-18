"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ImageUp, Loader2, Wand2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  ACCEPTED_IMAGE_TYPES,
  BG_REMOVAL_API_URL,
  MAX_UPLOAD_BYTES,
} from "@/lib/constants";

/**
 * Photo picker with live preview and an optional "remove background" pass
 * through the FastAPI service. Hands the final Blob (original or processed
 * PNG) back to the wizard via onChange.
 */
export function PhotoUpload({
  onChange,
}: {
  onChange: (file: Blob | null, previewUrl: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processed, setProcessed] = useState(false);
  const fileRef = useRef<Blob | null>(null);

  const setFile = (blob: Blob | null) => {
    if (preview) URL.revokeObjectURL(preview);
    fileRef.current = blob;
    const url = blob ? URL.createObjectURL(blob) : null;
    setPreview(url);
    onChange(blob, url);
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
    setProcessed(false);
    setFile(file);
  };

  const removeBackground = async () => {
    if (!fileRef.current) return;
    setProcessing(true);
    try {
      const form = new FormData();
      form.append("file", fileRef.current, "photo.png");
      const res = await fetch(`${BG_REMOVAL_API_URL}/remove-background`, {
        method: "POST",
        body: form,
      });
      if (!res.ok) throw new Error(`Service responded ${res.status}`);
      const blob = await res.blob();
      setFile(blob);
      setProcessed(true);
      toast.success("Background removed.");
    } catch {
      toast.error(
        "Background removal is unavailable right now. Your original photo is kept."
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
          {/* checkerboard so transparent PNGs read as transparent */}
          <div
            className="overflow-hidden rounded-2xl border border-white/10"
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
              className="h-56 w-56 object-contain"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setProcessed(false);
              setFile(null);
            }}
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

      <div className="flex flex-wrap justify-center gap-3">
        {preview && (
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
        {preview && !processed && (
          <Button
            type="button"
            size="sm"
            onClick={removeBackground}
            disabled={processing}
            className="bg-blue hover:bg-blue/90"
          >
            {processing ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Removing…
              </>
            ) : (
              <>
                <Wand2 className="size-4" /> Remove background (optional)
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
