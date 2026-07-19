"use client";
import { useState, useTransition } from "react";
import { Plus, Trash2, ShieldPlus } from "lucide-react";
import type { IceContact } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { addIceContactAction, removeIceContactAction } from "@/lib/account/actions";

const MAX = 3;
const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function IceContactsManager({ contacts }: { contacts: IceContact[] }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const atMax = contacts.length >= MAX;

  function add() {
    setError(null);
    if (name.trim().length < 1 || phone.trim().length < 1) { setError("Name and phone are required."); return; }
    startTransition(async () => {
      const res = await addIceContactAction({ name: name.trim(), phoneNumber: phone.trim(), email: email.trim() || undefined });
      if (res.ok) { setAdding(false); setName(""); setPhone(""); setEmail(""); }
      else setError(res.error); // surfaces the 409 max-3 message cleanly
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-ink">Emergency contacts</h2>
          <p className="text-sm text-muted">Up to {MAX} people we can reach if you need help. {contacts.length}/{MAX} added.</p>
        </div>
        {!adding && !atMax && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add</Button>}
      </div>

      {adding && (
        <Card className="space-y-2 p-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <input className={inputClass} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Contact name" />
            <input className={inputClass} inputMode="tel" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} aria-label="Contact phone" />
            <input className={inputClass} type="email" placeholder="Email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Contact email" />
          </div>
          {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" onClick={add} disabled={pending}>{pending ? "Adding…" : "Add contact"}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)} disabled={pending}>Cancel</Button>
          </div>
        </Card>
      )}

      {atMax && !adding && <p className="text-xs text-muted">You&apos;ve reached the maximum of {MAX} contacts. Remove one to add another.</p>}

      {contacts.length === 0 && !adding ? (
        <EmptyState icon={ShieldPlus} title="No emergency contacts" description="Add a trusted contact for peace of mind at gadarings." />
      ) : (
        <div className="space-y-2">
          {contacts.map((c) => <IceRow key={c.id} contact={c} />)}
        </div>
      )}
    </section>
  );
}

function IceRow({ contact }: { contact: IceContact }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{contact.name}</p>
        <p className="text-xs text-muted">{contact.phoneNumber}{contact.email ? ` · ${contact.email}` : ""}</p>
        {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <button
        onClick={() => { setError(null); startTransition(async () => { const r = await removeIceContactAction(contact.id); if (!r.ok) setError(r.error); }); }}
        disabled={pending}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
        aria-label={`Remove ${contact.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </Card>
  );
}
