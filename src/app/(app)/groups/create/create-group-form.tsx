"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import type { CreateGroupDto, GroupCategory } from "@/lib/api/types";
import { GROUP_CATEGORIES } from "@/lib/api/types";
import { groupCategoryStyle } from "@/components/app/groupCategory";
import { createGroupAction } from "@/lib/groups/actions";
import { deleteUpload } from "@/lib/upload/actions";

const fieldClass =
  "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 aria-[invalid=true]:border-coral";

const CATEGORY_OPTIONS: { value: GroupCategory; label: string }[] = GROUP_CATEGORIES.map((c) => ({
  value: c,
  label: groupCategoryStyle(c).label,
}));

const schema = z.object({
  name: z.string().min(1, "Name your group").max(100),
  category: z.enum(["OUTDOORS", "FITNESS", "GAMES", "BOOKS", "SPORTS", "ARTS", "FOOD", "FAITH", "BUSINESS", "OTHER"]),
  description: z.string().max(2000).optional(),
});

type Values = z.input<typeof schema>;

export function CreateGroupForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [gate, setGate] = useState<string | null>(null);
  // Photo uploads before the group exists, so hold the key locally and send it
  // with the create payload — same pattern as create-form.tsx's bannerKey.
  const [photoKey, setPhotoKey] = useState("");

  function onPhotoUploaded(key: string) {
    const prev = photoKey;
    setPhotoKey(key);
    if (prev && prev !== key) deleteUpload(prev).catch(() => {});
  }

  function onPhotoRemoved() {
    const prev = photoKey;
    setPhotoKey("");
    if (prev) deleteUpload(prev).catch(() => {});
  }

  const {
    register, handleSubmit, formState: { errors, isSubmitting },
  } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { category: "OTHER" },
  });

  if (gate) return <HostingNotEnabled detail={gate} />;

  async function onSubmit(values: Values) {
    setFormError(null);
    const dto: CreateGroupDto = {
      name: values.name,
      category: values.category,
      description: values.description?.trim() || undefined,
      photoKey: photoKey || undefined,
    };
    const res = await createGroupAction(dto);
    if (res.ok) {
      router.push(`/groups/${res.id}`);
      return;
    }
    if (res.gate) { setGate(res.error); return; }
    setFormError(res.error);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Create a group</h1>
        <p className="text-sm text-muted">Start a community others can join and follow.</p>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card className="space-y-4 p-5 sm:p-6">
          <FormError>{formError}</FormError>

          <FormField label="Group name" htmlFor="name" error={errors.name?.message}>
            <Input id="name" placeholder="Lagos Trail Runners" aria-invalid={!!errors.name} {...register("name")} />
          </FormField>

          <FormField label="Category" htmlFor="category" error={errors.category?.message}>
            <select id="category" className={fieldClass} {...register("category")}>
              {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </FormField>

          <FormField label="Description (optional)" htmlFor="description" error={errors.description?.message}>
            <textarea id="description" rows={4} placeholder="What's this group about?" className={`${fieldClass} h-auto resize-y py-2.5`} {...register("description")} />
          </FormField>

          <div className="space-y-1.5">
            <span className="block text-sm font-medium text-ink">Group photo</span>
            <ImageUpload
              type="banner"
              alt="Group photo preview"
              label="Upload group photo"
              onUploaded={onPhotoUploaded}
              onRemove={photoKey ? onPhotoRemoved : undefined}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create group"}</Button>
          </div>
        </Card>
      </form>
    </div>
  );
}
