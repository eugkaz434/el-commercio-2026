import { cn } from "@/lib/utils";
import { Reveal } from "@/components/shared/motion";

/**
 * Standard section header: mono eyebrow with gold tick, display title,
 * optional subtitle. The ▲ tick is the fest's market motif.
 */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "center",
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "mb-12 max-w-2xl md:mb-16",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <p className="eyebrow mb-4">
        <span aria-hidden>▲ </span>
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance md:text-5xl">
        {title}
      </h2>
      {sub && (
        <p className="text-muted-foreground mt-4 text-base text-pretty md:text-lg">
          {sub}
        </p>
      )}
    </Reveal>
  );
}
