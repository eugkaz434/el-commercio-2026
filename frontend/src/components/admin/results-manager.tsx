"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createClient } from "@/lib/supabase/client";
import type { EventRow, ResultRow } from "@/types/database";

export function ResultsManager() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({
    event_id: "",
    position: "1",
    winner_name: "",
    winner_detail: "",
    points: "10",
  });

  const load = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const [ev, res] = await Promise.all([
      supabase.from("events").select("*").order("sort_order"),
      supabase
        .from("results")
        .select("*, events(title, category)")
        .order("created_at", { ascending: false }),
    ]);
    setEvents(ev.data ?? []);
    setRows((res.data as ResultRow[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const add = async () => {
    if (!draft.event_id || !draft.winner_name.trim()) {
      toast.error("Pick an event and enter the winner's name.");
      return;
    }
    setSaving(true);
    const { error } = await createClient().from("results").insert({
      event_id: draft.event_id,
      position: Number(draft.position),
      winner_name: draft.winner_name,
      winner_detail: draft.winner_detail,
      points: Number(draft.points) || 0,
    });
    setSaving(false);
    if (error) {
      toast.error(
        error.message.includes("unique")
          ? "That position is already filled for this event."
          : "Could not save the result."
      );
      return;
    }
    toast.success("Result published — it's live on the leaderboard.");
    setDraft({ ...draft, winner_name: "", winner_detail: "" });
    load();
  };

  const remove = async (r: ResultRow) => {
    const { error } = await createClient().from("results").delete().eq("id", r.id);
    if (error) {
      toast.error("Delete failed.");
      return;
    }
    setRows((prev) => prev.filter((x) => x.id !== r.id));
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="glass-card h-fit rounded-2xl p-5 lg:col-span-2">
        <h2 className="mb-4 text-sm font-semibold text-white">Publish a result</h2>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Event</Label>
            <Select
              value={draft.event_id}
              onValueChange={(v) => setDraft({ ...draft, event_id: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select event" />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {events.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Position</Label>
              <Select
                value={draft.position}
                onValueChange={(v) => setDraft({ ...draft, position: v })}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1st</SelectItem>
                  <SelectItem value="2">2nd</SelectItem>
                  <SelectItem value="3">3rd</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Points</Label>
              <Input
                type="number"
                min={0}
                value={draft.points}
                onChange={(e) => setDraft({ ...draft, points: e.target.value })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Winner</Label>
            <Input
              placeholder="Name / team"
              value={draft.winner_name}
              onChange={(e) => setDraft({ ...draft, winner_name: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>School / class</Label>
            <Input
              placeholder="Used for the overall standings"
              value={draft.winner_detail}
              onChange={(e) => setDraft({ ...draft, winner_detail: e.target.value })}
            />
          </div>
          <Button
            onClick={add}
            disabled={saving}
            className="bg-gold text-ink hover:bg-gold/90 w-full font-semibold"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                <Plus className="size-4" /> Publish result
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="lg:col-span-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Published results</h2>
          <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
            <RefreshCw className="size-4" />
          </Button>
        </div>
        {loading ? (
          <div className="glass-card rounded-2xl py-16 text-center">
            <Loader2 className="mx-auto size-5 animate-spin text-sky" />
          </div>
        ) : rows.length === 0 ? (
          <div className="glass-card text-muted-foreground rounded-2xl py-16 text-center text-sm">
            Nothing published yet.
          </div>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li
                key={r.id}
                className="glass-card flex items-center gap-3 rounded-xl px-4 py-3"
              >
                <span className="text-gold font-mono text-sm font-bold">
                  #{r.position}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">
                    {r.winner_name}
                    {r.winner_detail && (
                      <span className="text-muted-foreground"> · {r.winner_detail}</span>
                    )}
                  </p>
                  <p className="text-muted-foreground truncate text-xs">
                    {r.events?.title} · {r.points} pts
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-red-400 hover:text-red-300"
                  onClick={() => remove(r)}
                  aria-label="Delete result"
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
