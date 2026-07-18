"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center px-4 text-center">
      <p className="font-mono text-sm tracking-[0.3em] text-gold uppercase">
        Trading halted
      </p>
      <h1 className="mt-4 font-display text-4xl font-bold text-white md:text-6xl">
        Something broke on our side
      </h1>
      <p className="text-muted-foreground mx-auto mt-4 max-w-sm text-sm">
        The error has been noted{error.digest ? ` (ref ${error.digest})` : ""}.
        Try again — if it keeps happening, tell the tech desk.
      </p>
      <Button
        onClick={reset}
        className="bg-gold text-ink hover:bg-gold/90 mt-8 font-semibold"
      >
        Try again
      </Button>
    </div>
  );
}
