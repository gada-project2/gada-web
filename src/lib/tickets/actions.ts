"use server";
import { redirect } from "next/navigation";
import { purchaseFree, initiatePaidPurchase, verifyPayment } from "@/lib/api/tickets";
import type { PaymentStatus } from "@/lib/api/types";

// Free tier → purchase immediately, then show the ticket (with QR).
export async function buyFreeTicket(gadaringId: string, ticketId: string, quantity = 1): Promise<void> {
  const purchase = await purchaseFree(gadaringId, ticketId, quantity);
  redirect(`/tickets/${purchase.id}`);
}

// Paid tier → create a pending payment and hand the browser to the gateway.
// We do NOT assume success here — the /payments/return route verifies on return.
export async function buyPaidTicket(gadaringId: string, ticketId: string, quantity = 1): Promise<void> {
  const init = await initiatePaidPurchase(gadaringId, ticketId, quantity);
  redirect(init.paymentUrl);
}

// Polled by the return page. The webhook is the source of truth; this is the
// client-visible read of the current verified status.
export async function checkPayment(reference: string): Promise<{ status: PaymentStatus }> {
  const p = await verifyPayment(reference);
  return { status: p.status };
}
