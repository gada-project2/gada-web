import type { CurrentUser } from "@/lib/api/types";

// Whether the user may create/host gadarings. Prefer the new capability model;
// fall back to the legacy role for accounts not yet migrated.
export function canConvene(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;
  return user.capabilities?.canConvene ?? user.role === "CONVENER";
}

// Whether the user holds the VENDOR role — required to create a vendor profile.
// The API gates /vendors/profile on this; the web app cannot grant the role.
export function isVendor(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;
  return user.capabilities?.isVendor ?? user.role === "VENDOR";
}
