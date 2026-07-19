"use client";
import { useState, useTransition } from "react";
import { Repeat } from "lucide-react";
import type { GadaringStatus } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { publishAction, cancelAction, repeatAction } from "@/lib/manage/actions";

export function ManageActions({ id, status }: { id: string; status: GadaringStatus }) {
  const canPublish = status === "DRAFT";
  const canCancel = status !== "CANCELLED" && status !== "COMPLETED";

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canPublish && (
        <ConfirmButton label="Publish" confirmLabel="Publish now" onConfirm={() => publishAction(id)} />
      )}
      {canCancel && (
        <ConfirmButton label="Cancel gadaring" variant="secondary" confirmLabel="Yes, cancel" onConfirm={() => cancelAction(id)} />
      )}
      <RepeatControl id={id} />
    </div>
  );
}

function RepeatControl({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function go() {
    setError(null);
    if (!start || !end) { setError("Pick both dates."); return; }
    if (new Date(end) <= new Date(start)) { setError("End must be after start."); return; }
    startTransition(async () => {
      // Redirects to the new draft on success; only returns on failure.
      const res = await repeatAction(id, new Date(start).toISOString(), new Date(end).toISOString());
      if (res && !res.ok) setError(res.error);
    });
  }

  if (!open) {
    return <Button variant="secondary" size="sm" onClick={() => setOpen(true)}><Repeat className="h-4 w-4" /> Repeat</Button>;
  }

  return (
    <div className="w-full space-y-2 rounded-[12px] border border-hairline-strong p-3">
      <p className="text-sm font-medium text-ink">Repeat with new dates</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} className="h-10 rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30" aria-label="New start" />
        <input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} className="h-10 rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30" aria-label="New end" />
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={go} disabled={pending}>{pending ? "Creating…" : "Create copy"}</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
      </div>
    </div>
  );
}
