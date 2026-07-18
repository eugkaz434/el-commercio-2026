import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AnimatedBlobs } from "@/components/shared/animated-blobs";

export default function NotFound() {
  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-4 text-center">
      <AnimatedBlobs className="opacity-50" />
      <div className="relative z-10">
        <p className="font-mono text-sm tracking-[0.3em] text-gold uppercase">
          Error 404
        </p>
        <h1 className="text-gradient-silver mt-4 font-display text-7xl font-bold md:text-9xl">
          Delisted
        </h1>
        <p className="text-muted-foreground mx-auto mt-4 max-w-sm">
          This page isn&apos;t trading on our exchange. It may have moved or
          never existed.
        </p>
        <Button
          asChild
          className="bg-gold text-ink hover:bg-gold/90 mt-8 font-semibold"
        >
          <Link href="/">Back to the floor</Link>
        </Button>
      </div>
    </div>
  );
}
