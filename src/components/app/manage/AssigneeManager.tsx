"use client";
import { useState, useTransition } from "react";
import { Plus, Trash2, UserCog } from "lucide-react";
import type { Assignee, CreateAssigneeDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { addAssigneeAction, removeAssigneeAction } from "@/lib/manage/actions";

const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function AssigneeManager({ gadaringId, assignees }: { gadaringId: string; assignees: Assignee[] }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [userId, setUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function add() {
    setError(null);
    if (name.trim().length < 1 || role.trim().length < 1) { setError("Name and role are required."); return; }
    const dto: CreateAssigneeDto = { name: name.trim(), role: role.trim(), userId: userId.trim() || undefined };
    startTransition(async () => {
      const res = await addAssigneeAction(gadaringId, dto);
      if (res.ok) { setAdding(false); setName(""); setRole(""); setUserId(""); }
      else setError(res.error);
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">Team & assignees</h2>
        {!adding && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add person</Button>}
      </div>

      {adding && (
        <Card className="space-y-3 p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <input className={inputClass} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} aria-label="Assignee name" />
            <input className={inputClass} placeholder="Role (e.g. Check-in officer)" value={role} onChange={(e) => setRole(e.target.value)} aria-label="Assignee role" />
            <input className={inputClass} placeholder="User ID (optional)" value={userId} onChange={(e) => setUserId(e.target.value)} aria-label="User ID" />
          </div>
          {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" onClick={add} disabled={pending}>{pending ? "Adding…" : "Add person"}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)} disabled={pending}>Cancel</Button>
          </div>
        </Card>
      )}

      {assignees.length === 0 && !adding ? (
        <EmptyState icon={UserCog} title="No team members yet" description="Add people to help run check-in and logistics." />
      ) : (
        <div className="space-y-2">
          {assignees.map((a) => <AssigneeRow key={a.id} gadaringId={gadaringId} assignee={a} />)}
        </div>
      )}
    </section>
  );
}

function AssigneeRow({ gadaringId, assignee }: { gadaringId: string; assignee: Assignee }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hairline text-sm font-semibold text-muted">
        {assignee.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{assignee.name}</p>
        <p className="text-xs text-faint">{assignee.role}</p>
        {error && <p className="mt-1 text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <button
        onClick={() => { setError(null); startTransition(async () => { const res = await removeAssigneeAction(gadaringId, assignee.id); if (!res.ok) setError(res.error); }); }}
        disabled={pending}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
        aria-label={`Remove ${assignee.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </Card>
  );
}
