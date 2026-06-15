"use client";
import { useState } from "react";
import { useCooldown } from "./use-cooldown";
import type { ActionResult } from "@/lib/api/types";

/** "Resend code" control with a cooldown timer. `onResend` re-requests the OTP. */
export function OtpResend({ onResend, initial = 45 }: { onResend: () => Promise<ActionResult>; initial?: number }) {
  const cooldown = useCooldown(initial);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function handle() {
    setBusy(true);
    setNote(null);
    const res = await onResend();
    setBusy(false);
    if (res.ok) {
      cooldown.start(initial);
      setNote("A new code is on its way.");
    } else {
      setNote(res.error);
    }
  }

  return (
    <div className="text-center text-sm text-muted">
      <button
        type="button"
        onClick={handle}
        disabled={cooldown.active || busy}
        className="font-medium text-brand-ink underline-offset-2 hover:underline disabled:text-faint disabled:no-underline outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
      >
        {cooldown.active ? `Resend code in ${cooldown.seconds}s` : busy ? "Sending…" : "Resend code"}
      </button>
      {note && <p className="mt-1 text-xs">{note}</p>}
    </div>
  );
}
