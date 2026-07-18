"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, CircleAlert, Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrScanner } from "@/components/verify/qr-scanner";
import { Badge } from "@/components/ui/badge";

type VerifyResult = {
  valid: boolean;
  type?: "committee" | "participant";
  registration_id?: string;
  name?: string;
  detail?: string;
  status?: string;
  events?: { title: string; attended: boolean }[];
  error?: string;
};

const statusTone: Record<string, string> = {
  approved: "border-emerald-400/40 text-emerald-300",
  verified: "border-emerald-400/40 text-emerald-300",
  pending: "border-gold/40 text-gold",
  rejected: "border-red-400/40 text-red-300",
};

export function VerifyPanel() {
  const [manualId, setManualId] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerifyResult | null>(null);

  const lookup = async (id: string) => {
    const clean = id.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(`/api/verify?id=${encodeURIComponent(clean)}`);
      const json = (await res.json()) as VerifyResult;
      setResult(json);
    } catch {
      setResult({ valid: false, error: "Lookup failed. Check your connection." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-8 lg:grid-cols-2">
      <div className="space-y-6">
        <QrScanner onScan={lookup} />

        <form
          onSubmit={(e) => {
            e.preventDefault();
            lookup(manualId);
          }}
          className="flex gap-2"
        >
          <Input
            value={manualId}
            onChange={(e) => setManualId(e.target.value)}
            placeholder="Or type: ELC26-P-1234"
            className="glass-card border-white/10 font-mono uppercase"
            aria-label="Registration ID"
          />
          <Button type="submit" disabled={loading} className="bg-blue hover:bg-blue/90">
            {loading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Search className="size-4" />
            )}
            <span className="sr-only">Look up</span>
          </Button>
        </form>
      </div>

      <div>
        <AnimatePresence mode="wait">
          {result ? (
            <motion.div
              key={result.registration_id ?? "error"}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className={
                result.valid
                  ? "gradient-border rounded-2xl p-6"
                  : "glass-card rounded-2xl border-red-400/30 p-6"
              }
            >
              {result.valid ? (
                <>
                  <div className="flex items-center gap-3">
                    <BadgeCheck className="size-8 text-emerald-400" aria-hidden />
                    <div>
                      <p className="font-mono text-sm text-gold">{result.registration_id}</p>
                      <p className="font-display text-xl font-bold text-white">{result.name}</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground mt-2 text-sm">{result.detail}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[0.65rem] uppercase">
                      {result.type}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`font-mono text-[0.65rem] uppercase ${statusTone[result.status ?? ""] ?? ""}`}
                    >
                      {result.type === "participant" ? `payment ${result.status}` : result.status}
                    </Badge>
                  </div>
                  {result.events && result.events.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-white/5 pt-4">
                      {result.events.map((e) => (
                        <li key={e.title} className="flex items-center justify-between text-sm">
                          <span className="text-silver">{e.title}</span>
                          <span
                            className={`font-mono text-[0.65rem] uppercase ${e.attended ? "text-emerald-300" : "text-muted-foreground"}`}
                          >
                            {e.attended ? "attended" : "registered"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              ) : (
                <div className="flex items-start gap-3">
                  <CircleAlert className="size-6 shrink-0 text-red-400" aria-hidden />
                  <div>
                    <p className="font-semibold text-white">Not verified</p>
                    <p className="text-muted-foreground mt-1 text-sm">{result.error}</p>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card flex h-full min-h-48 items-center justify-center rounded-2xl p-8"
            >
              <p className="text-muted-foreground text-center text-sm">
                Scan a pass or enter an ID — the verdict shows here.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
