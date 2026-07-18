"use client";

import { useCallback, useEffect, useState } from "react";
import { Eye, EyeOff, Loader2, Pin, PinOff, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type { Announcement } from "@/types/database";

export function AnnouncementsManager() {
  const [rows, setRows] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ title: "", body: "" });

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await createClient()
      .from("announcements")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!draft.title.trim()) {
      toast.error("Give the announcement a title.");
      return;
    }
    setSaving(true);
    const { error } = await createClient()
      .from("announcements")
      .insert({ title: draft.title, body: draft.body });
    setSaving(false);
    if (error) {
      toast.error("Could not publish.");
      return;
    }
    setDraft({ title: "", body: "" });
    toast.success("Announcement published.");
    load();
  };

  const patch = async (a: Announcement, changes: Partial<Announcement>) => {
    const { error } = await createClient()
      .from("announcements")
      .update(changes)
      .eq("id", a.id);
    if (error) {
      toast.error("Update failed.");
      return;
    }
    load();
  };

  const remove = async (a: Announcement) => {
    const { error } = await createClient().from("announcements").delete().eq("id", a.id);
    if (error) {
      toast.error("Delete failed.");
      return;
    }
    setRows((prev) => prev.filter((r) => r.id !== a.id));
  };

  return (
    <div className="space-y-5">
      <div className="glass-card space-y-3 rounded-2xl p-5">
        <Input
          value={draft.title}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          placeholder="Announcement title"
          aria-label="Announcement title"
        />
        <Textarea
          rows={3}
          value={draft.body}
          onChange={(e) => setDraft({ ...draft, body: e.target.value })}
          placeholder="Details (optional)"
          aria-label="Announcement body"
        />
        <Button onClick={add} disabled={saving} className="bg-gold text-ink hover:bg-gold/90 font-semibold">
          {saving ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
          Publish
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-12 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((a) => (
            <li key={a.id} className="glass-card flex items-start gap-3 rounded-2xl p-4">
              <div className="min-w-0 flex-1">
                <p className={`font-medium ${a.is_visible ? "text-white" : "text-muted-foreground line-through"}`}>
                  {a.is_pinned && <Pin className="mr-1.5 inline size-3.5 text-gold" aria-label="Pinned" />}
                  {a.title}
                </p>
                {a.body && (
                  <p className="text-muted-foreground mt-1 line-clamp-2 text-xs">{a.body}</p>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => patch(a, { is_pinned: !a.is_pinned })}
                aria-label={a.is_pinned ? "Unpin" : "Pin to home banner"}
              >
                {a.is_pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8"
                onClick={() => patch(a, { is_visible: !a.is_visible })}
                aria-label={a.is_visible ? "Hide" : "Show"}
              >
                {a.is_visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 text-red-400 hover:text-red-300"
                onClick={() => remove(a)}
                aria-label="Delete announcement"
              >
                <Trash2 className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
