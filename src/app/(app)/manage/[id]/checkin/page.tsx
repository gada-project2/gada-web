import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ScanLine } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { canConvene } from "@/lib/auth/capabilities";
import { getGadaring } from "@/lib/api/gadarings";
import { listAssignees } from "@/lib/api/manage";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import { Scanner } from "@/components/checkin/Scanner";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Check-in", robots: { index: false, follow: false } };

export default async function CheckinPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!canConvene(user)) return <HostingNotEnabled />;

  const { id } = await params;
  const [gadaring, assignees] = await Promise.all([getGadaring(id), listAssignees(id)]);
  if (!gadaring) notFound();

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <Link href={`/manage/${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> Back to event
      </Link>

      <header className="space-y-1">
        <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-ink">
          <ScanLine className="h-6 w-6 text-brand" aria-hidden /> Check-in
        </h1>
        <p className="text-sm text-muted">
          {gadaring.name}
          {assignees.length > 0 ? ` · you + ${assignees.length} ${assignees.length === 1 ? "assignee" : "assignees"} can check in` : ""}
        </p>
      </header>

      <Scanner gadaringId={gadaring.id} />
    </div>
  );
}
