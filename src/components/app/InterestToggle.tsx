"use client";
import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { setInterestAction } from "@/lib/interest/actions";
import { cn } from "@/lib/utils";

/**
 * "Interested" toggle + live count. Only shown to viewers who aren't already
 * going (Going is derived from a ticket and rendered separately, not here).
 */
export function InterestToggle({
  gadaringId,
  initialInterested,
  initialCount,
}: {
  gadaringId: string;
  initialInterested: boolean;
  initialCount: number;
}) {
  const [interested, setInterested] = useState(initialInterested);
  const [count, setCount] = useState(initialCount);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggle() {
    setError(null);
    startTransition(async () => {
      const res = await setInterestAction(gadaringId, !interested);
      if (res.ok) {
        setInterested(res.interested);
        setCount(res.interestedCount);
      } else {
        setError(res.error);
      }
    });
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={toggle}
          disabled={pending}
          aria-pressed={interested}
          className={cn(
            "inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50",
            interested
              ? "border-brand bg-brand-tint text-brand-ink"
              : "border-hairline-strong bg-surface text-ink hover:bg-hairline/50",
          )}
        >
          <Star className={cn("h-4 w-4", interested && "fill-brand-ink")} aria-hidden />
          {interested ? "Interested" : "I'm interested"}
        </button>
        <span className="text-sm text-muted">{count.toLocaleString()} interested</span>
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
    </div>
  );
}
