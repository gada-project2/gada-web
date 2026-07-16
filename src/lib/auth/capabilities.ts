import type { CurrentUser } from "@/lib/api/types";

// Whether the user may create/host gadarings. Production returns a flat
// `canConvene` boolean on the user object.
export function canConvene(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;
  return user.canConvene === true;
}

// Whether the user holds the vendor capability — required to create a vendor
// profile. Production returns a flat `isVendor` boolean on the user object.
export function isVendor(user: CurrentUser | null | undefined): boolean {
  if (!user) return false;
  return user.isVendor === true;
}
