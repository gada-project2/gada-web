import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listIceContacts, getVolunteerProfile, getPrivacy } from "@/lib/api/account";
import { IceContactsManager } from "@/components/app/settings/IceContactsManager";
import { VolunteerProfileForm } from "@/components/app/settings/VolunteerProfileForm";
import { PrivacyToggles } from "@/components/app/settings/PrivacyToggles";
import { ChangePassword } from "@/components/app/settings/ChangePassword";
import { DangerZone } from "@/components/app/settings/DangerZone";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const [iceContacts, volunteerProfile, privacy] = await Promise.all([
    listIceContacts().catch(() => []),
    getVolunteerProfile(),
    getPrivacy(),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-10">
      <header className="space-y-2">
        <Link href="/profile" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
          <ArrowLeft className="h-4 w-4" aria-hidden /> Profile
        </Link>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
      </header>

      <IceContactsManager contacts={iceContacts} />
      <VolunteerProfileForm profile={volunteerProfile} />
      <PrivacyToggles privacy={privacy} />
      <ChangePassword />
      <DangerZone />
    </div>
  );
}
