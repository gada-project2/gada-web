"use client";
import { useState, useTransition } from "react";
import { Plus, Trash2, Pencil } from "lucide-react";
import type { TicketTier, TicketType, CreateTicketDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { createTierAction, updateTierAction, deleteTierAction } from "@/lib/manage/actions";
import { formatNaira } from "@/lib/utils";

const TYPES: TicketType[] = ["GENERAL", "STANDARD", "VIP", "VVIP", "TABLE", "SINGLE", "GROUP", "FREE"];
const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

type Draft = { name: string; type: TicketType; priceNaira: string; quantity: string };
const emptyDraft: Draft = { name: "", type: "GENERAL", priceNaira: "", quantity: "" };

function toDto(d: Draft): CreateTicketDto {
  return {
    name: d.name.trim(),
    type: d.type,
    priceKobo: Math.round((Number(d.priceNaira) || 0) * 100),
    quantity: d.quantity.trim() ? Number(d.quantity) : undefined,
  };
}

export function TierManager({ gadaringId, tiers }: { gadaringId: string; tiers: TicketTier[] }) {
  const [adding, setAdding] = useState(false);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">Ticket tiers</h2>
        {!adding && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add tier</Button>}
      </div>

      {adding && (
        <TierForm
          submitLabel="Add tier"
          onCancel={() => setAdding(false)}
          onSubmit={async (draft) => {
            const res = await createTierAction(gadaringId, toDto(draft));
            if (res.ok) setAdding(false);
            return res;
          }}
        />
      )}

      {tiers.length === 0 && !adding ? (
        <EmptyState title="No ticket tiers yet" description="Add at least one tier so people can get tickets." />
      ) : (
        <div className="space-y-2">
          {tiers.map((t) => <TierRow key={t.id} gadaringId={gadaringId} tier={t} />)}
        </div>
      )}
    </section>
  );
}

function TierRow({ gadaringId, tier }: { gadaringId: string; tier: TicketTier }) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (editing) {
    return (
      <TierForm
        submitLabel="Save"
        initial={{ name: tier.name, type: tier.type, priceNaira: String(tier.priceKobo / 100), quantity: tier.quantity ? String(tier.quantity) : "" }}
        onCancel={() => setEditing(false)}
        onSubmit={async (draft) => {
          const res = await updateTierAction(gadaringId, tier.id, toDto(draft));
          if (res.ok) setEditing(false);
          return res;
        }}
      />
    );
  }

  return (
    <Card className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-ink">{tier.name}</h3>
          <Pill tone="neutral">{tier.type}</Pill>
        </div>
        <p className="text-sm text-muted">
          {tier.priceKobo === 0 ? "Free" : formatNaira(tier.priceKobo)}
          {tier.quantity ? ` · ${tier.quantity} available` : ""}
        </p>
        {error && <p className="mt-1 text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <button onClick={() => setEditing(true)} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-hairline/60 hover:text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40" aria-label={`Edit ${tier.name}`}>
          <Pencil className="h-4 w-4" />
        </button>
        <button
          onClick={() => { setError(null); startTransition(async () => { const res = await deleteTierAction(gadaringId, tier.id); if (!res.ok) setError(res.error); }); }}
          disabled={pending}
          className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
          aria-label={`Delete ${tier.name}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}

function TierForm({
  initial = emptyDraft, submitLabel, onSubmit, onCancel,
}: {
  initial?: Draft; submitLabel: string; onSubmit: (d: Draft) => Promise<{ ok: boolean; error?: string }>; onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    if (draft.name.trim().length < 1) { setError("Name your tier."); return; }
    startTransition(async () => {
      const res = await onSubmit(draft);
      if (!res.ok) setError(res.error ?? "Couldn't save.");
    });
  }

  return (
    <Card className="space-y-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={inputClass} placeholder="Tier name" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} aria-label="Tier name" />
        <select className={inputClass} value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as TicketType })} aria-label="Tier type">
          {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input className={inputClass} inputMode="numeric" placeholder="Price (₦) — 0 for free" value={draft.priceNaira} onChange={(e) => setDraft({ ...draft, priceNaira: e.target.value })} aria-label="Price in naira" />
        <input className={inputClass} inputMode="numeric" placeholder="Quantity (optional)" value={draft.quantity} onChange={(e) => setDraft({ ...draft, quantity: e.target.value })} aria-label="Quantity" />
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={pending}>{pending ? "Saving…" : submitLabel}</Button>
        <Button size="sm" variant="ghost" onClick={onCancel} disabled={pending}>Cancel</Button>
      </div>
    </Card>
  );
}
