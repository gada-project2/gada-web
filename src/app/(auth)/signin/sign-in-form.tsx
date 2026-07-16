"use client";
import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { OtpResend } from "@/components/auth/otp-resend";
import { signInSchema, emailSchema, verifyOtpSchema, type SignInValues, type EmailValues, type VerifyOtpValues } from "@/lib/auth/schemas";
import { signInPassword, sendSignInOtp, signInOtp } from "@/lib/auth/actions";

export function SignInForm() {
  const [mode, setMode] = useState<"password" | "code">("password");
  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-ink">Welcome back</h1>
        <p className="text-sm text-muted">
          {mode === "password" ? "Sign in to continue." : "We'll email you a one-time code."}
        </p>
      </header>

      {mode === "password" ? <PasswordSignIn onUseCode={() => setMode("code")} /> : <CodeSignIn onUsePassword={() => setMode("password")} />}

      <p className="text-center text-sm text-muted">
        New to gada?{" "}
        <Link href="/signup" className="font-medium text-brand-ink hover:underline">Create an account</Link>
      </p>
    </div>
  );
}

function PasswordSignIn({ onUseCode }: { onUseCode: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ email, password }) => {
        setFormError(null);
        // On success the server action sets the cookie and redirects; only an
        // error object comes back here.
        const res = await signInPassword(email, password);
        if (res && !res.ok) setFormError(res.error);
      })}
    >
      <FormError>{formError}</FormError>
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </FormField>
      <FormField label="Password" htmlFor="password" error={errors.password?.message}>
        <Input id="password" type="password" autoComplete="current-password" placeholder="••••••••" aria-invalid={!!errors.password} {...register("password")} />
      </FormField>
      <div className="flex items-center justify-between text-sm">
        <button type="button" onClick={onUseCode} className="font-medium text-brand-ink hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded">Use a code instead</button>
        <Link href="/forgot" className="font-medium text-muted hover:text-ink">Forgot password?</Link>
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
    </form>
  );
}

function CodeSignIn({ onUsePassword }: { onUsePassword: () => void }) {
  const [email, setEmail] = useState<string | null>(null);

  if (!email) return <CodeRequest onSent={setEmail} onUsePassword={onUsePassword} />;

  return <CodeVerify email={email} onBack={() => setEmail(null)} />;
}

function CodeRequest({ onSent, onUsePassword }: { onSent: (email: string) => void; onUsePassword: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<EmailValues>({ resolver: zodResolver(emailSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ email }) => {
        setFormError(null);
        const res = await sendSignInOtp(email);
        if (!res.ok) { setFormError(res.error); return; }
        onSent(email);
      })}
    >
      <FormError>{formError}</FormError>
      <FormField label="Email" htmlFor="code-email" error={errors.email?.message}>
        <Input id="code-email" type="email" autoComplete="email" placeholder="you@example.com" autoFocus aria-invalid={!!errors.email} {...register("email")} />
      </FormField>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending code…" : "Send me a code"}</Button>
      <p className="text-center text-sm text-muted">
        <button type="button" onClick={onUsePassword} className="font-medium text-brand-ink hover:underline outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded">Use a password instead</button>
      </p>
    </form>
  );
}

function CodeVerify({ email, onBack }: { email: string; onBack: () => void }) {
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<VerifyOtpValues>({ resolver: zodResolver(verifyOtpSchema) });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async ({ code }) => {
        setFormError(null);
        // On success the server action sets the cookie and redirects.
        const res = await signInOtp(email, code);
        if (res && !res.ok) setFormError(res.error);
      })}
    >
      <p className="text-sm text-muted">Enter the 6-digit code sent to <span className="font-medium text-ink">{email}</span>.</p>
      <FormError>{formError}</FormError>
      <FormField label="Verification code" htmlFor="code-otp" error={errors.code?.message}>
        <Input id="code-otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="••••••" className="text-center tracking-[0.5em]" autoFocus aria-invalid={!!errors.code} {...register("code")} />
      </FormField>
      <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Signing in…" : "Sign in"}</Button>
      <OtpResend onResend={() => sendSignInOtp(email)} />
      <p className="text-center text-sm text-muted">
        <button type="button" onClick={onBack} className="font-medium text-muted hover:text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded">Use a different email</button>
      </p>
    </form>
  );
}
