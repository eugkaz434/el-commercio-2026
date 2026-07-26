"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Check,
  Download,
  ImageDown,
  Loader2,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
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
import { exportCsv, triggerDownload } from "@/lib/export";
import { useDebounce } from "@/hooks/use-debounce";
import { COMMITTEES } from "@/lib/constants";
import type { CommitteeMember } from "@/types/database";

const statusTone: Record<string, string> = {
  approved: "border-emerald-400/40 text-emerald-300",
  pending: "border-gold/40 text-gold",
  rejected: "border-red-400/40 text-red-300",
};

const eventTitles = (m: CommitteeMember) =>
  (m.event_registrations ?? [])
    .map((r) => r.events?.title)
    .filter((t): t is string => Boolean(t));

const allRoles = (m: CommitteeMember) => [
  ...(m.operations_bureau ?? []),
  ...(m.departments ?? []),
  ...(m.duties ?? []),
];

export function CommitteeManager() {
  const [rows, setRows] = useState<CommitteeMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const debounced = useDebounce(query, 250);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/committee");
      if (!res.ok) throw new Error();
      const json = await res.json();
      setRows((json.rows as CommitteeMember[]) ?? []);
    } catch {
      toast.error("Could not load committee members.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesStatus = status === "all" || r.status === status;
      const matchesQuery =
        q === "" ||
        [r.name, r.email, r.registration_id, ...allRoles(r), ...eventTitles(r)]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, debounced, status]);

  const update = async (id: string, patch: Partial<CommitteeMember>) => {
    const res = await fetch("/api/admin/committee", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, patch }),
    });
    if (!res.ok) {
      toast.error("Update failed.");
      return;
    }
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const downloadPhoto = async (m: CommitteeMember) => {
    const url = m.processed_photo_url ?? m.photo_url;
    if (!url) {
      toast.error("No photo on file.");
      return;
    }
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      triggerDownload(
        blob,
        `${m.name.replaceAll(" ", "-").toLowerCase()}-id-photo.png`
      );
    } catch {
      toast.error("Download failed.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, duty, event…"
            className="pl-9"
            aria-label="Search committee volunteers"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
          <RefreshCw className="size-4" />
        </Button>
        <Button
          variant="outline"
          disabled={filtered.length === 0}
          onClick={() =>
            exportCsv(
              filtered.map((r) => ({
                "Registration ID": r.registration_id,
                Name: r.name,
                Email: r.email,
                Gender: r.gender,
                "Operations Bureau": (r.operations_bureau ?? []).join("; "),
                Departments: (r.departments ?? []).join("; "),
                Duties: (r.duties ?? []).join("; "),
                Events: eventTitles(r).join("; "),
                Status: r.status,
                "Assigned committee": r.assigned_committee ?? "",
                "Photo URL": r.processed_photo_url ?? r.photo_url ?? "",
              })),
              "el-commercio-committee"
            )
          }
        >
          <Download className="size-4" /> CSV
        </Button>
      </div>

      {loading ? (
        <div className="glass-card rounded-2xl py-16 text-center">
          <Loader2 className="mx-auto size-5 animate-spin text-sky" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card text-muted-foreground rounded-2xl py-16 text-center text-sm">
          No committee volunteers match.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((m) => {
            const events = eventTitles(m);
            return (
              <div key={m.id} className="glass-card rounded-2xl p-5">
                <div className="flex items-start gap-4">
                  {m.processed_photo_url || m.photo_url ? (
                    <Image
                      src={m.processed_photo_url ?? m.photo_url!}
                      alt={m.name}
                      width={56}
                      height={56}
                      className="size-14 rounded-xl border border-white/10 bg-white/5 object-cover"
                    />
                  ) : (
                    <div className="bg-muted size-14 rounded-xl" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-white">{m.name}</p>
                    <p className="text-muted-foreground truncate text-xs">{m.email}</p>
                    <p className="mt-1 font-mono text-xs text-gold">
                      {m.registration_id}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`font-mono text-[0.6rem] uppercase ${statusTone[m.status]}`}
                  >
                    {m.status}
                  </Badge>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(m.operations_bureau ?? []).map((t) => (
                    <Badge key={t} variant="outline" className="border-gold/40 text-[0.6rem] text-gold">
                      {t}
                    </Badge>
                  ))}
                  {(m.departments ?? []).map((t) => (
                    <Badge key={t} variant="outline" className="border-sky/40 text-[0.6rem] text-sky">
                      {t}
                    </Badge>
                  ))}
                  {(m.duties ?? []).map((t) => (
                    <Badge key={t} variant="outline" className="border-emerald-400/40 text-[0.6rem] text-emerald-300">
                      {t}
                    </Badge>
                  ))}
                  {events.length > 0 ? (
                    events.map((t) => (
                      <Badge
                        key={t}
                        variant="outline"
                        className="border-white/15 text-[0.6rem] text-silver"
                      >
                        {t}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground text-xs">
                      No events picked
                    </span>
                  )}
                </div>

                <div className="mt-4 space-y-3 border-t border-white/5 pt-4">
                  <Select
                    value={m.assigned_committee ?? ""}
                    onValueChange={(v) => {
                      update(m.id, { assigned_committee: v });
                      toast.success(`${m.name} → ${v}`);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Assign committee…" />
                    </SelectTrigger>
                    <SelectContent>
                      {COMMITTEES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      className="flex-1 bg-emerald-600 text-white hover:bg-emerald-500"
                      disabled={m.status === "approved"}
                      onClick={() => {
                        update(m.id, { status: "approved" });
                        toast.success(`Approved ${m.name}.`);
                      }}
                    >
                      <Check className="size-4" /> Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 border-red-400/30 text-red-300 hover:bg-red-500/10"
                      disabled={m.status === "rejected"}
                      onClick={() => {
                        update(m.id, { status: "rejected" });
                        toast(`Rejected ${m.name}.`);
                      }}
                    >
                      <X className="size-4" /> Reject
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-white/15"
                      onClick={() => downloadPhoto(m)}
                      aria-label={`Download ${m.name}'s photo`}
                    >
                      <ImageDown className="size-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
