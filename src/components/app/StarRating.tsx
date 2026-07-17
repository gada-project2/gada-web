"use client";
import { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  onChange?: (value: number) => void; // omit for read-only display
  size?: "sm" | "md" | "lg";
  className?: string;
  /** Accessible label for the interactive group (e.g. "Overall rating"). */
  label?: string;
}

const SIZES = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-7 w-7" } as const;

/**
 * Five stars. With `onChange` it's an interactive radiogroup (click or arrow
 * keys); without it, a read-only display of `value` (rounds to the nearest star).
 */
export function StarRating({ value, onChange, size = "md", className, label }: StarRatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const interactive = typeof onChange === "function";
  const shown = hover ?? value;
  const cls = SIZES[size];

  if (!interactive) {
    const rounded = Math.round(value);
    return (
      <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value.toFixed(1)} out of 5`} role="img">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star
            key={n}
            className={cn(cls, n <= rounded ? "fill-invited text-invited" : "fill-none text-hairline-strong")}
            aria-hidden
          />
        ))}
      </span>
    );
  }

  return (
    <div
      className={cn("inline-flex items-center gap-1", className)}
      role="radiogroup"
      aria-label={label ?? "Rating"}
      onMouseLeave={() => setHover(null)}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          onClick={() => onChange!(n)}
          onMouseEnter={() => setHover(n)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); onChange!(Math.min(5, value + 1)); }
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); onChange!(Math.max(1, value - 1)); }
          }}
          className="rounded outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <Star className={cn(cls, n <= shown ? "fill-invited text-invited" : "fill-none text-hairline-strong")} aria-hidden />
        </button>
      ))}
    </div>
  );
}
