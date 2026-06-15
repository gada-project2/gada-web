"use client";
import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import type { VolunteerProfile } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { upsertVolunteerProfileAction } from "@/lib/account/actions";

const inputClass = "w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function VolunteerProfileForm({ profile }: { profile: VolunteerProfile }) {
  const [skills, setSkills] = useState((profile.skills ?? []).join(", "));
  const [availability, setAvailability] = useState(profile.availability ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [marketingConsent, setMarketingConsent] = useState(profile.marketingConsent ?? false);
  const [functionalConsent, setFunctionalConsent] = useState(profile.functionalConsent ?? false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await upsertVolunteerProfileAction({
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        availability: availability.trim() || undefined,
        bio: bio.trim() || undefined,
        marketingConsent,
        functionalConsent,
      });
      if (res.ok) setSaved(true);
      else setError(res.error);
    });
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-ink">Volunteer profile</h2>
        <p className="text-sm text-muted">Help conveners match you to the right roles.</p>
      </div>
      <Card className="space-y-4 p-5">
        <FormError>{error}</FormError>
        <FormField label="Skills" htmlFor="vp-skills" hint="Comma-separated">
          <Input id="vp-skills" value={skills} onChange={(e) => { setSkills(e.target.value); setSaved(false); }} placeholder="first aid, logistics, sign language" />
        </FormField>
        <FormField label="Availability" htmlFor="vp-availability">
          <Input id="vp-availability" value={availability} onChange={(e) => { setAvailability(e.target.value); setSaved(false); }} placeholder="Weekends, evenings" />
        </FormField>
        <FormField label="Bio" htmlFor="vp-bio">
          <textarea id="vp-bio" rows={3} className={inputClass} value={bio} onChange={(e) => { setBio(e.target.value); setSaved(false); }} placeholder="A short note about you and why you volunteer" />
        </FormField>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={marketingConsent} onChange={(e) => { setMarketingConsent(e.target.checked); setSaved(false); }} /> Receive volunteer opportunity updates
        </label>
        <label className="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" checked={functionalConsent} onChange={(e) => { setFunctionalConsent(e.target.checked); setSaved(false); }} /> Allow functional matching using my profile
        </label>
        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={pending}>{pending ? "Saving…" : "Save volunteer profile"}</Button>
          {saved && <span className="inline-flex items-center gap-1 text-sm text-brand-ink"><CheckCircle2 className="h-4 w-4" /> Saved</span>}
        </div>
      </Card>
    </section>
  );
}
