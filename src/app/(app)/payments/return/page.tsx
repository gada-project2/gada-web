import type { Metadata } from "next";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { ReturnPoller } from "./return-poller";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Confirming payment" };

type SP = Record<string, string | string[] | undefined>;

export default async function PaymentReturnPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  // Gateways append the transaction reference on return.
  const ref = sp.reference ?? sp.trxref ?? sp.tx_ref;
  const reference = Array.isArray(ref) ? ref[0] : ref;

  if (!reference) {
    return (
      <EmptyState
        icon={TriangleAlert}
        title="Missing payment reference"
        description="We couldn't read the payment reference from this link. Check My tickets to see if your purchase came through."
        action={<ButtonLink href="/tickets" size="sm">My tickets</ButtonLink>}
      />
    );
  }

  return <ReturnPoller reference={reference} />;
}
