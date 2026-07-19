"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { verifyConvenerAction } from "@/lib/account/actions";

// Client-side 18+ check — a UX nicety; the backend is the source of truth.
function isAdultDob(dob: string): boolean {
  const d = new Date(dob);
  if (Number.isNaN(d.getTime())) return false;
  const now = new Date();
  if (d > now) return false;
  const eighteenAgo = new Date(now.getFullYear() - 18, now.getMonth(), now.getDate());
  return d <= eighteenAgo;
}

const schema = z.object({
  nin: z.string().regex(/^\d{11}$/, "Your NIN is exactly 11 digits"),
  dateOfBirth: z
    .string()
    .min(1, "Enter your date of birth")
    .refine((v) => !Number.isNaN(new Date(v).getTime()), "Enter a valid date")
    .refine(isAdultDob, "You must be at least 18 to host gadarings"),
});
type Values = z.infer<typeof schema>;

export function ConvenerVerifyForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { nin: "", dateOfBirth: "" } });

  async function onSubmit(values: Values) {
    setFormError(null);
    const res = await verifyConvenerAction(values.nin, values.dateOfBirth);
    if (res.ok) {
      setDone(true);
      // canConvene is now true — refresh so the /create gate re-renders CreateForm.
      router.refresh();
      return;
    }
    setFormError(res.error);
  }

  if (done) {
    return (
      <Card className="space-y-3 p-6 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-brand" aria-hidden />
        <h2 className="text-lg font-semibold text-ink">You&apos;re verified</h2>
        <p className="text-sm text-muted">Your convener account is ready — loading the gadaring form…</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-4 p-5 sm:p-6">
      <p className="flex items-start gap-2 rounded-[12px] bg-brand-tint px-3.5 py-3 text-sm text-brand-ink">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
        <span>We verify your identity to keep gada trustworthy for everyone. Your NIN is encrypted and never shared.</span>
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormError>{formError}</FormError>

        <FormField label="National Identity Number (NIN)" htmlFor="nin" error={errors.nin?.message} hint="Your 11-digit NIN">
          <Input
            id="nin"
            inputMode="numeric"
            autoComplete="off"
            maxLength={11}
            placeholder="12345678901"
            aria-invalid={!!errors.nin}
            {...register("nin")}
          />
        </FormField>

        <FormField label="Date of birth" htmlFor="dateOfBirth" error={errors.dateOfBirth?.message}>
          <Input id="dateOfBirth" type="date" aria-invalid={!!errors.dateOfBirth} {...register("dateOfBirth")} />
        </FormField>

        <p className="text-xs text-muted">
          Make sure your display name is accurate before verifying — it will be shown publicly as the gadaring host.{" "}
          <Link href="/profile" className="font-medium text-brand-ink hover:underline">Update your profile first →</Link>
        </p>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Verifying…" : "Verify & continue"}
        </Button>
      </form>
    </Card>
  );
}
