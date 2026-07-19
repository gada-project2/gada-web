"use client";
import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { VolunteerRole, CreateVolunteerRoleDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { initConfigAction, createRoleAction, deleteRoleAction } from "@/lib/volunteers/actions";

const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function VolunteerRoleManager({ gadaringId, roles }: { gadaringId: string; roles: VolunteerRole[] }) {
  const [adding, setAdding] = useState(false);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">Roles</h2>
        {!adding && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add role</Button>}
      </div>

      {roles.length === 0 && !adding && (
        <EmptyState
          title="No volunteer roles yet"
          description="Initialise volunteering for this gadaring, then add the roles you're recruiting for."
          action={<InitButton gadaringId={gadaringId} />}
        />
      )}

      {adding && <RoleForm gadaringId={gadaringId} onDone={() => setAdding(false)} />}

      {roles.length > 0 && (
        <div className="space-y-2">
          {roles.map((r) => <RoleRow key={r.id} gadaringId={gadaringId} role={r} />)}
        </div>
      )}
    </section>
  );
}

function InitButton({ gadaringId }: { gadaringId: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-1">
      <Button size="sm" onClick={() => { setError(null); startTransition(async () => { const r = await initConfigAction(gadaringId); if (!r.ok) setError(r.error); }); }} disabled={pending}>
        {pending ? "Setting up…" : "Initialise volunteering"}
      </Button>
      {error && <span className="text-xs text-coral-ink" role="alert">{error}</span>}
    </div>
  );
}

function RoleForm({ gadaringId, onDone }: { gadaringId: string; onDone: () => void }) {
  const [roleName, setRoleName] = useState("");
  const [numberNeeded, setNumberNeeded] = useState("1");
  const [skills, setSkills] = useState("");
  const [benefits, setBenefits] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    if (roleName.trim().length < 1) { setError("Name the role."); return; }
    const dto: CreateVolunteerRoleDto = {
      roleName: roleName.trim(),
      numberNeeded: Number(numberNeeded) || 1,
      skillsRequired: skills.split(",").map((s) => s.trim()).filter(Boolean),
      benefits: benefits.trim() || undefined,
    };
    startTransition(async () => {
      const r = await createRoleAction(gadaringId, dto);
      if (r.ok) onDone();
      else setError(r.error);
    });
  }

  return (
    <Card className="space-y-3 p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <input className={inputClass} placeholder="Role name (e.g. Usher)" value={roleName} onChange={(e) => setRoleName(e.target.value)} aria-label="Role name" />
        <input className={inputClass} inputMode="numeric" placeholder="Number needed" value={numberNeeded} onChange={(e) => setNumberNeeded(e.target.value)} aria-label="Number needed" />
        <input className={inputClass} placeholder="Skills (comma-separated)" value={skills} onChange={(e) => setSkills(e.target.value)} aria-label="Skills required" />
        <input className={inputClass} placeholder="Benefits (optional)" value={benefits} onChange={(e) => setBenefits(e.target.value)} aria-label="Benefits" />
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={pending}>{pending ? "Adding…" : "Add role"}</Button>
        <Button size="sm" variant="ghost" onClick={onDone} disabled={pending}>Cancel</Button>
      </div>
    </Card>
  );
}

function RoleRow({ gadaringId, role }: { gadaringId: string; role: VolunteerRole }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <h3 className="font-semibold text-ink">{role.roleName}</h3>
        <p className="text-sm text-muted">{role.numberNeeded} needed{role.skillsRequired?.length ? ` · ${role.skillsRequired.join(", ")}` : ""}</p>
        {error && <p className="mt-1 text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <button
        onClick={() => { setError(null); startTransition(async () => { const r = await deleteRoleAction(gadaringId, role.id); if (!r.ok) setError(r.error); }); }}
        disabled={pending}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
        aria-label={`Delete ${role.roleName}`}
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </Card>
  );
}
