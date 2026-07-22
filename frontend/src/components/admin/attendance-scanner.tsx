"use client";

import { useState } from "react";
import { CheckCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrScanner } from "@/components/verify/qr-scanner";

/**
 * Gate tool: scan (or type) a registration ID and mark every event
 * registration under it as attended, via the admin attendance API.
 */
export function AttendanceScanner() {
  const [manualId, setManualId] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ id: string; name: string; count: number }[]>([]);

  const mark = async (rawId: string) => {
    const id = rawId.trim().toUpperCase();
    if (!/^ELC26-[CP]-\d{4}$/.test(id)) {
      toast.error(`"${id}" is not a valid registration ID.`);
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Could not mark attendance.");

      setLog((prev) =>
        [{ id, name: json.name, count: json.count }, ...prev].slice(0, 12)
      );
      toast.success(`${json.name} marked present (${json.count} events).`);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not mark attendance."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="glass-card space-y-4 rounded-2xl p-5">
        <QrScanner onScan={mark} />
        <form
          onSubmit={(e) => {
            e.preventDefault();
            mark(manualId);
            setManualId("");
          }}
          className="flex gap-2"
        >
          <Input
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            placeholder="Or type: ELC26-P-1234"
            className="font-mono uppercase"
            aria-label="Registration ID for attendance"
          />
          <Button type="submit" disabled={busy} className="bg-blue hover:bg-blue/90 shrink-0">
            {busy ? <Loader2 className="size-4 animate-spin" /> : "Mark"}
          </Button>
        </form>
      </div>

      <div className="glass-card rounded-2xl p-5">
        <h3 className="mb-3 text-sm font-semibold text-white">Recent check-ins</h3>
        {log.length === 0 ? (
          <p className="text-muted-foreground py-10 text-center text-sm">
            Scans appear here as people check in.
          </p>
        ) : (
          <ul className="space-y-2">
            {log.map((entry, i) => (
              <li
                key={`${entry.id}-${i}`}
                className="flex items-center gap-3 rounded-lg border border-white/5 px-3 py-2"
              >
                <CheckCheck className="size-4 shrink-0 text-emerald-400" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm text-white">
                  {entry.name}
                </span>
                <span className="text-muted-foreground font-mono text-xs">{entry.id}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
