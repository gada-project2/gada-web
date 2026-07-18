"use client";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { KeyRound } from "lucide-react";
import { useUser } from "@/app/(app)/user-context";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { forgotPassword, resetPassword, endSessionForPasswordChange } from "@/lib/auth/actions";

// Reuses the OTP reset flow with the session's own email. `code` is the reset
// endpoint's OTP field (6 digits).
const schema = z
  .object({
    code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
    newPassword: z.string().min(8, "Use at least 8 characters"),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });
type Values = z.infer<typeof schema>;

export function ChangePassword() {
  const user = useUser();
  const [sent, setSent] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, startSend] = useTransition();

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { code: "", newPassword: "", confirmPassword: "" },
  });

  function sendCode() {
    setSendError(null);
    startSend(async () => {
      const res = await forgotPassword(user.email);
      if (res.ok) {
        setSent(true);
        setNotice(`We sent a code to ${user.email}. Enter it below with your new password.`);
      } else {
        setSendError(res.error);
      }
    });
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-ink">Change password</h2>
      <Card className="space-y-4 p-5">
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-muted" aria-hidden />
          <p className="text-sm text-muted">
            We&apos;ll email a 6-digit code to <span className="font-medium text-ink">{user.email}</span>. Changing your
            password signs you out on all other devices.
          </p>
        </div>

        {!sent ? (
          <div className="space-y-2">
            {sendError && <p className="text-xs text-coral-ink" role="alert">{sendError}</p>}
            <Button size="sm" onClick={sendCode} disabled={sending}>{sending ? "Sending…" : "Send code"}</Button>
          </div>
        ) : (
          <form
            noValidate
            className="space-y-4"
            onSubmit={handleSubmit(async ({ code, newPassword }) => {
              setFormError(null);
              const res = await resetPassword(user.email, code, newPassword);
              if (!res.ok) { setFormError(res.error); return; }
              // Success revokes ALL refresh tokens — including this session's —
              // so clear the now-stale cookies and bounce to sign-in. The server
              // action redirects (this call won't return).
              await endSessionForPasswordChange();
            })}
          >
            {notice && <p className="rounded-[10px] bg-brand-tint px-3 py-2 text-sm text-brand-ink" role="status">{notice}</p>}
            <FormError>{formError}</FormError>
            <FormField label="Reset code" htmlFor="cp-code" error={errors.code?.message}>
              <Input id="cp-code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" className="text-center tracking-[0.5em]" aria-invalid={!!errors.code} {...register("code")} />
            </FormField>
            <FormField label="New password" htmlFor="cp-new" error={errors.newPassword?.message} hint="At least 8 characters.">
              <Input id="cp-new" type="password" autoComplete="new-password" placeholder="••••••••" aria-invalid={!!errors.newPassword} {...register("newPassword")} />
            </FormField>
            <FormField label="Confirm new password" htmlFor="cp-confirm" error={errors.confirmPassword?.message}>
              <Input id="cp-confirm" type="password" autoComplete="new-password" placeholder="••••••••" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
            </FormField>
            <div className="flex items-center gap-3">
              <Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Updating…" : "Update password"}</Button>
              <button
                type="button"
                onClick={sendCode}
                disabled={sending}
                className="rounded text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/40 disabled:text-faint disabled:no-underline"
              >
                {sending ? "Resending…" : "Resend code"}
              </button>
            </div>
          </form>
        )}
      </Card>
    </section>
  );
}
