"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { forgotSchema, type ForgotValues } from "@/lib/auth/schemas";
import { forgotPassword } from "@/lib/auth/actions";

export function ForgotForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ForgotValues>({ resolver: zodResolver(forgotSchema) });

  return (
    <div className="space-y-5">
      <header className="space-y-1">
        <h1 className="text-xl font-semibold text-ink">Reset your password</h1>
        <p className="text-sm text-muted">Enter your email and we&apos;ll send you a reset code.</p>
      </header>

      <form
        noValidate
        className="space-y-4"
        onSubmit={handleSubmit(async ({ email }) => {
          setFormError(null);
          const res = await forgotPassword(email);
          if (!res.ok) { setFormError(res.error); return; }
          router.push(res.next ?? "/reset");
        })}
      >
        <FormError>{formError}</FormError>
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" autoFocus aria-invalid={!!errors.email} {...register("email")} />
        </FormField>
        <Button type="submit" className="w-full" disabled={isSubmitting}>{isSubmitting ? "Sending code…" : "Send reset code"}</Button>
      </form>

      <p className="text-center text-sm text-muted">
        Remembered it?{" "}
        <Link href="/signin" className="font-medium text-brand-ink hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
