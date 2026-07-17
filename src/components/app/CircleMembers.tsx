"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Plus, Trash2, MessageSquare } from "lucide-react";
import type { Circle } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { useUser } from "@/app/(app)/user-context";
import { addMemberAction, removeMemberAction, leaveCircleAction } from "@/lib/circles/actions";

const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function CircleMembers({ circle }: { circle: Circle }) {
  const me = useUser();
  const members = circle.members ?? [];
  const myRole = members.find((m) => m.userId === me.id || m.user?.id === me.id)?.role;
  const isAdmin = myRole === "OWNER" || myRole === "ADMIN";
  const canInvite = isAdmin || circle.membersCanInvite === true;

  const [adding, setAdding] = useState(false);
  const [userId, setUserId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function add() {
    setError(null);
    if (!userId.trim()) { setError("Enter a user ID."); return; }
    startTransition(async () => {
      const res = await addMemberAction(circle.id, userId);
      if (res.ok) { setAdding(false); setUserId(""); }
      else setError(res.error);
    });
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-ink">Members{circle.memberCount ? ` · ${circle.memberCount}` : ""}</h2>
        {canInvite && !adding && <Button size="sm" variant="secondary" onClick={() => setAdding(true)}><Plus className="h-4 w-4" /> Add</Button>}
      </div>

      {adding && (
        <Card className="space-y-2 p-4">
          <input className={inputClass} placeholder="User ID to add" value={userId} onChange={(e) => setUserId(e.target.value)} aria-label="User ID" />
          {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
          <div className="flex gap-2">
            <Button size="sm" onClick={add} disabled={pending}>{pending ? "Adding…" : "Add member"}</Button>
            <Button size="sm" variant="ghost" onClick={() => setAdding(false)} disabled={pending}>Cancel</Button>
          </div>
        </Card>
      )}

      {members.length === 0 ? (
        <p className="text-sm text-muted">Member list isn&apos;t available.</p>
      ) : (
        <div className="space-y-2">
          {members.map((m) => (
            <MemberRow key={m.userId} circleId={circle.id} userId={m.userId} name={m.user?.displayName ?? "Member"} role={m.role} isMe={m.userId === me.id} canRemove={isAdmin && m.role !== "OWNER" && m.userId !== me.id} />
          ))}
        </div>
      )}

      <ConfirmButton label="Leave circle" variant="secondary" confirmLabel="Yes, leave" onConfirm={() => leaveCircleAction(circle.id)} />
    </section>
  );
}

function MemberRow({ circleId, userId, name, role, isMe, canRemove }: { circleId: string; userId: string; name: string; role: string; isMe: boolean; canRemove: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hairline text-sm font-semibold text-muted">{name.charAt(0).toUpperCase()}</div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{name}</p>
        {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      {role !== "MEMBER" && <Pill tone="neutral">{role}</Pill>}
      {!isMe && (
        <Link
          href={`/messages/${userId}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-brand-tint hover:text-brand-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          aria-label={`Message ${name}`}
        >
          <MessageSquare className="h-4 w-4" />
        </Link>
      )}
      {canRemove && (
        <button
          onClick={() => { setError(null); startTransition(async () => { const r = await removeMemberAction(circleId, userId); if (!r.ok) setError(r.error); }); }}
          disabled={pending}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
          aria-label={`Remove ${name}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </Card>
  );
}
