"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { OtpResend } from "@/components/auth/otp-resend";
import { emailSchema, otpSchema, passwordSchema, type EmailValues, type OtpValues, type PasswordValues } from "@/lib/auth/schemas";
import { signUp, resendOtp, verifyOtp, completeSignup } from "@/lib/auth/actions";

type Step = "email" | "otp" | "password";

export function SignUpForm() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-ink">
          {step === "email" ? "Create your account" : step === "otp" ? "Check your email" : "Set a password"}
        </h1>
        <p className="text-sm text-muted">
          {step === "email" && "Enter your email to get started."}
          {step === "otp" && <>We sent a 6-digit code to <span className="font-medium text-ink">{email}</span>.</>}
          {step === "password" && "Almost there — secure your account."}
        </p>
      </header>

      {step === "email" && <EmailStep onDone={(e) => { setEmail(e); setStep("otp"); }} />}
      {step === "otp" && <OtpStep email={email} onVerified={() => setStep("password")} />}
      {step === "password" && <PasswordStep email={email} />}

      {step === "email" && (
        <p className="text-center text-sm text-muted">
          Already have an account?{" "}
          <Link href="/signin" className="font-medium text-brand-ink hover:underline">Sign in</Link>
        </p>
      )}
    </div>
  );
}

function EmailStep({ onDone }: { onDone: (email: string) => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EmailValues>({ resolver: zodResolver(emailSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ email }) => {
        setFormError(null);
        const res = await signUp(email);
        if (!res.ok) { setFormError(res.error); return; }
        onDone(email);
      })}
    >
      <FormError>{formError}</FormError>
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </FormField>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending code…" : "Continue"}</Button>
    </form>
  );
}

function OtpStep({ email, onVerified }: { email: string; onVerified: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<OtpValues>({ resolver: zodResolver(otpSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ otp }) => {
        setFormError(null);
        const res = await verifyOtp(email, otp);
        if (!res.ok) { setFormError(res.error); return; }
        onVerified();
      })}
    >
      <FormError>{formError}</FormError>
      <FormField label="Verification code" htmlFor="otp" error={errors.otp?.message}>
        <Input id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" className="text-center tracking-[0.5em]" autoFocus aria-invalid={!!errors.otp} {...register("otp")} />
      </FormField>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Verifying…" : "Verify"}</Button>
      <OtpResend onResend={() => resendOtp(email)} />
    </form>
  );
}

function PasswordStep({ email }: { email: string }) {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<PasswordValues>({ resolver: zodResolver(passwordSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ password }) => {
        setFormError(null);
        const res = await completeSignup(email, password);
        if (!res.ok) { setFormError(res.error); return; }
        router.replace(res.next ?? "/discover");
      })}
    >
      <FormError>{formError}</FormError>
      <FormField label="Password" htmlFor="password" error={errors.password?.message} hint="At least 8 characters.">
        <Input id="password" type="password" autoComplete="new-password" placeholder="••••••••" autoFocus aria-invalid={!!errors.password} {...register("password")} />
      </FormField>
      <FormField label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword?.message}>
        <Input id="confirmPassword" type="password" autoComplete="new-password" placeholder="••••••••" aria-invalid={!!errors.confirmPassword} {...register("confirmPassword")} />
      </FormField>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Creating account…" : "Create account"}</Button>
      <p className="text-center text-sm text-muted">
        Prefer no password?{" "}
        <Link href="/signin" className="font-medium text-brand-ink hover:underline">Sign in with a code</Link>
      </p>
    </form>
  );
}
