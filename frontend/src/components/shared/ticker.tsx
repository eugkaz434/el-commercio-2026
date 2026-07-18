import { cn } from "@/lib/utils";

/**
 * Signature element: a stock-ticker marquee of event names with gold deltas.
 * Content is duplicated once so the CSS loop is seamless.
 */
export function Ticker({
  items,
  className,
}: {
  items: { label: string; meta: string }[];
  className?: string;
}) {
  const strip = (keyPrefix: string) => (
    <div className="flex shrink-0 items-center" aria-hidden={keyPrefix === "b"}>
      {items.map((item, i) => (
        <span
          key={`${keyPrefix}-${i}`}
          className="flex items-center gap-2 px-6 font-mono text-xs tracking-wider whitespace-nowrap uppercase"
        >
          <span className="text-gold" aria-hidden>
            ▲
          </span>
          <span className="text-silver">{item.label}</span>
          <span className="text-muted-foreground">{item.meta}</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "ticker-mask overflow-hidden border-y border-white/5 bg-surface/60 py-3",
        className
      )}
    >
      <div className="ticker-track">
        {strip("a")}
        {strip("b")}
      </div>
    </div>
  );
}
