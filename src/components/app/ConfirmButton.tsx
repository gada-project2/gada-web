"use client";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";

type Variant = "primary" | "secondary" | "ghost";

/** A button that reveals an inline "Confirm? yes / no" before running the action. */
export function ConfirmButton({
  label, confirmLabel = "Confirm", pendingLabel = "Working…", variant = "primary", disabled, onConfirm,
}: {
  label: string;
  confirmLabel?: string;
  pendingLabel?: string;
  variant?: Variant;
  disabled?: boolean;
  onConfirm: () => Promise<{ ok: boolean; error?: string } | void>;
}) {
  const [armed, setArmed] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run() {
    setError(null);
    startTransition(async () => {
      const res = await onConfirm();
      if (res && !res.ok) { setError(res.error ?? "Something went wrong."); setArmed(false); }
      // On success the parent revalidates (or the action redirects).
    });
  }

  if (armed) {
    return (
      <span className="inline-flex items-center gap-2">
        <span className="text-sm text-muted">Are you sure?</span>
        <Button size="sm" variant={variant} onClick={run} disabled={pending}>
          {pending ? pendingLabel : confirmLabel}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setArmed(false)} disabled={pending}>Cancel</Button>
      </span>
    );
  }

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button size="sm" variant={variant} onClick={() => setArmed(true)} disabled={disabled}>{label}</Button>
      {error && <span className="text-xs text-coral-ink" role="alert">{error}</span>}
    </span>
  );
}
