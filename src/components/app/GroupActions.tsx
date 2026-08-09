"use client";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ConfirmButton } from "@/components/app/ConfirmButton";
import { joinGroupAction, leaveGroupAction, followGroupAction, unfollowGroupAction } from "@/lib/groups/actions";
import type { GroupMemberRole } from "@/lib/api/types";
import { cn } from "@/lib/utils";

/**
 * Join/Leave (primary membership) + Follow/Unfollow (independent secondary
 * action) for a group. Join/Leave call server actions that revalidatePath the
 * group page, which — same as CircleMembers' add/remove — re-renders this
 * route's Server Components automatically; no explicit router.refresh() needed.
 * Follow stays local/optimistic since it only affects this control (mirrors
 * InterestToggle).
 */
export function GroupActions({
  groupId, myRole, isFollowing,
}: { groupId: string; myRole: GroupMemberRole | null; isFollowing: boolean }) {
  const [joinPending, startJoin] = useTransition();
  const [followPending, startFollow] = useTransition();
  const [following, setFollowing] = useState(isFollowing);
  const [error, setError] = useState<string | null>(null);

  function join() {
    setError(null);
    startJoin(async () => {
      const res = await joinGroupAction(groupId);
      if (!res.ok) setError(res.error);
    });
  }

  function toggleFollow() {
    setError(null);
    const next = !following;
    setFollowing(next); // optimistic
    startFollow(async () => {
      const res = next ? await followGroupAction(groupId) : await unfollowGroupAction(groupId);
      if (!res.ok) { setFollowing(!next); setError(res.error); }
    });
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-2">
        {myRole === null && (
          <Button size="sm" disabled={joinPending} onClick={join}>
            {joinPending ? "Joining…" : "Join group"}
          </Button>
        )}
        {myRole === "OWNER" && (
          <span className="inline-flex h-9 items-center rounded-[11px] bg-hairline px-3.5 text-sm font-medium text-muted">
            You own this group
          </span>
        )}
        {myRole !== null && myRole !== "OWNER" && (
          <ConfirmButton
            label="Leave group"
            variant="secondary"
            confirmLabel="Yes, leave"
            onConfirm={() => leaveGroupAction(groupId)}
          />
        )}
        <Button size="sm" variant={following ? "secondary" : "ghost"} disabled={followPending} onClick={toggleFollow}>
          <Heart className={cn("h-4 w-4", following && "fill-current")} aria-hidden /> {following ? "Following" : "Follow"}
        </Button>
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
    </div>
  );
}
