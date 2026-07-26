"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  compact?: boolean;
};

const logoSources = ["/logo.png", "/logo.webp", "/logo.jpg", "/logo.svg"];

export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);
  const [imageError, setImageError] = useState(false);

  const handleImageError = () => {
    if (currentSourceIndex < logoSources.length - 1) {
      setCurrentSourceIndex((prev) => prev + 1);
      return;
    }

    setImageError(true);
  };

  return (
    <div className={cn("flex items-center", className)}>
      {!imageError ? (
        <Image
          src={logoSources[currentSourceIndex]}
          alt="EL COMERCIO logo"
          width={140}
          height={48}
          priority
          className="h-9 w-auto object-contain"
          onError={handleImageError}
        />
      ) : (
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-lg font-bold tracking-tight text-white">
            EL<span className="text-gradient-gold"> COMMERCIO</span>
          </span>
          {!compact && (
            <span className="text-muted-foreground font-mono text-xs">’26</span>
          )}
        </div>
      )}
    </div>
  );
}
