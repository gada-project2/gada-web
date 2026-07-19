"use client";
import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { updateGadaringAction } from "@/lib/manage/actions";
import { deleteUpload } from "@/lib/upload/actions";

export function BannerManager({
  gadaringId,
  initialKey,
  initialUrl,
}: {
  gadaringId: string;
  initialKey?: string | null;
  initialUrl?: string | null;
}) {
  const [bannerKey, setBannerKey] = useState(initialKey ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  // Best-effort cleanup of a now-unreferenced banner we own — never a public URL.
  function cleanupOldKey(prev: string, next: string) {
    if (prev && prev !== next && !/^https?:\/\//i.test(prev)) {
      deleteUpload(prev).catch(() => {});
    }
  }

  function onUploaded(key: string) {
    const prev = bannerKey;
    setBannerKey(key);
    setError(null);
    setSaved(false);
    startTransition(async () => {
      const res = await updateGadaringAction(gadaringId, { bannerKey: key });
      if (res.ok) {
        setSaved(true);
        cleanupOldKey(prev, key);
      } else {
        setBannerKey(prev); // restore on failure
        setError(res.error);
      }
    });
  }

  function onRemoved() {
    const prev = bannerKey;
    if (!prev) return;
    setBannerKey("");
    setError(null);
    setSaved(false);
    startTransition(async () => {
      // Clear the key on the record first; only delete the file once that succeeds.
      const res = await updateGadaringAction(gadaringId, { bannerKey: null });
      if (res.ok) {
        setSaved(true);
        cleanupOldKey(prev, "");
      } else {
        setBannerKey(prev); // restore on failure
        setError(res.error);
      }
    });
  }

  return (
    <Card className="space-y-3 p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="font-semibold text-ink">Banner</h2>
          <p className="text-sm text-muted">The cover image shown on your gadaring page.</p>
        </div>
        {saved && (
          <span className="inline-flex items-center gap-1 text-sm text-brand-ink">
            <CheckCircle2 className="h-4 w-4" aria-hidden /> Saved
          </span>
        )}
      </div>
      <ImageUpload
        type="banner"
        initialUrl={initialUrl}
        alt="Gadaring banner"
        label="Upload gadaring banner"
        disabled={pending}
        onUploaded={onUploaded}
        onRemove={bannerKey ? onRemoved : undefined}
      />
      {error && <p className="text-sm text-coral-ink" role="alert">{error}</p>}
    </Card>
  );
}
