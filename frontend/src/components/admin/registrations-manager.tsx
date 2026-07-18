"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Download,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { exportCsv, exportXlsx } from "@/lib/export";
import { useDebounce } from "@/hooks/use-debounce";
import type { Participant } from "@/types/database";

const statusTone: Record<string, string> = {
  verified: "border-emerald-400/40 text-emerald-300",
  pending: "border-gold/40 text-gold",
  rejected: "border-red-400/40 text-red-300",
};

export function RegistrationsManager() {
  const [rows, setRows] = useState<Participant[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Participant | null>(null);
  const [deleting, setDeleting] = useState<Participant | null>(null);
  const [saving, setSaving] = useState(false);
  const debounced = useDebounce(query, 250);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/registrations");
      if (!res.ok) throw new Error();
      const json = await res.json();
      setRows((json.rows as Participant[]) ?? []);
    } catch {
      toast.error("Could not load registrations.");
    }
    setLoading(false);
  }, []);

  const eventTitles = (r: Participant) =>
    (r.event_registrations ?? [])
      .map((er) => er.events?.title)
      .filter((t): t is string => Boolean(t));

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesStatus = status === "all" || r.payment_status === status;
      const matchesQuery =
        q === "" ||
        [r.name, r.school, r.email, r.registration_id, ...eventTitles(r)]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, debounced, status]);

  const exportRows = () =>
    filtered.map((r) => ({
      "Registration ID": r.registration_id,
      Name: r.name,
      School: r.school,
      Email: r.email,
      Gender: r.gender,
      Events: eventTitles(r).join("; "),
      "Payment status": r.payment_status,
      "Registered at": new Date(r.created_at).toLocaleString("en-IN"),
    }));

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    const res = await fetch("/api/admin/registrations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        patch: {
          name: editing.name,
          school: editing.school,
          email: editing.email,
          payment_status: editing.payment_status,
        },
      }),
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Save failed.");
      return;
    }
    toast.success("Registration updated.");
    setEditing(null);
    load();
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    const res = await fetch("/api/admin/registrations", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: deleting.id }),
    });
    if (!res.ok) {
      toast.error("Delete failed.");
      return;
    }
    toast.success(`Deleted ${deleting.registration_id}.`);
    setDeleting(null);
    load();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, school, email, ID…"
            className="pl-9"
            aria-label="Search registrations"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All payments</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
          <RefreshCw className="size-4" />
        </Button>
        <Button
          variant="outline"
          onClick={() => exportCsv(exportRows(), "el-commercio-registrations")}
          disabled={filtered.length === 0}
        >
          <Download className="size-4" /> CSV
        </Button>
        <Button
          variant="outline"
          onClick={() => exportXlsx(exportRows(), "el-commercio-registrations")}
          disabled={filtered.length === 0}
        >
          <Download className="size-4" /> Excel
        </Button>
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead className="hidden md:table-cell">School</TableHead>
              <TableHead className="hidden lg:table-cell">Events</TableHead>
              <TableHead>Payment</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="py-12 text-center">
                  <Loader2 className="mx-auto size-5 animate-spin text-sky" />
                </TableCell>
              </TableRow>
            ) : filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-muted-foreground py-12 text-center">
                  No registrations match.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((r) => (
                <TableRow key={r.id} className="border-white/5">
                  <TableCell className="font-mono text-xs text-gold">
                    {r.registration_id}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-white">{r.name}</p>
                    <p className="text-muted-foreground text-xs md:hidden">{r.school}</p>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <p className="text-sm">{r.school}</p>
                    <p className="text-muted-foreground text-xs">{r.email}</p>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <div className="flex max-w-56 flex-wrap gap-1">
                      {eventTitles(r).length > 0 ? (
                        eventTitles(r).map((t) => (
                          <Badge
                            key={t}
                            variant="outline"
                            className="border-white/15 text-[0.6rem] text-silver"
                          >
                            {t}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground text-xs">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-mono text-[0.6rem] uppercase ${statusTone[r.payment_status]}`}
                    >
                      {r.payment_status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setEditing({ ...r })}
                      aria-label={`Edit ${r.name}`}
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-red-400 hover:text-red-300"
                      onClick={() => setDeleting(r)}
                      aria-label={`Delete ${r.name}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit {editing?.registration_id}</DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>Name</Label>
                <Input
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>School</Label>
                <Input
                  value={editing.school}
                  onChange={(e) => setEditing({ ...editing, school: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Payment status</Label>
                <Select
                  value={editing.payment_status}
                  onValueChange={(v) =>
                    setEditing({ ...editing, payment_status: v as Participant["payment_status"] })
                  }
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="verified">Verified</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={saveEdit} disabled={saving} className="bg-gold text-ink hover:bg-gold/90">
              {saving ? <Loader2 className="size-4 animate-spin" /> : "Save changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this registration?</AlertDialogTitle>
            <AlertDialogDescription>
              {deleting?.registration_id} · {deleting?.name} — this also removes
              their event registrations and payment record. This can&apos;t be
              undone.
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
