import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { getGroup } from "@/lib/api/groups";
import { CreateForm } from "./create-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create gadaring" };

export default async function CreatePage({
  searchParams,
}: {
  searchParams: Promise<{ groupId?: string }>;
}) {
  const user = await requireUser();
  // Gate the entry point on capability; a 403 on submit is also handled in the form.
  if (!canConvene(user)) return <HostingNotEnabled />;

  const { groupId } = await searchParams;
  // Best-effort: an invalid/inaccessible groupId just falls back to a normal
  // (non-group) create flow rather than blocking the page. The backend still
  // enforces OWNER/ADMIN membership on submit (NOT_GROUP_ADMIN).
  const group = groupId ? await getGroup(groupId) : null;

  return <CreateForm group={group ? { id: group.id, name: group.name } : null} />;
}
