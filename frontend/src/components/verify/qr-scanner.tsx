"use client";

import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Camera QR scanner: draws video frames to a canvas and decodes with jsQR.
 * Calls onScan once per detected code (parent decides what to do next).
 */
export function QrScanner({ onScan }: { onScan: (text: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const lastRef = useRef<string>("");
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setActive(false);
  };

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setActive(true);

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { willReadFrequently: true });

      const scan = () => {
        const video = videoRef.current;
        if (video && ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, canvas.width, canvas.height, {
            inversionAttempts: "dontInvert",
          });
          if (code?.data && code.data !== lastRef.current) {
            lastRef.current = code.data;
            onScan(code.data);
          }
        }
        rafRef.current = requestAnimationFrame(scan);
      };
      rafRef.current = requestAnimationFrame(scan);
    } catch {
      setError(
        "Camera unavailable. Allow camera access, or type the ID below instead."
      );
    }
  };

  useEffect(() => stop, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="gradient-border relative aspect-square w-full max-w-xs overflow-hidden rounded-2xl">
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          ref={videoRef}
          className="h-full w-full object-cover"
          playsInline
          muted
        />
        {!active && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-surface">
            <Camera className="text-muted-foreground size-8" aria-hidden />
            <p className="text-muted-foreground px-8 text-center text-sm">
              {error ?? "Point the camera at a registration QR"}
            </p>
          </div>
        )}
        {active && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-8 rounded-xl border-2 border-gold/60"
          />
        )}
      </div>

      <Button
        type="button"
        onClick={active ? stop : start}
        variant={active ? "outline" : "default"}
        className={
          active
            ? "border-white/15 bg-white/5 hover:bg-white/10"
            : "bg-blue hover:bg-blue/90"
        }
      >
        {active ? (
          <>
            <CameraOff className="size-4" /> Stop camera
          </>
        ) : (
          <>
            <Camera className="size-4" /> Start scanning
          </>
        )}
      </Button>
    </div>
  );
}
