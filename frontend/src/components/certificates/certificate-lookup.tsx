"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Award, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { downloadCertificatePdf } from "@/lib/certificate-pdf";

type CertData = {
  registration_id: string;
  name: string;
  detail: string;
  events: string[];
};

export function CertificateLookup() {
  const [id, setId] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<CertData | null>(null);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setData(null);
    try {
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registration_id: id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Lookup failed");
      setData(json);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Lookup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl">
      <form onSubmit={lookup} className="glass-card space-y-4 rounded-3xl p-6 sm:p-8">
        <div className="space-y-2">
          <Label htmlFor="cert-id">Registration ID</Label>
          <div className="flex gap-2">
            <Input
              id="cert-id"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="ELC26-P-1234"
              className="font-mono uppercase"
            />
            <Button
              type="submit"
              disabled={loading || !id.trim()}
              className="bg-blue hover:bg-blue/90 shrink-0"
            >
              {loading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Find"
              )}
            </Button>
          </div>
          <p className="text-muted-foreground text-xs">
            The ID from your registration receipt. Participants need a verified
            payment; committee members need an approved registration.
          </p>
        </div>
      </form>

      {data && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="gradient-border mt-6 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex items-center gap-3">
            <Award className="size-8 text-gold" aria-hidden />
            <div>
              <p className="font-display text-lg font-bold text-white">{data.name}</p>
              <p className="text-muted-foreground text-sm">{data.detail}</p>
            </div>
          </div>
          <ul className="mt-5 space-y-2.5 border-t border-white/5 pt-5">
            {data.events.map((eventTitle) => (
              <li
                key={eventTitle}
                className="flex items-center justify-between gap-3"
              >
                <span className="text-sm text-silver">{eventTitle}</span>
                <Button
                  size="sm"
                  variant="outline"
                  className="border-gold/30 text-gold hover:bg-gold/10"
                  onClick={() =>
                    downloadCertificatePdf({
                      name: data.name,
                      detail: data.detail,
                      eventTitle,
                      certType: "participation",
                      registrationId: data.registration_id,
                    })
                  }
                >
                  <Download className="size-3.5" /> PDF
                </Button>
              </li>
            ))}
          </ul>
        </motion.div>
      )}
    </div>
  );
}
