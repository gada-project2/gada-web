"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { OtpResend } from "@/components/auth/otp-resend";
import { resetSchema, type ResetValues } from "@/lib/auth/schemas";
import { resetPassword, forgotPassword } from "@/lib/auth/actions";

export function ResetForm({ initialEmail = "" }: { initialEmail?: string }) {
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, getValues, formState: { errors, isSubmitting } } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: initialEmail, code: "", newPassword: "" },
  });

  if (done) {
    return (
      <div className="space-y-5">
        <header className="space-y-1">
          <h1 className="text-xl font-semibold text-ink">Password updated</h1>
          <p className="text-sm text-muted">You can now sign in with your new password.</p>
        </header>
        <ButtonLink href="/signin" className="w-full">Go to sign in</ButtonLink>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-ink">Set a new password</h1>
        <p className="text-sm text-muted">Enter the code we emailed you and choose a new password.</p>
      </header>

      <form
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit(async ({ email, code, newPassword }) => {
          setFormError(null);
          const res = await resetPassword(email, code, newPassword);
          if (!res.ok) { setFormError(res.error); return; }
          setDone(true);
        })}
      >
        <FormError>{formError}</FormError>
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
        <FormField label="Reset code" htmlFor="code" error={errors.code?.message}>
          <Input id="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" className="text-center tracking-[0.5em]" aria-invalid={!!errors.code} {...register("code")} />
        </FormField>
        <FormField label="New password" htmlFor="newPassword" error={errors.newPassword?.message} hint="At least 8 characters.">
          <Input id="newPassword" type="password" autoComplete="new-password" placeholder="••••••••" aria-invalid={!!errors.newPassword} {...register("newPassword")} />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</Button>
        <OtpResend onResend={() => forgotPassword(getValues("email"))} />
      </form>

      <p className="text-center text-sm text-muted">
        <Link href="/signin" className="font-medium text-brand-ink hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
