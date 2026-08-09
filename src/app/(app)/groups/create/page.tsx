import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { CreateGroupForm } from "./create-group-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create group" };

export default async function CreateGroupPage() {
  const user = await requireUser();
  // Group creation is gated on the SAME `canConvene` capability as Create Event
  // (GroupsService#assertConvener: "Identical convener gate to EventsService.create
  // — same code + message, since this is the SAME verification, not a new one").
  // Reuse HostingNotEnabled directly rather than building a second gate screen.
  if (!canConvene(user)) return <HostingNotEnabled />;
  return <CreateGroupForm />;
}
