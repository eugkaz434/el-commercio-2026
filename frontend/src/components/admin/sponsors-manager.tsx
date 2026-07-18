"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ImageUp, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { Sponsor } from "@/types/database";

const tiers: Sponsor["tier"][] = ["title", "gold", "silver", "partner"];

export function SponsorsManager() {
  const [rows, setRows] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ name: "", tier: "partner", website: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await createClient()
      .from("sponsors")
      .select("*")
      .order("sort_order");
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!draft.name.trim()) {
      toast.error("Give the sponsor a name.");
      return;
    }
    setAdding(true);
    const { error } = await createClient().from("sponsors").insert({
      name: draft.name,
      tier: draft.tier,
      website: draft.website || null,
      sort_order: rows.length + 1,
    });
    setAdding(false);
    if (error) {
      toast.error("Could not add sponsor.");
      return;
    }
    setDraft({ name: "", tier: "partner", website: "" });
    toast.success("Sponsor added.");
    load();
  };

  const uploadLogo = async (sponsor: Sponsor, file: File | undefined) => {
    if (!file) return;
    try {
      const supabase = createClient();
      const path = `sponsors/${sponsor.id}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage
        .from("assets")
        .upload(path, file, { contentType: file.type, upsert: true });
      if (error) throw error;
      const url = supabase.storage.from("assets").getPublicUrl(path).data.publicUrl;
      await supabase.from("sponsors").update({ logo_url: url }).eq("id", sponsor.id);
      toast.success("Logo updated.");
      load();
    } catch {
      toast.error("Logo upload failed.");
    }
  };

  const remove = async (s: Sponsor) => {
    const { error } = await createClient().from("sponsors").delete().eq("id", s.id);
    if (error) {
      toast.error("Delete failed.");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== s.id));
    toast.success(`Removed ${s.name}.`);
  };

  return (
    <div className="space-y-5">
      <div className="glass-card flex flex-wrap items-end gap-3 rounded-2xl p-5">
        <div className="min-w-40 flex-1 space-y-2">
          <label className="text-sm" htmlFor="sponsor-name">Name</label>
          <Input
            id="sponsor-name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            placeholder="Sponsor name"
          />
        </div>
        <div className="space-y-2">
          <span className="block text-sm">Tier</span>
          <Select value={draft.tier} onValueChange={(v) => setDraft({ ...draft, tier: v })}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {tiers.map((t) => (
                <SelectItem key={t} value={t} className="capitalize">
                  {t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="min-w-40 flex-1 space-y-2">
          <label className="text-sm" htmlFor="sponsor-site">Website (optional)</label>
          <Input
            id="sponsor-site"
            value={draft.website}
            onChange={(e) => setDraft({ ...draft, website: e.target.value })}
            placeholder="https://…"
          />
        </div>
        <Button onClick={add} disabled={adding} className="bg-gold text-ink hover:bg-gold/90 font-semibold">
          {adding ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Add
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-12 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {rows.map((s) => (
            <div key={s.id} className="glass-card flex items-center gap-4 rounded-2xl p-4">
              {s.logo_url ? (
                <Image
                  src={s.logo_url}
                  alt={s.name}
                  width={48}
                  height={48}
                  className="size-12 rounded-lg border border-white/10 bg-white/5 object-contain p-1"
                />
              ) : (
                <div className="bg-muted flex size-12 items-center justify-center rounded-lg text-xs font-bold text-white">
                  {s.name.slice(0, 2).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">{s.name}</p>
                <Badge variant="outline" className="mt-1 font-mono text-[0.6rem] uppercase">
                  {s.tier}
                </Badge>
              </div>
              <input
                id={`logo-${s.id}`}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => uploadLogo(s, e.target.files?.[0])}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => document.getElementById(`logo-${s.id}`)?.click()}
                aria-label={`Upload logo for ${s.name}`}
              >
                <ImageUp className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="text-red-400 hover:text-red-300"
                onClick={() => remove(s)}
                aria-label={`Delete ${s.name}`}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
