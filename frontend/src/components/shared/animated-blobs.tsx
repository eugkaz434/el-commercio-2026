import { cn } from "@/lib/utils";

/**
 * Ambient background blobs. Pure CSS animation (GPU-friendly), sits behind
 * content — parent needs `relative`; blobs are pointer-transparent.
 */
export function AnimatedBlobs({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className
      )}
    >
      <div className="animate-blob absolute -top-32 -left-24 h-96 w-96 rounded-full bg-royal/40 blur-[120px]" />
      <div
        className="animate-blob absolute top-1/3 -right-32 h-[28rem] w-[28rem] rounded-full bg-blue/25 blur-[140px]"
        style={{ animationDelay: "-7s" }}
      />
      <div
        className="animate-blob absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-gold/10 blur-[110px]"
        style={{ animationDelay: "-14s" }}
      />
    </div>
  );
}
