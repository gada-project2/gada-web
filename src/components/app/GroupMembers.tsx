"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { Trash2, MessageSquare, ShieldPlus, ShieldMinus } from "lucide-react";
import type { GroupMember, GroupMemberRole } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { updateGroupMemberRoleAction, removeGroupMemberAction } from "@/lib/groups/actions";

/**
 * Member list with role badges. Promote/demote (PATCH) and remove (DELETE) are
 * only offered to the OWNER — matches the backend's own restriction on
 * PATCH .../members/:userId (owner-only) and keeps the UI's admin surface to
 * exactly what was asked for, even though the backend additionally lets an
 * ADMIN remove plain members via DELETE.
 */
export function GroupMembers({
  groupId, members, myUserId, isOwner,
}: { groupId: string; members: GroupMember[]; myUserId: string; isOwner: boolean }) {
  if (members.length === 0) {
    return <p className="text-sm text-muted">Member list isn&apos;t available.</p>;
  }
  return (
    <div className="space-y-2">
      {members.map((m) => (
        <MemberRow
          key={m.userId}
          groupId={groupId}
          member={m}
          isMe={m.userId === myUserId}
          isOwner={isOwner}
        />
      ))}
    </div>
  );
}

function MemberRow({
  groupId, member, isMe, isOwner,
}: { groupId: string; member: GroupMember; isMe: boolean; isOwner: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const name = member.user?.displayName ?? "Member";
  const canManage = isOwner && !isMe && member.role !== "OWNER";

  function setRole(role: "ADMIN" | "MEMBER") {
    setError(null);
    startTransition(async () => {
      const res = await updateGroupMemberRoleAction(groupId, member.userId, { role });
      if (!res.ok) setError(res.error);
    });
  }

  function remove() {
    setError(null);
    startTransition(async () => {
      const res = await removeGroupMemberAction(groupId, member.userId);
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <Card className="flex items-center gap-3 p-3">
      <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hairline text-sm font-semibold text-muted">
        {name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-ink">{name}</p>
        {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <RoleBadge role={member.role} />
      {!isMe && (
        <Link
          href={`/messages/${member.userId}`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-brand-tint hover:text-brand-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          aria-label={`Message ${name}`}
        >
          <MessageSquare className="h-4 w-4" />
        </Link>
      )}
      {canManage && (
        <>
          {member.role === "MEMBER" ? (
            <button
              onClick={() => setRole("ADMIN")}
              disabled={pending}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-brand-tint hover:text-brand-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
              aria-label={`Make ${name} an admin`}
              title="Make admin"
            >
              <ShieldPlus className="h-4 w-4" />
            </button>
          ) : (
            <button
              onClick={() => setRole("MEMBER")}
              disabled={pending}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-hairline hover:text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
              aria-label={`Remove admin from ${name}`}
              title="Remove admin"
            >
              <ShieldMinus className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={remove}
            disabled={pending}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-muted hover:bg-coral-tint hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-50"
            aria-label={`Remove ${name}`}
            title="Remove from group"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </>
      )}
    </Card>
  );
}

function RoleBadge({ role }: { role: GroupMemberRole }) {
  if (role === "MEMBER") return null;
  return <Pill tone="neutral">{role === "OWNER" ? "Owner" : "Admin"}</Pill>;
}
