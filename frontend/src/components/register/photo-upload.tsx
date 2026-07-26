"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ImageUp, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "@/lib/constants";

export type PhotoResult = {
  /** The file the volunteer picked. */
  original: File;
  /** Kept for API compatibility; always null now (no background removal). */
  processed: Blob | null;
};

/**
 * Plain photo picker with preview. Uploads the image as-is — no background
 * removal.
 */
export function PhotoUpload({
  onChange,
}: {
  onChange: (result: PhotoResult | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);

  const clear = () => {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    onChange(null);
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
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    onChange({ original: file, processed: null });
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
          <div className="overflow-hidden rounded-2xl border border-white/10 bg-surface">
            <Image
              src={preview}
              alt="Your photo preview"
              width={220}
              height={220}
              unoptimized
              className="h-56 w-56 object-cover"
            />
          </div>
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
    </div>
  );
}
