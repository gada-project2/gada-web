"use client";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function ManageDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // Surface the real error — a swallowed render crash cost real diagnostic
  // time. Always log; show the detail inline in development.
  useEffect(() => {
    console.error("[ManageDetailError]", error);
  }, [error]);

  return (
    <div className="space-y-4">
      <EmptyState
        icon={TriangleAlert}
        title="Couldn't load this gadaring"
        description="Something went wrong, or you may not have access to manage it."
        action={<Button variant="secondary" size="sm" onClick={reset}>Try again</Button>}
      />
      {process.env.NODE_ENV === "development" && (
        <pre className="mx-auto max-w-lg overflow-auto rounded-[12px] bg-coral-tint p-3 text-left text-xs text-coral-ink">
          {error.message}
          {error.stack ? `\n\n${error.stack}` : ""}
        </pre>
      )}
    </div>
  );
}
