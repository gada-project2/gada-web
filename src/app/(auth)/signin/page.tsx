import type { Metadata } from "next";
import { SignInForm } from "./sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { reason } = await searchParams;
  return (
    <div className="space-y-4">
      {reason === "password-changed" && (
        <p className="rounded-[12px] bg-brand-tint px-3.5 py-2.5 text-sm text-brand-ink" role="status">
          Password changed — please sign in again.
        </p>
      )}
      <SignInForm />
    </div>
  );
}
