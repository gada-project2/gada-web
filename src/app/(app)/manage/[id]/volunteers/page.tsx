import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { getMyGadaring } from "@/lib/api/manage";
import { getVolunteerConfig, listApplications } from "@/lib/api/volunteers";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { VolunteerRoleManager } from "@/components/app/manage/VolunteerRoleManager";
import { VolunteerApplications } from "@/components/app/manage/VolunteerApplications";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage volunteers" };

export default async function ManageVolunteersPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!canConvene(user)) return <HostingNotEnabled />;

  const { id } = await params;
  const gadaring = await getMyGadaring(id);
  if (!gadaring) notFound();

  const [config, applications] = await Promise.all([
    getVolunteerConfig(id),
    listApplications(id).catch(() => []),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Link href={`/manage/${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to gadaring
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Volunteers</h1>
        <p className="text-sm text-muted">{gadaring.name}</p>
      </header>

      <VolunteerRoleManager gadaringId={id} roles={config.roles} />
      <VolunteerApplications gadaringId={id} applications={applications} />
    </div>
  );
}
