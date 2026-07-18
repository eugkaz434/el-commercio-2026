"use client";

import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Shared success screen for both registration flows. The QR encodes the
 * registration ID — scanned at the gate by /verify.
 */
export function Confirmation({
  registrationId,
  name,
  detail,
  note,
}: {
  registrationId: string;
  name: string;
  detail: string;
  note?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-md"
    >
      <div className="gradient-border shadow-premium rounded-3xl p-8 text-center print:border print:border-black print:shadow-none">
        <CheckCircle2 className="mx-auto size-12 text-emerald-400" aria-hidden />
        <h2 className="mt-4 font-display text-2xl font-bold text-white print:text-black">
          You&apos;re on the floor
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">{detail}</p>

        <div className="mt-6 rounded-2xl border border-dashed border-gold/40 bg-ink/60 p-6 print:bg-white">
          <p className="text-muted-foreground font-mono text-[0.65rem] tracking-[0.25em] uppercase">
            Registration ID
          </p>
          <p className="text-gradient-gold mt-1 font-mono text-2xl font-bold tracking-wider print:text-black">
            {registrationId}
          </p>
          <div className="mt-4 flex justify-center rounded-xl bg-white p-4">
            <QRCodeSVG value={registrationId} size={140} level="M" />
          </div>
          <p className="mt-3 font-medium text-white print:text-black">{name}</p>
        </div>

        {note && (
          <p className="mt-4 rounded-lg border border-sky/20 bg-sky/5 p-3 text-xs text-sky">
            {note}
          </p>
        )}

        <p className="text-muted-foreground mt-4 text-xs">
          Save this screen — the QR is your entry pass and attendance token.
        </p>

        <Button
          onClick={() => window.print()}
          variant="outline"
          className="mt-5 border-white/15 bg-white/5 hover:bg-white/10 print:hidden"
        >
          <Printer className="size-4" /> Print / save as PDF
        </Button>
      </div>
    </motion.div>
  );
}
