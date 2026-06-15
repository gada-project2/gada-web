import type { Metadata } from "next";
import Link from "next/link";
import { Settings, Bell, ChevronRight, HeartHandshake, Store, ShieldAlert } from "lucide-react";
import { getMe } from "@/lib/api/account";
import { presignDownload } from "@/lib/api/storage";
import { Card } from "@/components/ui/Card";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Profile" };

const LINKS = [
  { href: "/safety", label: "Safety", description: "Live location & Find Me", icon: ShieldAlert },
  { href: "/vendors/me", label: "Vendors", description: "Your store and the marketplace", icon: Store },
  { href: "/settings", label: "Settings", description: "Safety, volunteering, privacy", icon: Settings },
  { href: "/notifications", label: "Notifications", description: "Your activity and alerts", icon: Bell },
  { href: "/volunteering", label: "Volunteering", description: "Your applications", icon: HeartHandshake },
];

export default async function ProfilePage() {
  const user = await getMe();

  // Stored avatars are private R2 objects — resolve the key to a signed URL for rendering.
  let initialPhotoUrl: string | null = null;
  if (user.photoKey) {
    try {
      initialPhotoUrl = (await presignDownload(user.photoKey)).downloadUrl;
    } catch {
      initialPhotoUrl = null;
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Profile</h1>
        <p className="text-sm text-muted">Manage your account and preferences.</p>
      </header>

      <ProfileForm user={user} initialPhotoUrl={initialPhotoUrl} />

      <nav className="space-y-2" aria-label="Account">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">
            <Card className="flex items-center gap-3 p-4 transition-colors hover:border-hairline-strong">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-hairline text-muted">
                <l.icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{l.label}</span>
                <span className="block text-sm text-muted">{l.description}</span>
              </span>
              <ChevronRight className="h-5 w-5 shrink-0 text-faint" aria-hidden />
            </Card>
          </Link>
        ))}
      </nav>
    </div>
  );
}
