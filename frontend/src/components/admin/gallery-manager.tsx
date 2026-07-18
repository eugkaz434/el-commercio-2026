"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { Eye, EyeOff, ImageUp, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import type { GalleryImage } from "@/types/database";

export function GalleryManager() {
  const [rows, setRows] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await createClient()
      .from("gallery_images")
      .select("*")
      .order("sort_order");
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    const supabase = createClient();
    let ok = 0;
    for (const file of Array.from(files)) {
      try {
        const path = `fest/${crypto.randomUUID()}.${file.name.split(".").pop()}`;
        const { error } = await supabase.storage
          .from("gallery")
          .upload(path, file, { contentType: file.type });
        if (error) throw error;
        const url = supabase.storage.from("gallery").getPublicUrl(path).data.publicUrl;
        await supabase.from("gallery_images").insert({
          image_url: url,
          caption: file.name.replace(/\.[^.]+$/, "").replaceAll("-", " "),
          sort_order: rows.length + ok + 1,
        });
        ok++;
      } catch {
        toast.error(`Failed to upload ${file.name}.`);
      }
    }
    setUploading(false);
    if (ok > 0) {
      toast.success(`Uploaded ${ok} photo${ok > 1 ? "s" : ""}.`);
      load();
    }
  };

  const toggle = async (img: GalleryImage) => {
    await createClient()
      .from("gallery_images")
      .update({ is_visible: !img.is_visible })
      .eq("id", img.id);
    setRows((prev) =>
      prev.map((r) => (r.id === img.id ? { ...r, is_visible: !r.is_visible } : r))
    );
  };

  const remove = async (img: GalleryImage) => {
    const supabase = createClient();
    const marker = "/object/public/gallery/";
    const idx = img.image_url.indexOf(marker);
    if (idx !== -1) {
      await supabase.storage
        .from("gallery")
        .remove([img.image_url.slice(idx + marker.length)]);
    }
    const { error } = await supabase.from("gallery_images").delete().eq("id", img.id);
    if (error) {
      toast.error("Delete failed.");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== img.id));
  };

  const updateCaption = async (img: GalleryImage, caption: string) => {
    await createClient().from("gallery_images").update({ caption }).eq("id", img.id);
  };

  return (
    <div className="space-y-5">
      <div>
        <input
          id="gallery-upload"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={(e) => upload(e.target.files)}
        />
        <Button
          disabled={uploading}
          onClick={() => document.getElementById("gallery-upload")?.click()}
          className="bg-gold text-ink hover:bg-gold/90 font-semibold"
        >
          {uploading ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <ImageUp className="size-4" />
          )}
          Upload photos
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-12 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : rows.length === 0 ? (
        <div className="glass-card text-muted-foreground rounded-2xl py-12 text-center text-sm">
          No photos yet — upload the first batch.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {rows.map((img) => (
            <div key={img.id} className="glass-card overflow-hidden rounded-2xl">
              <div className="relative aspect-square">
                <Image
                  src={img.image_url}
                  alt={img.caption || "Gallery photo"}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className={`object-cover ${img.is_visible ? "" : "opacity-40"}`}
                />
              </div>
              <div className="space-y-2 p-3">
                <Input
                  defaultValue={img.caption}
                  placeholder="Caption"
                  className="h-8 text-xs"
                  aria-label="Photo caption"
                  onBlur={(e) => updateCaption(img, e.target.value)}
                />
                <div className="flex justify-end gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    onClick={() => toggle(img)}
                    aria-label={img.is_visible ? "Hide from site" : "Show on site"}
                  >
                    {img.is_visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-red-400 hover:text-red-300"
                    onClick={() => remove(img)}
                    aria-label="Delete photo"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
