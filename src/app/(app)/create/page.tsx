import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { CreateForm } from "./create-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Create gadaring" };

export default async function CreatePage() {
  const user = await requireUser();
  // Gate the entry point on capability; a 403 on submit is also handled in the form.
  if (!canConvene(user)) return <HostingNotEnabled />;
  return <CreateForm />;
}
