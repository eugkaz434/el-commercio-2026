"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, ExternalLink, Loader2, RefreshCw, Search, X } from "lucide-react";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { createClient } from "@/lib/supabase/client";
import { useDebounce } from "@/hooks/use-debounce";
import type { Payment } from "@/types/database";

const statusTone: Record<string, string> = {
  verified: "border-emerald-400/40 text-emerald-300",
  pending: "border-gold/40 text-gold",
  rejected: "border-red-400/40 text-red-300",
};

export function PaymentsManager() {
  const [rows, setRows] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const debounced = useDebounce(query, 250);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await createClient()
      .from("payments")
      .select("*, participants(*)")
      .order("created_at", { ascending: false });
    if (error) toast.error("Could not load payments.");
    setRows((data as Payment[]) ?? []);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const q = debounced.trim().toLowerCase();
    return rows.filter((p) => {
      const matchesStatus = status === "all" || p.status === status;
      const matchesQuery =
        q === "" ||
        [
          p.participants?.name,
          p.participants?.registration_id,
          p.upi_reference,
          p.participants?.school,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [rows, debounced, status]);

  const totals = useMemo(() => {
    const verified = rows.filter((p) => p.status === "verified");
    const pending = rows.filter((p) => p.status === "pending");
    return {
      verified: verified.reduce((s, p) => s + Number(p.amount), 0),
      verifiedCount: verified.length,
      pending: pending.reduce((s, p) => s + Number(p.amount), 0),
      pendingCount: pending.length,
    };
  }, [rows]);

  const setPaymentStatus = async (p: Payment, next: "verified" | "rejected") => {
    const supabase = createClient();
    const { error } = await supabase
      .from("payments")
      .update({
        status: next,
        verified_at: next === "verified" ? new Date().toISOString() : null,
      })
      .eq("id", p.id);
    if (error) {
      toast.error("Update failed.");
      return;
    }
    // Keep the participant's overall payment_status in sync.
    await supabase
      .from("participants")
      .update({ payment_status: next })
      .eq("id", p.participant_id);
    toast.success(
      next === "verified"
        ? `Verified ₹${p.amount} from ${p.participants?.name ?? "participant"}.`
        : "Payment rejected."
    );
    load();
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="gradient-border rounded-2xl p-5">
          <p className="text-muted-foreground font-mono text-[0.65rem] tracking-widest uppercase">
            Verified revenue
          </p>
          <p className="mt-2 font-mono text-3xl font-semibold text-emerald-300 tabular">
            ₹{totals.verified.toLocaleString("en-IN")}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {totals.verifiedCount} payments
          </p>
        </div>
        <div className="glass-card rounded-2xl p-5">
          <p className="text-muted-foreground font-mono text-[0.65rem] tracking-widest uppercase">
            Awaiting verification
          </p>
          <p className="text-gold mt-2 font-mono text-3xl font-semibold tabular">
            ₹{totals.pending.toLocaleString("en-IN")}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {totals.pendingCount} payments
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, ID, UPI reference…"
            className="pl-9"
            aria-label="Search payments"
          />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-36">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <Button variant="outline" size="icon" onClick={load} aria-label="Refresh">
          <RefreshCw className="size-4" />
        </Button>
      </div>

      <div className="glass-card overflow-x-auto rounded-2xl">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead>Participant</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead className="hidden md:table-cell">UPI reference</TableHead>
              <TableHead className="hidden lg:table-cell">Proof</TableHead>
              <TableHead>Status</TableHead>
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
                  No payments match.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((p) => (
                <TableRow key={p.id} className="border-white/5">
                  <TableCell>
                    <p className="font-medium text-white">{p.participants?.name}</p>
                    <p className="text-muted-foreground font-mono text-xs">
                      {p.participants?.registration_id}
                    </p>
                  </TableCell>
                  <TableCell className="font-mono font-semibold text-white tabular">
                    ₹{Number(p.amount).toLocaleString("en-IN")}
                  </TableCell>
                  <TableCell className="hidden font-mono text-xs md:table-cell">
                    {p.upi_reference || "—"}
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {p.screenshot_url ? (
                      <a
                        href={p.screenshot_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sky inline-flex items-center gap-1 text-xs hover:underline"
                      >
                        Screenshot <ExternalLink className="size-3" />
                      </a>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={`font-mono text-[0.6rem] uppercase ${statusTone[p.status]}`}
                    >
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right whitespace-nowrap">
                    {p.status !== "verified" && (
                      <Button
                        size="sm"
                        className="mr-1 bg-emerald-600 text-white hover:bg-emerald-500"
                        onClick={() => setPaymentStatus(p, "verified")}
                      >
                        <Check className="size-3.5" /> Verify
                      </Button>
                    )}
                    {p.status !== "rejected" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-400/30 text-red-300 hover:bg-red-500/10"
                        onClick={() => setPaymentStatus(p, "rejected")}
                      >
                        <X className="size-3.5" />
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
