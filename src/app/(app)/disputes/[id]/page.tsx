import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getDispute } from "@/lib/api/disputes";
import { DisputeThread } from "@/components/app/disputes/DisputeThread";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const dispute = await getDispute(id);
  return { title: dispute ? dispute.subject : "Dispute" };
}

export default async function DisputeThreadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const dispute = await getDispute(id);
  // 404 covers both missing and not-yours — the backend never reveals others' disputes.
  if (!dispute) notFound();

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link href="/disputes" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
        <ArrowLeft className="h-4 w-4" aria-hidden /> My disputes
      </Link>
      <DisputeThread id={id} initial={dispute} />
    </article>
  );
}
