import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { Purchase, Payment, PaidPurchaseInit, PaymentProvider } from "@/lib/api/types";

// All ticket/payment calls are authenticated — token comes from the httpOnly
// session cookie, server-side only. The proxy keeps the access cookie fresh for
// protected routes, so by the time these run the token is valid.
async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

// Lists may arrive as a bare array (data) or an { items } wrapper — handle both.
function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)) {
    return (data as { items: T[] }).items;
  }
  return [];
}

export async function purchaseFree(gadaringId: string, ticketId: string, quantity = 1): Promise<Purchase> {
  return apiFetch<Purchase>(`/gadarings/${enc(gadaringId)}/tickets/${enc(ticketId)}/purchase`, {
    method: "POST",
    body: { quantity },
    token: await token(),
  });
}

export async function initiatePaidPurchase(
  gadaringId: string,
  ticketId: string,
  quantity = 1,
  provider: PaymentProvider = "PAYSTACK",
): Promise<PaidPurchaseInit> {
  return apiFetch<PaidPurchaseInit>(`/gadarings/${enc(gadaringId)}/tickets/${enc(ticketId)}/purchase/paid`, {
    method: "POST",
    body: { quantity, provider },
    token: await token(),
  });
}

export async function getMyTickets(tab: "upcoming" | "past" = "upcoming"): Promise<Purchase[]> {
  return asArray<Purchase>(await apiFetch<unknown>(`/tickets/my?tab=${tab}`, { token: await token() }));
}

export async function getTicket(purchaseId: string): Promise<Purchase | null> {
  try {
    return await apiFetch<Purchase>(`/tickets/${enc(purchaseId)}`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

export async function getPaymentHistory(): Promise<Payment[]> {
  return asArray<Payment>(await apiFetch<unknown>(`/payments/history`, { token: await token() }));
}

export async function verifyPayment(reference: string): Promise<Payment> {
  return apiFetch<Payment>(`/payments/verify/${enc(reference)}`, { token: await token() });
}
