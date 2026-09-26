import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { getGroup } from "@/lib/api/groups";
import { getCircle } from "@/lib/api/circles";
import { CreateForm } from "./create-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create gadaring" };

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ groupId?: string; circleId?: string }>;
}) {
  const user = await requireUser();
  const { groupId, circleId } = await searchParams;

  // getCircle() returns null on a 403 (NOT_A_MEMBER) or 404 just like getGroup()
  // does — so resolving it here doubles as the real membership check the
  // backend itself enforces (CirclesService#requireMember). Only a genuinely
  // resolved circle unlocks the convener-gate skip below; circleId is mutually
  // exclusive with groupId server-side (CIRCLE_AND_GROUP_EXCLUSIVE), so only
  // resolve one.
  const circle = circleId ? await getCircle(circleId) : null;
  const group = !circle && groupId ? await getGroup(groupId) : null;

  // Circle-scoped events are the one path that skips convener verification
  // entirely (EventsService#create: circleId present → requireCircleMember
  // instead of assertConvener) — so a confirmed circle membership bypasses this
  // gate. Every other entry point (including groupId) still requires it.
  if (!circle && !canConvene(user)) return <HostingNotEnabled />;

  return (
    <CreateForm
      group={group ? { id: group.id, name: group.name } : null}
      circle={circle ? { id: circle.id, name: circle.name } : null}
      userCanConvene={canConvene(user)}
    />
  );
}
