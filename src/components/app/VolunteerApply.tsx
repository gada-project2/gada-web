"use client";
import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import type { VolunteerRole } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { applyVolunteerAction } from "@/lib/volunteers/actions";

const inputClass =
  "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export function VolunteerApply({ gadaringId, roles }: { gadaringId: string; roles: VolunteerRole[] }) {
  const [roleId, setRoleId] = useState(roles[0]?.id ?? "");
  const [skills, setSkills] = useState("");
  const [ageRange, setAgeRange] = useState("");
  const [gender, setGender] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();

  if (done) {
    return (
      <Card className="flex items-center gap-3 p-4">
        <CheckCircle2 className="h-6 w-6 shrink-0 text-brand" aria-hidden />
        <div>
          <p className="font-medium text-ink">Application submitted</p>
          <p className="text-sm text-muted">The convener will review it — you&apos;ll see the status here.</p>
        </div>
      </Card>
    );
  }

  function submit() {
    setError(null);
    if (!roleId) { setError("Pick a role."); return; }
    const skillList = skills.split(",").map((s) => s.trim()).filter(Boolean);
    if (skillList.length === 0) { setError("List at least one skill."); return; }
    startTransition(async () => {
      const res = await applyVolunteerAction(gadaringId, {
        volunteerRoleId: roleId,
        skills: skillList,
        ageRange: ageRange.trim() || undefined,
        gender: gender.trim() || undefined,
        experienceLevel: experienceLevel.trim() || undefined,
      });
      if (res.ok) setDone(true);
      else setError(res.error);
    });
  }

  return (
    <Card className="space-y-4 p-4">
      <h3 className="font-semibold text-ink">Apply to volunteer</h3>
      <FormError>{error}</FormError>
      <FormField label="Role" htmlFor="vol-role">
        <select id="vol-role" className={inputClass} value={roleId} onChange={(e) => setRoleId(e.target.value)}>
          {roles.map((r) => <option key={r.id} value={r.id}>{r.roleName} · {r.numberNeeded} needed</option>)}
        </select>
      </FormField>
      <FormField label="Your skills" htmlFor="vol-skills" hint="Comma-separated, e.g. first aid, crowd control">
        <Input id="vol-skills" value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="first aid, logistics" />
      </FormField>
      <div className="grid gap-3 sm:grid-cols-3">
        <FormField label="Age range" htmlFor="vol-age"><Input id="vol-age" value={ageRange} onChange={(e) => setAgeRange(e.target.value)} placeholder="18–25" /></FormField>
        <FormField label="Gender" htmlFor="vol-gender"><Input id="vol-gender" value={gender} onChange={(e) => setGender(e.target.value)} placeholder="Optional" /></FormField>
        <FormField label="Experience" htmlFor="vol-exp"><Input id="vol-exp" value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} placeholder="Beginner" /></FormField>
      </div>
      <Button onClick={submit} disabled={pending}>{pending ? "Submitting…" : "Submit application"}</Button>
    </Card>
  );
}
