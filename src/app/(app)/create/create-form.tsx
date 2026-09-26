"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useFieldArray, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Trash2, MapPinOff, Users2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { HostingNotEnabled } from "@/components/app/HostingNotEnabled";
import type { CreateGadaringDto, CreateTicketDto, TicketType, GadaringCategory, GroupEventVisibility } from "@/lib/api/types";
import { createGadaringAction } from "@/lib/manage/actions";
import { geocodeAddress } from "@/lib/geo/actions";
import { deleteUpload } from "@/lib/upload/actions";
import { cn } from "@/lib/utils";

const fieldClass =
  "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 aria-[invalid=true]:border-coral";

const TIER_TYPES: TicketType[] = ["GENERAL", "STANDARD", "VIP", "VVIP", "TABLE", "SINGLE", "GROUP", "FREE"];

// value = exact backend category enum (POST /events validates these); label = display.
const CATEGORY_OPTIONS: { value: GadaringCategory; label: string }[] = [
  { value: "MUSIC", label: "Music" },
  { value: "TECH", label: "Tech" },
  { value: "COMMUNITY", label: "Community" },
  { value: "PARTY", label: "Party" },
  { value: "SPORT", label: "Sport" },
  { value: "ARTS", label: "Arts" },
  { value: "FOOD", label: "Food" },
  { value: "BUSINESS", label: "Business" },
  { value: "EDUCATION", label: "Education" },
  { value: "FAITH", label: "Faith" },
  { value: "OTHER", label: "Other" },
];

const tierSchema = z.object({
  name: z.string().min(1, "Name your tier"),
  type: z.enum(["SINGLE", "GROUP", "VVIP", "VIP", "STANDARD", "GENERAL", "TABLE", "FREE"]),
  priceNaira: z.coerce.number().min(0, "0 or more"),
  quantity: z.string().optional(),
});

const schema = z
  .object({
    name: z.string().min(3, "Give your gadaring a name"),
    category: z.enum(["MUSIC", "TECH", "COMMUNITY", "PARTY", "SPORT", "ARTS", "FOOD", "BUSINESS", "EDUCATION", "FAITH", "OTHER"]),
    visibility: z.enum(["PUBLIC", "PRIVATE"]),
    description: z.string().optional(),
    startDateTime: z.string().min(1, "Pick a start time"),
    endDateTime: z.string().min(1, "Pick an end time"),
    address: z.string().min(3, "Add an address"),
    latitude: z.string().optional(),
    longitude: z.string().optional(),
    maxParticipants: z.string().optional(),
    dressCode: z.string().optional(),
    fyis: z.string().optional(),
    ticketKind: z.enum(["FREE", "PAID"]),
    // Zero tiers is a valid submission for EVERY event, not just circle ones —
    // EventsService#publish auto-creates a free "General Admission" tier when a
    // DRAFT reaches PUBLISHED with none configured (verified in gada-api
    // src/events/events.service.ts#ensureDefaultTier, applied unconditionally on
    // publish). The form used to force "at least one tier" here regardless, which
    // was friction the backend had already made unnecessary — removed.
    tiers: z.array(tierSchema),
  })
  .refine((d) => new Date(d.endDateTime) > new Date(d.startDateTime), {
    message: "End must be after the start time",
    path: ["endDateTime"],
  });

type Values = z.input<typeof schema>;

const STEPS = ["Basics", "When & where", "Details", "Tickets"];
const STEP_FIELDS: (keyof Values)[][] = [
  ["name", "category", "visibility"],
  ["startDateTime", "endDateTime", "address"],
  [],
  ["ticketKind", "tiers"],
];

function numOrUndef(s?: string): number | undefined {
  if (!s || !s.trim()) return undefined;
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

const NO_LOCATION_WARNING =
  "We couldn't pinpoint this address on the map. Your gadaring will still be created, but won't appear in map/nearby searches until you add a location manually from the manage page.";

export function CreateForm({
  group, circle, userCanConvene,
}: {
  group?: { id: string; name: string } | null;
  circle?: { id: string; name: string } | null;
  /** Needed for the circle free-only rule (TicketsService#assertTierAllowed) —
   *  the restriction lifts the moment the circle-event creator is verified. */
  userCanConvene?: boolean;
}) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [gate, setGate] = useState<string | null>(null);
  // Only meaningful when arriving with a groupId (from a group's "Create Event"
  // button) — sent as the event's `visibility` field. Circle events have no
  // equivalent choice: they're always forced MEMBERS_ONLY server-side.
  const [groupVisibility, setGroupVisibility] = useState<GroupEventVisibility>("PUBLIC");
  // A circle event skips convener verification to be created at all, but its
  // creator pays for that with a free-only restriction (CIRCLE_EVENT_PAID_NOT_ALLOWED)
  // until they verify. Proactively disable the paid-tier path rather than let
  // that error surface after submission (matches HostingNotEnabled's own
  // proactive-gate pattern) — moot once the creator is a verified convener.
  const restrictToFree = !!circle && !userCanConvene;
  // Set to the new event's id when it was created but its address couldn't be
  // geocoded — we pause here to surface a non-blocking heads-up before manage.
  const [createdWithoutLocation, setCreatedWithoutLocation] = useState<string | null>(null);
  // Banner uploads happen before the draft exists, so we hold the key locally and
  // send it with the create payload. Replacing/removing best-effort deletes the
  // orphaned R2 object we just uploaded and own.
  const [bannerKey, setBannerKey] = useState("");

  function onBannerUploaded(key: string) {
    const prev = bannerKey;
    setBannerKey(key);
    if (prev && prev !== key) deleteUpload(prev).catch(() => {});
  }

  function onBannerRemoved() {
    const prev = bannerKey;
    setBannerKey("");
    if (prev) deleteUpload(prev).catch(() => {});
  }

  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      visibility: "PUBLIC",
      category: "MUSIC",
      ticketKind: "FREE",
      tiers: [{ name: "General admission", type: "FREE", priceNaira: 0, quantity: "" }],
    },
  });
  const { register, control, handleSubmit, trigger, formState: { errors, isSubmitting } } = form;
  const tiers = useFieldArray({ control, name: "tiers" });
  const ticketKind = useWatch({ control, name: "ticketKind" });
  // Locked to FREE (not just defaulted) when the free-only rule applies —
  // the select below is disabled in that case, so this is the source of truth.
  const isFree = restrictToFree || ticketKind === "FREE";

  async function next() {
    const ok = await trigger(STEP_FIELDS[step]);
    if (ok) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  if (gate) return <HostingNotEnabled detail={gate} />;

  if (createdWithoutLocation) {
    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <Card className="space-y-4 p-6">
          <div className="flex items-start gap-3" role="status">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-invited-tint text-invited-ink">
              <MapPinOff className="h-5 w-5" aria-hidden />
            </span>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-ink">Gadaring created — location not mapped</h2>
              <p className="text-sm text-muted">{NO_LOCATION_WARNING}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <ButtonLink href={`/manage/${createdWithoutLocation}`}>Continue to your gadaring</ButtonLink>
          </div>
        </Card>
      </div>
    );
  }

  async function onSubmit(values: Values) {
    setFormError(null);

    // Coordinates: use any explicitly-typed lat/lng; otherwise best-effort
    // geocode the typed address so the event still lands on the map / in "near
    // me" searches. Only a total geocode miss leaves coords empty.
    let latitude = numOrUndef(values.latitude);
    let longitude = numOrUndef(values.longitude);
    let unmappable = false;
    if ((latitude === undefined || longitude === undefined) && values.address.trim()) {
      const geo = await geocodeAddress(values.address.trim());
      if (geo) {
        latitude = geo.latitude;
        longitude = geo.longitude;
      } else {
        unmappable = true;
      }
    }

    const dto: CreateGadaringDto = {
      name: values.name,
      category: values.category,
      type: values.visibility,
      ticketKind: values.ticketKind,
      startDate: new Date(values.startDateTime).toISOString(),
      endDate: new Date(values.endDateTime).toISOString(),
      venue: values.address,
      description: values.description?.trim() || undefined,
      latitude,
      longitude,
      maxAttendees: numOrUndef(values.maxParticipants),
      dressCode: values.dressCode?.trim() || undefined,
      fyis: values.fyis?.trim() || undefined,
      bannerKey: bannerKey || undefined,
      groupId: group?.id,
      circleId: circle?.id,
      // Circle events force MEMBERS_ONLY server-side regardless of what's sent
      // here (EventsService#create), so there's nothing meaningful to send.
      visibility: group ? groupVisibility : undefined,
    };
    const tierDtos: CreateTicketDto[] = values.tiers.map((t) => ({
      // Defense in depth: even though the UI locks these to FREE/₦0 when
      // restrictToFree, force it here too so a stale/tampered form value can
      // never trip CIRCLE_EVENT_PAID_NOT_ALLOWED after the event is already
      // created — TicketsService#assertTierAllowed treats a non-FREE `type`
      // as "paid" independent of price, not just a positive priceKobo.
      type: restrictToFree ? "FREE" : t.type,
      name: t.name,
      priceKobo: isFree ? 0 : Math.round((Number(t.priceNaira) || 0) * 100),
      quantity: numOrUndef(t.quantity),
    }));

    const res = await createGadaringAction(dto, tierDtos);
    if (res.ok) {
      // Non-blocking: the event is already created. If we couldn't map it, hold
      // here to warn; otherwise go straight to managing it.
      if (unmappable) { setCreatedWithoutLocation(res.id); return; }
      router.push(`/manage/${res.id}`);
      return;
    }
    if (res.gate) { setGate(res.error); return; }
    setFormError(res.error);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Create a gadaring</h1>
        <p className="text-sm text-muted">It saves as a draft — you can publish when it&apos;s ready.</p>
      </header>

      {/* Step indicator */}
      <ol className="flex items-center gap-2 text-xs font-medium">
        {STEPS.map((label, i) => (
          <li key={label} className={cn("flex items-center gap-2", i <= step ? "text-brand-ink" : "text-faint")}>
            <span className={cn("grid h-6 w-6 place-items-center rounded-full text-[11px]", i <= step ? "bg-brand text-white" : "bg-hairline text-muted")}>{i + 1}</span>
            <span className="hidden sm:inline">{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-4 bg-hairline-strong" aria-hidden />}
          </li>
        ))}
      </ol>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card className="space-y-4 p-5 sm:p-6">
          <FormError>{formError}</FormError>

          {step === 0 && (
            <>
              <FormField label="Gadaring name" htmlFor="name" error={errors.name?.message}>
                <Input id="name" placeholder="Abuja Jazz Night" aria-invalid={!!errors.name} {...register("name")} />
              </FormField>
              <FormField label="Category" htmlFor="category" error={errors.category?.message}>
                <select id="category" className={fieldClass} {...register("category")}>
                  {CATEGORY_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </FormField>
              <FormField label="Visibility" htmlFor="visibility" error={errors.visibility?.message}>
                <select id="visibility" className={fieldClass} {...register("visibility")}>
                  <option value="PUBLIC">Public — listed in discovery</option>
                  <option value="PRIVATE">Private — only people with the link</option>
                </select>
              </FormField>
              {(group || circle) && (
                <div className="flex items-center gap-2 rounded-[12px] border border-hairline-strong bg-page px-3.5 py-2.5 text-sm text-ink">
                  <Users2 className="h-4 w-4 shrink-0 text-brand-ink" aria-hidden />
                  Posting under <span className="font-medium">{group?.name ?? circle?.name}</span>
                </div>
              )}
              {group && (
                <FormField label="Who can see this event" htmlFor="groupVisibility">
                  <select
                    id="groupVisibility"
                    className={fieldClass}
                    value={groupVisibility}
                    onChange={(e) => setGroupVisibility(e.target.value as GroupEventVisibility)}
                  >
                    <option value="PUBLIC">Public — anyone can see it</option>
                    <option value="MEMBERS_ONLY">Members only — just {group.name} members</option>
                  </select>
                </FormField>
              )}
              {circle && (
                <p className="text-xs text-muted">
                  Circle events are always members-only and won&apos;t appear in Discover — only {circle.name} members can see it.
                </p>
              )}
              <FormField label="Description" htmlFor="description" error={errors.description?.message}>
                <textarea id="description" rows={4} placeholder="What's the gathering about?" className={`${fieldClass} h-auto resize-y py-2.5`} {...register("description")} />
              </FormField>
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-ink">Banner image</span>
                <ImageUpload
                  type="banner"
                  alt="Gadaring banner preview"
                  label="Upload gadaring banner"
                  onUploaded={onBannerUploaded}
                  onRemove={bannerKey ? onBannerRemoved : undefined}
                />
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Starts" htmlFor="startDateTime" error={errors.startDateTime?.message}>
                  <Input id="startDateTime" type="datetime-local" aria-invalid={!!errors.startDateTime} {...register("startDateTime")} />
                </FormField>
                <FormField label="Ends" htmlFor="endDateTime" error={errors.endDateTime?.message}>
                  <Input id="endDateTime" type="datetime-local" aria-invalid={!!errors.endDateTime} {...register("endDateTime")} />
                </FormField>
              </div>
              <FormField label="Address" htmlFor="address" error={errors.address?.message}>
                <Input id="address" placeholder="12 Adetokunbo Ademola Crescent, Wuse 2, Abuja" aria-invalid={!!errors.address} {...register("address")} />
              </FormField>
              <div className="grid gap-4 sm:grid-cols-2">
                <FormField label="Latitude (optional)" htmlFor="latitude" error={errors.latitude?.message}>
                  <Input id="latitude" inputMode="decimal" placeholder="9.0765" {...register("latitude")} />
                </FormField>
                <FormField label="Longitude (optional)" htmlFor="longitude" error={errors.longitude?.message}>
                  <Input id="longitude" inputMode="decimal" placeholder="7.3986" {...register("longitude")} />
                </FormField>
              </div>
              <p className="text-xs text-faint">Tip: a lat/long lets your gadaring show up in &ldquo;near me&rdquo; searches. You can add map ping points after creating.</p>
            </>
          )}

          {step === 2 && (
            <>
              <FormField label="Participant limit (optional)" htmlFor="maxParticipants" error={errors.maxParticipants?.message}>
                <Input id="maxParticipants" inputMode="numeric" placeholder="200" {...register("maxParticipants")} />
              </FormField>
              <FormField label="Dress code (optional)" htmlFor="dressCode" error={errors.dressCode?.message}>
                <Input id="dressCode" placeholder="All-white attire" {...register("dressCode")} />
              </FormField>
              <FormField label="Good to know / FYIs (optional)" htmlFor="fyis" error={errors.fyis?.message}>
                <textarea id="fyis" rows={3} placeholder="Parking on site. No outside drinks." className={`${fieldClass} h-auto resize-y py-2.5`} {...register("fyis")} />
              </FormField>
            </>
          )}

          {step === 3 && (
            <>
              <FormField label="Ticket type" htmlFor="ticketKind" error={errors.ticketKind?.message}>
                <select id="ticketKind" className={fieldClass} disabled={restrictToFree} {...register("ticketKind")}>
                  <option value="FREE">Free entry</option>
                  {!restrictToFree && <option value="PAID">Paid</option>}
                </select>
              </FormField>
              {restrictToFree && (
                <p className="text-xs text-muted">
                  Circle events are free-only until you&apos;re a verified convener. Verify to enable paid tickets.
                </p>
              )}

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-ink">Ticket tiers</span>
                  <Button type="button" variant="secondary" size="sm" onClick={() => tiers.append({ name: "", type: isFree ? "FREE" : "GENERAL", priceNaira: 0, quantity: "" })}>
                    <Plus className="h-4 w-4" /> Add tier
                  </Button>
                </div>
                {/* Ticket tiers are entirely optional — skipping them is a normal,
                    supported path (EventsService#ensureDefaultTier), not a hidden
                    fallback the convener discovers by accident. */}
                <p className="text-xs text-faint">Skip this to publish with a free General Admission ticket.</p>
                {typeof errors.tiers?.message === "string" && <p className="text-sm text-coral-ink" role="alert">{errors.tiers.message}</p>}
                {tiers.fields.length === 0 && (
                  <p className="text-sm text-muted">No tiers added — this event will publish as free entry.</p>
                )}

                {tiers.fields.map((f, i) => (
                  <Card key={f.id} className="space-y-3 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium uppercase tracking-wide text-faint">Tier {i + 1}</span>
                      <button type="button" onClick={() => tiers.remove(i)} className="text-muted hover:text-coral-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded" aria-label={`Remove tier ${i + 1}`}>
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField label="Tier name" htmlFor={`tier-name-${i}`} error={errors.tiers?.[i]?.name?.message}>
                        <Input id={`tier-name-${i}`} placeholder="General admission" {...register(`tiers.${i}.name`)} />
                      </FormField>
                      <FormField label="Type" htmlFor={`tier-type-${i}`} error={errors.tiers?.[i]?.type?.message}>
                        <select id={`tier-type-${i}`} className={fieldClass} disabled={restrictToFree} {...register(`tiers.${i}.type`)}>
                          {TIER_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </FormField>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <FormField label={isFree ? "Price" : "Price (₦)"} htmlFor={`tier-price-${i}`} error={errors.tiers?.[i]?.priceNaira?.message}>
                        <Input id={`tier-price-${i}`} inputMode="numeric" placeholder="0" disabled={isFree} {...register(`tiers.${i}.priceNaira`)} />
                      </FormField>
                      <FormField label="Quantity (optional)" htmlFor={`tier-qty-${i}`} error={errors.tiers?.[i]?.quantity?.message}>
                        <Input id={`tier-qty-${i}`} inputMode="numeric" placeholder="Unlimited" {...register(`tiers.${i}.quantity`)} />
                      </FormField>
                    </div>
                  </Card>
                ))}
                {isFree && tiers.fields.length > 0 && <p className="text-xs text-faint">Free gadarings: every tier is priced at ₦0.</p>}
              </div>
            </>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button type="button" variant="ghost" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0 || isSubmitting}>
              Back
            </Button>
            {step < STEPS.length - 1 ? (
              <Button type="button" onClick={next}>Continue</Button>
            ) : (
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Creating…" : "Create draft"}</Button>
            )}
          </div>
        </Card>
      </form>
    </div>
  );
}
