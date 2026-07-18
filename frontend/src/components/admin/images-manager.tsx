"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import JSZip from "jszip";
import {
  Archive,
  Download,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { triggerDownload } from "@/lib/export";
import { useDebounce } from "@/hooks/use-debounce";
import type { ProcessedImage } from "@/types/database";

export function ImagesManager() {
  const [rows, setRows] = useState<ProcessedImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [zipping, setZipping] = useState(false);
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 250);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await createClient()
      .from("processed_images")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast.error("Could not load images.");
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return rows.filter(
      (r) => q === "" || `${r.file_name} ${r.source}`.toLowerCase().includes(q)
    );
  }, [rows, debounced]);

  const downloadOne = async (img: ProcessedImage) => {
    try {
      const res = await fetch(img.processed_url);
      const blob = await res.blob();
      triggerDownload(blob, img.file_name.replace(/\.[^.]+$/, "") + ".png");
    } catch {
      toast.error("Download failed.");
    }
  };

  const downloadZip = async () => {
    if (filtered.length === 0) return;
    setZipping(true);
    try {
      const zip = new JSZip();
      let added = 0;
      for (const img of filtered) {
        try {
          const res = await fetch(img.processed_url);
          if (!res.ok) continue;
          const blob = await res.blob();
          const base = img.file_name.replace(/\.[^.]+$/, "") || img.id;
          zip.file(`${added + 1}-${base}.png`, blob);
          added++;
        } catch {
          // skip unreachable files, keep zipping the rest
        }
      }
      if (added === 0) throw new Error("none");
      const blob = await zip.generateAsync({ type: "blob" });
      triggerDownload(blob, "el-commercio-processed-images.zip");
      toast.success(`Zipped ${added} images.`);
    } catch {
      toast.error("Could not build the ZIP.");
    } finally {
      setZipping(false);
    }
  };

  const remove = async (img: ProcessedImage) => {
    const supabase = createClient();
    // Best-effort storage cleanup: the public URL ends with the object path.
    const marker = "/object/public/processed/";
    const idx = img.processed_url.indexOf(marker);
    if (idx !== -1) {
      await supabase.storage
        .from("processed")
        .remove([img.processed_url.slice(idx + marker.length)]);
    }
    const { error } = await supabase
      .from("processed_images")
      .delete()
      .eq("id", img.id);
    if (error) {
      toast.error("Delete failed.");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== img.id));
    toast.success("Image deleted.");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search file name or source…"
            className="pl-9"
            aria-label="Search images"
          />
        </div>
        <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
          <RefreshCw className="size-4" />
        </Button>
        <Button
          variant="outline"
          onClick={downloadZip}
          disabled={zipping || filtered.length === 0}
        >
          {zipping ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Archive className="size-4" />
          )}
          Download ZIP ({filtered.length})
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-16 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card text-muted-foreground rounded-2xl py-16 text-center text-sm">
          No processed images yet — they arrive from the background-removal
          tool and committee registrations.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((img) => (
            <div key={img.id} className="glass-card group overflow-hidden rounded-2xl">
              <div
                className="relative aspect-square"
                style={{
                  backgroundImage:
                    "linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)",
                  backgroundSize: "16px 16px",
                  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                }}
              >
                <Image
                  src={img.processed_url}
                  alt={img.file_name}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-contain"
                />
              </div>
              <div className="p-3">
                <p className="truncate text-xs text-white">{img.file_name}</p>
                <div className="mt-2 flex items-center justify-between">
                  <Badge
                    variant="outline"
                    className={`font-mono text-[0.6rem] uppercase ${
                      img.source === "committee"
                        ? "border-gold/40 text-gold"
                        : "border-sky/40 text-sky"
                    }`}
                  >
                    {img.source}
                  </Badge>
                  <div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      onClick={() => downloadOne(img)}
                      aria-label="Download PNG"
                    >
                      <Download className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="size-8 text-red-400 hover:text-red-300"
                      onClick={() => remove(img)}
                      aria-label="Delete image"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
