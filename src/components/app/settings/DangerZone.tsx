"use client";
import { useState, useTransition } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { deleteAccountAction } from "@/lib/account/actions";

const CONFIRM_WORD = "DELETE";

export function DangerZone() {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function confirmDelete() {
    if (typed !== CONFIRM_WORD) return;
    setError(null);
    startTransition(async () => {
      // On success this clears the session and redirects to "/".
      const res = await deleteAccountAction();
      if (res && !res.ok) setError(res.error);
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-coral-ink">Danger zone</h2>
      <div className="space-y-3 rounded-lg border border-coral/40 bg-coral-tint/40 p-5">
        <div className="flex items-start gap-3">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-coral-ink" aria-hidden />
          <div>
            <p className="font-medium text-ink">Delete account</p>
            <p className="text-sm text-muted">
              This is <strong>irreversible</strong>. Your account is deactivated and your personal data is
              permanently wiped. Tickets and history tied to your account are lost.
            </p>
          </div>
        </div>

        {!open ? (
          <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>Delete my account</Button>
        ) : (
          <div className="space-y-2">
            <label htmlFor="confirm-delete" className="block text-sm text-ink">
              Type <span className="font-mono font-semibold">{CONFIRM_WORD}</span> to confirm:
            </label>
            <input
              id="confirm-delete"
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
              autoComplete="off"
              className="h-10 w-full max-w-xs rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-coral focus-visible:ring-2 focus-visible:ring-coral/30"
            />
            {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
            <div className="flex gap-2">
              <button
                onClick={confirmDelete}
                disabled={typed !== CONFIRM_WORD || pending}
                className="inline-flex h-9 items-center justify-center rounded-[11px] bg-coral px-4 text-sm font-medium text-white outline-none transition-colors hover:bg-coral-ink focus-visible:ring-2 focus-visible:ring-coral/50 disabled:opacity-50 disabled:pointer-events-none"
              >
                {pending ? "Deleting…" : "Permanently delete"}
              </button>
              <Button variant="ghost" size="sm" onClick={() => { setOpen(false); setTyped(""); }} disabled={pending}>Cancel</Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
