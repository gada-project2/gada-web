import { ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { ConvenerVerifyForm } from "@/components/app/ConvenerVerifyForm";

// Shown when an account can't host yet. Hosting is gated on `canConvene`; the
// path forward is convener verification (NIN + DOB via POST /users/me/convener/
// verify), which flips the capability. `detail` lets callers explain context
// (e.g. a 403 hit on create submit).
export function HostingNotEnabled({ detail }: { detail?: string }) {
  return (
    <div className="mx-auto max-w-md space-y-6">
      <header className="space-y-2 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-tint text-brand-ink">
          <ShieldCheck className="h-6 w-6" aria-hidden />
        </span>
        <h1 className="text-xl font-semibold tracking-tight text-ink">Become a convener</h1>
        <p className="text-sm text-muted">
          {detail ??
            "Hosting gadarings requires a verified convener account. Verify your identity below to start creating gadarings."}
        </p>
      </header>

      <p className="text-center text-sm text-muted">
        To host gadarings on gada, verify your identity below. This takes less than a minute and only needs to be done once.
      </p>

      <ConvenerVerifyForm />

      <p className="text-center">
        <ButtonLink href="/discover" variant="ghost" size="sm">Browse gadarings instead</ButtonLink>
      </p>
    </div>
  );
}
