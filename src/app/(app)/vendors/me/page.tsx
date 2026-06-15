import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Store } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { isVendor } from "@/lib/auth/capabilities";
import { getMyVendorProfile } from "@/lib/api/vendors";
import { resolveMediaUrl } from "@/lib/api/storage";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { VendorRegisterForm } from "./register-form";
import { VendorProfileManager } from "./profile-manager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Your store" };

export default async function VendorMePage() {
  const user = await requireUser();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/vendors" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> All vendors
      </Link>

      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Your store</h1>
        <p className="text-sm text-muted">Manage your vendor profile, gallery and price list.</p>
      </header>

      <VendorMeBody userEmail={user.email} userName={user.displayName ?? ""} enabled={isVendor(user)} />
    </div>
  );
}

// Split out so the gate + data fetch read top-to-bottom.
async function VendorMeBody({ userEmail, userName, enabled }: { userEmail: string; userName: string; enabled: boolean }) {
  if (!enabled) {
    // The API gates /vendors/profile on the VENDOR role; the web app can't grant
    // it, so we say so honestly rather than letting the register call 403.
    return (
      <EmptyState
        icon={Store}
        title="Vendor account not enabled"
        description="Your account isn't set up as a vendor yet. Vendor access is granted by the gada team — once enabled, you can register your store here."
        action={<ButtonLink href="/vendors" variant="secondary" size="sm">Browse vendors</ButtonLink>}
      />
    );
  }

  const profile = await getMyVendorProfile();
  if (!profile) {
    return <VendorRegisterForm defaultOwnerName={userName} defaultEmail={userEmail} />;
  }

  const [galleryUrls, productThumbs] = await Promise.all([
    Promise.all((profile.gallery ?? []).map((g) => resolveMediaUrl(g.imageKey))),
    Promise.all((profile.products ?? []).map((p) => resolveMediaUrl(p.thumbnailKey))),
  ]);
  const galleryUrlById = Object.fromEntries(profile.gallery.map((g, i) => [g.id, galleryUrls[i]]));
  const productThumbById = Object.fromEntries(profile.products.map((p, i) => [p.id, productThumbs[i]]));

  return (
    <VendorProfileManager
      vendor={profile}
      galleryUrlById={galleryUrlById}
      productThumbById={productThumbById}
    />
  );
}
