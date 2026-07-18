"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Download, ImageUp, QrCode, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ACCEPTED_IMAGE_TYPES,
  MAX_UPLOAD_BYTES,
} from "@/lib/constants";
import type { PaymentSettings } from "@/types/database";

/**
 * UPI payment step: shows the admin-uploaded QR image (downloadable),
 * captures the UPI transaction reference and an optional payment screenshot.
 * No gateway — verification is manual in the admin panel.
 */
export function PaymentStep({
  payment,
  total,
  upiReference,
  onUpiReferenceChange,
  onScreenshotChange,
}: {
  payment: PaymentSettings;
  total: number;
  upiReference: string;
  onUpiReferenceChange: (v: string) => void;
  onScreenshotChange: (file: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);

  const handleScreenshot = (file: File | undefined) => {
    if (!file) return;
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Use a JPG, PNG or WebP screenshot.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("Screenshot is over 5 MB.");
      return;
    }
    if (screenshotPreview) URL.revokeObjectURL(screenshotPreview);
    setScreenshotPreview(URL.createObjectURL(file));
    onScreenshotChange(file);
  };

  return (
    <div className="space-y-6">
      <div className="gradient-border rounded-2xl p-6 text-center">
        <p className="eyebrow mb-1">
          <span aria-hidden>▲ </span>Amount due
        </p>
        <p className="text-gradient-gold font-mono text-4xl font-bold tabular">
          ₹{total.toLocaleString("en-IN")}
        </p>
        <p className="text-muted-foreground mt-1 text-xs">
          {payment.payee_name}
          {payment.upi_id ? ` · ${payment.upi_id}` : ""}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        {payment.upi_qr_url ? (
          <>
            <div className="rounded-2xl bg-white p-4 shadow-premium">
              <Image
                src={payment.upi_qr_url}
                alt="UPI payment QR code"
                width={220}
                height={220}
                unoptimized
                className="h-52 w-52 object-contain"
              />
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-white/15 bg-white/5 hover:bg-white/10"
            >
              <a href={payment.upi_qr_url} download="el-commercio-upi-qr.png">
                <Download className="size-4" /> Download QR
              </a>
            </Button>
          </>
        ) : (
          <div className="glass-card flex h-52 w-52 flex-col items-center justify-center gap-3 rounded-2xl border-dashed">
            <QrCode className="text-muted-foreground size-10" aria-hidden />
            <p className="text-muted-foreground px-4 text-center text-xs">
              Payment QR will be published soon. Submit now and pay at the
              registration desk.
            </p>
          </div>
        )}
        <p className="text-muted-foreground max-w-sm text-center text-xs">
          {payment.instructions}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="upi_reference">UPI transaction reference</Label>
        <Input
          id="upi_reference"
          placeholder="e.g. 415023678912"
          value={upiReference}
          onChange={(e) => onUpiReferenceChange(e.target.value)}
          className="font-mono"
        />
        <p className="text-muted-foreground text-xs">
          Found in your UPI app under transaction details. Leave blank if
          paying at the desk.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Payment screenshot (optional)</Label>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          className="hidden"
          onChange={(e) => handleScreenshot(e.target.files?.[0])}
        />
        {screenshotPreview ? (
          <div className="relative inline-block">
            <Image
              src={screenshotPreview}
              alt="Payment screenshot preview"
              width={160}
              height={160}
              unoptimized
              className="h-40 w-auto rounded-xl border border-white/10 object-contain"
            />
            <button
              type="button"
              onClick={() => {
                setScreenshotPreview(null);
                onScreenshotChange(null);
              }}
              className="absolute -top-2 -right-2 rounded-full border border-white/10 bg-ink p-1.5 text-white transition-colors hover:bg-destructive"
              aria-label="Remove screenshot"
            >
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="glass-card hover:border-gold/40 flex w-full items-center justify-center gap-2 rounded-xl border-dashed py-4 text-sm text-muted-foreground transition-colors"
          >
            <ImageUp className="size-4" /> Attach payment screenshot
          </button>
        )}
      </div>
    </div>
  );
}
