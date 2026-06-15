"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { createCircleAction } from "@/lib/circles/actions";

const PERMS = [
  { key: "membersCanSend", label: "Members can send messages", def: true },
  { key: "membersCanViewDetails", label: "Members can view details", def: true },
  { key: "membersCanInvite", label: "Members can invite others", def: false },
  { key: "convenerApproveMembers", label: "Approve new members", def: false },
] as const;

export function CreateCircle() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [memberIds, setMemberIds] = useState("");
  const [perms, setPerms] = useState<Record<string, boolean>>(
    Object.fromEntries(PERMS.map((p) => [p.key, p.def])),
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    if (name.trim().length < 1) { setError("Name your circle."); return; }
    startTransition(async () => {
      const res = await createCircleAction({
        name: name.trim(),
        memberIds: memberIds.split(",").map((s) => s.trim()).filter(Boolean),
        membersCanSend: perms.membersCanSend,
        membersCanViewDetails: perms.membersCanViewDetails,
        membersCanInvite: perms.membersCanInvite,
        convenerApproveMembers: perms.convenerApproveMembers,
      });
      if (res.ok) router.push(`/circles/${res.id}`);
      else setError(res.error);
    });
  }

  if (!open) {
    return <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New circle</Button>;
  }

  return (
    <Card className="space-y-4 p-5">
      <h2 className="font-semibold text-ink">Create a circle</h2>
      <FormError>{error}</FormError>
      <FormField label="Name" htmlFor="circle-name">
        <Input id="circle-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Lagos crew" />
      </FormField>
      <FormField label="Initial members (optional)" htmlFor="circle-members" hint="Comma-separated user IDs">
        <Input id="circle-members" value={memberIds} onChange={(e) => setMemberIds(e.target.value)} placeholder="user_1, user_2" />
      </FormField>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-ink">Permissions</legend>
        {PERMS.map((p) => (
          <label key={p.key} className="flex items-center gap-2 text-sm text-muted">
            <input type="checkbox" checked={perms[p.key]} onChange={(e) => setPerms((x) => ({ ...x, [p.key]: e.target.checked }))} />
            {p.label}
          </label>
        ))}
      </fieldset>
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={pending}>{pending ? "Creating…" : "Create circle"}</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={pending}>Cancel</Button>
      </div>
    </Card>
  );
}
