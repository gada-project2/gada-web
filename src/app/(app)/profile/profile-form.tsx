"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import type { CurrentUser, ThemePref } from "@/lib/api/types";
import { GADARING_CATEGORIES } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { categoryStyle } from "@/components/app/category";
import { updateProfileAction } from "@/lib/account/actions";
import { deleteUpload } from "@/lib/upload/actions";
import { cn } from "@/lib/utils";

const inputClass = "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";
const LANGUAGES = [
  { value: "en", label: "English" },
  { value: "ha", label: "Hausa" },
  { value: "yo", label: "Yoruba" },
  { value: "ig", label: "Igbo" },
];

export function ProfileForm({ user, initialPhotoUrl }: { user: CurrentUser; initialPhotoUrl?: string | null }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(user?.displayName ?? "");
  const [photoKey, setPhotoKey] = useState(user?.photoKey ?? "");
  const [interests, setInterests] = useState<string[]>(user?.interests ?? []);
  const [language, setLanguage] = useState(user?.language ?? "en");
  const [theme, setTheme] = useState<ThemePref>((user?.theme as ThemePref) ?? "system");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function toggleInterest(c: string) {
    setSaved(false);
    setInterests((arr) => (arr.includes(c) ? arr.filter((x) => x !== c) : [...arr, c]));
  }

  function save() {
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateProfileAction({
        displayName: displayName.trim() || undefined,
        photoKey: photoKey.trim() || undefined,
        interests,
        language,
        theme,
      });
      if (res.ok) { setSaved(true); router.refresh(); }
      else setError(res.error);
    });
  }

  function onPhotoUploaded(key: string) {
    // Capture the avatar key we're about to replace, so we can clean it up after.
    const prev = photoKey;
    setPhotoKey(key);
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateProfileAction({ photoKey: key });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        cleanupOldKey(prev, key);
      } else setError(res.error);
    });
  }

  // Best-effort cleanup of a now-unreferenced avatar we own. Only delete a real
  // R2 key we just replaced/removed — never a public CDN URL. Failure is ignored.
  function cleanupOldKey(prev: string, next: string) {
    if (prev && prev !== next && !/^https?:\/\//i.test(prev)) {
      deleteUpload(prev).catch(() => {});
    }
  }

  function onPhotoRemoved() {
    const prev = photoKey;
    if (!prev) return;
    setPhotoKey("");
    setError(null);
    setSaved(false);
    startTransition(async () => {
      // Clear the key on the record first; only delete the file once that succeeds.
      const res = await updateProfileAction({ photoKey: null });
      if (res.ok) {
        setSaved(true);
        router.refresh();
        cleanupOldKey(prev, "");
      } else {
        setPhotoKey(prev); // restore on failure
        setError(res.error);
      }
    });
  }

  const initial = (displayName?.trim() || user?.email || "?").charAt(0).toUpperCase();

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <ImageUpload
          initialUrl={initialPhotoUrl}
          fallback={initial}
          type="avatar"
          alt="Your profile photo"
          disabled={pending}
          onUploaded={onPhotoUploaded}
          onRemove={photoKey ? onPhotoRemoved : undefined}
        />
        <p className="text-sm text-muted">{displayName.trim() || user?.email} · {user?.email}</p>
      </div>

      <Card className="space-y-4 p-5">
        <FormError>{error}</FormError>

        <FormField label="Display name" htmlFor="displayName">
          <Input id="displayName" value={displayName} onChange={(e) => { setDisplayName(e.target.value); setSaved(false); }} placeholder="Your name" />
        </FormField>

        <div className="space-y-2">
          <span className="block text-sm font-medium text-ink">Interests</span>
          <div className="flex flex-wrap gap-2">
            {GADARING_CATEGORIES.map((c) => {
              const active = interests.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => toggleInterest(c)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                    active ? "border-brand bg-brand-tint text-brand-ink" : "border-hairline-strong bg-surface text-muted hover:text-ink",
                  )}
                >
                  {categoryStyle(c).label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Language" htmlFor="language">
            <select id="language" className={inputClass} value={language} onChange={(e) => { setLanguage(e.target.value); setSaved(false); }}>
              {LANGUAGES.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
            </select>
          </FormField>
          <FormField label="Theme" htmlFor="theme" hint="Applies on mobile; the web app is light for now.">
            <select id="theme" className={inputClass} value={theme} onChange={(e) => { setTheme(e.target.value as ThemePref); setSaved(false); }}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </FormField>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={save} disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
          {saved && <span className="inline-flex items-center gap-1 text-sm text-brand-ink"><CheckCircle2 className="h-4 w-4" /> Saved</span>}
        </div>
      </Card>
    </div>
  );
}
