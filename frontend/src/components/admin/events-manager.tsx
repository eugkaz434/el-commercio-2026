"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Pencil, Plus, RefreshCw, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import { adminRecord } from "@/lib/admin-client";
import { EVENT_CATEGORIES } from "@/lib/constants";
import type { EventRow } from "@/types/database";

type Draft = Omit<EventRow, "id" | "created_at" | "rules"> & {
  id?: string;
  rules_text: string;
};

const emptyDraft = (): Draft => ({
  title: "",
  slug: "",
  category: "General",
  description: "",
  rules_text: "",
  venue: "",
  event_date: null,
  event_time: "",
  registration_fee: 0,
  max_participants: 0,
  prize: "",
  prize_first: "",
  prize_second: "",
  prize_third: "",
  coordinator_name: "",
  coordinator_phone: "",
  coordinator2_name: "",
  coordinator2_phone: "",
  image_url: null,
  is_featured: false,
  is_active: true,
  sort_order: 0,
});

const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export function EventsManager() {
  const [rows, setRows] = useState<EventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [removing, setRemoving] = useState<EventRow | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await createClient()
      .from("events")
      .select("*")
      .order("sort_order");
    if (error) toast.error("Could not load events.");
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    if (!draft) return;
    if (!draft.title.trim()) {
      toast.error("Give the event a title.");
      return;
    }
    setSaving(true);
    const payload = {
      title: draft.title,
      slug: draft.slug || slugify(draft.title),
      category: draft.category,
      description: draft.description,
      rules: draft.rules_text
        .split("\n")
        .map((r) => r.trim())
        .filter(Boolean),
      venue: draft.venue,
      event_date: draft.event_date || null,
      event_time: draft.event_time,
      registration_fee: Number(draft.registration_fee) || 0,
      max_participants: Number(draft.max_participants) || 0,
      prize: draft.prize,
      prize_first: draft.prize_first,
      prize_second: draft.prize_second,
      prize_third: draft.prize_third,
      coordinator_name: draft.coordinator_name,
      coordinator_phone: draft.coordinator_phone,
      coordinator2_name: draft.coordinator2_name,
      coordinator2_phone: draft.coordinator2_phone,
      is_featured: draft.is_featured,
      is_active: draft.is_active,
      sort_order: Number(draft.sort_order) || 0,
    };

    try {
      if (draft.id) {
        await adminRecord("events", "update", { id: draft.id, data: payload });
      } else {
        await adminRecord("events", "insert", { data: payload });
      }
      toast.success(draft.id ? "Event updated." : "Event created.");
      setDraft(null);
      load();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(
        msg.includes("slug") ? "That slug is taken — pick another." : "Save failed."
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!removing) return;
    try {
      await adminRecord("events", "delete", { id: removing.id });
      toast.success(`Deleted ${removing.title}.`);
      setRemoving(null);
      load();
    } catch {
      toast.error("Delete failed.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <Button
          onClick={() => setDraft(emptyDraft())}
          className="bg-gold text-ink hover:bg-gold/90 font-semibold"
        >
          <Plus className="size-4" /> New event
        </Button>
        <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
          <RefreshCw className="size-4" />
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-16 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map((e) => (
            <div key={e.id} className="glass-card rounded-2xl p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-medium text-white">
                    {e.is_featured && (
                      <Star className="size-3.5 shrink-0 fill-gold text-gold" aria-label="Featured" />
                    )}
                    <span className="truncate">{e.title}</span>
                  </p>
                  <p className="text-muted-foreground mt-0.5 font-mono text-[0.65rem] uppercase">
                    {e.category} · {e.event_time || "TBA"} ·{" "}
                    {e.registration_fee > 0 ? `₹${e.registration_fee}` : "Free"}
                  </p>
                </div>
                {!e.is_active && (
                  <Badge variant="outline" className="border-red-400/40 text-[0.6rem] text-red-300 uppercase">
                    hidden
                  </Badge>
                )}
              </div>
              <p className="text-muted-foreground mt-2 line-clamp-2 text-xs">
                {e.description}
              </p>
              <div className="mt-4 flex justify-end gap-1 border-t border-white/5 pt-3">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    setDraft({
                      ...e,
                      rules_text: e.rules.join("\n"),
                    })
                  }
                  aria-label={`Edit ${e.title}`}
                >
                  <Pencil className="size-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-400 hover:text-red-300"
                  onClick={() => setRemoving(e)}
                  aria-label={`Delete ${e.title}`}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={!!draft} onOpenChange={(o) => !o && setDraft(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{draft?.id ? "Edit event" : "New event"}</DialogTitle>
          </DialogHeader>
          {draft && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Title</Label>
                <Input
                  value={draft.title}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      title: e.target.value,
                      slug: draft.id ? draft.slug : slugify(e.target.value),
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Slug (URL)</Label>
                <Input
                  value={draft.slug}
                  onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value) })}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={draft.category}
                  onValueChange={(v) => setDraft({ ...draft, category: v })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Description</Label>
                <Textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Rules — one per line</Label>
                <Textarea
                  rows={4}
                  value={draft.rules_text}
                  onChange={(e) => setDraft({ ...draft, rules_text: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Venue</Label>
                <Input
                  value={draft.venue}
                  onChange={(e) => setDraft({ ...draft, venue: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={draft.event_date ?? ""}
                  onChange={(e) =>
                    setDraft({ ...draft, event_date: e.target.value || null })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Time</Label>
                <Input
                  placeholder="10:00 AM"
                  value={draft.event_time}
                  onChange={(e) => setDraft({ ...draft, event_time: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Fee (₹)</Label>
                <Input
                  type="number"
                  min={0}
                  value={draft.registration_fee}
                  onChange={(e) =>
                    setDraft({ ...draft, registration_fee: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Max participants (0 = open)</Label>
                <Input
                  type="number"
                  min={0}
                  value={draft.max_participants}
                  onChange={(e) =>
                    setDraft({ ...draft, max_participants: Number(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>1st Prize</Label>
                <Input
                  placeholder="e.g. ₹5,000 + Trophy"
                  value={draft.prize_first}
                  onChange={(e) => setDraft({ ...draft, prize_first: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>2nd Prize</Label>
                <Input
                  placeholder="e.g. ₹3,000"
                  value={draft.prize_second}
                  onChange={(e) => setDraft({ ...draft, prize_second: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>3rd Prize</Label>
                <Input
                  placeholder="e.g. ₹1,500"
                  value={draft.prize_third}
                  onChange={(e) => setDraft({ ...draft, prize_third: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Coordinator 1 — name</Label>
                <Input
                  value={draft.coordinator_name}
                  onChange={(e) =>
                    setDraft({ ...draft, coordinator_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Coordinator 1 — phone</Label>
                <Input
                  value={draft.coordinator_phone}
                  onChange={(e) =>
                    setDraft({ ...draft, coordinator_phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Coordinator 2 — name</Label>
                <Input
                  value={draft.coordinator2_name}
                  onChange={(e) =>
                    setDraft({ ...draft, coordinator2_name: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Coordinator 2 — phone</Label>
                <Input
                  value={draft.coordinator2_phone}
                  onChange={(e) =>
                    setDraft({ ...draft, coordinator2_phone: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Sort order</Label>
                <Input
                  type="number"
                  value={draft.sort_order}
                  onChange={(e) =>
                    setDraft({ ...draft, sort_order: Number(e.target.value) })
                  }
                />
              </div>
              <div className="flex items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={draft.is_featured}
                    onCheckedChange={(v) => setDraft({ ...draft, is_featured: v })}
                  />
                  Featured on home
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={draft.is_active}
                    onCheckedChange={(v) => setDraft({ ...draft, is_active: v })}
                  />
                  Visible to public
                </label>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDraft(null)}>
              Cancel
            </Button>
            <Button onClick={save} disabled={saving} className="bg-gold text-ink hover:bg-gold/90">
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{removing?.title}”?</AlertDialogTitle>
            <AlertDialogDescription>
              All registrations for this event are deleted with it. If people
              have already registered, hide the event instead (Visible toggle).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
