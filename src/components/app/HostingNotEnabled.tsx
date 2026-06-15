import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

// Shown when an account can't host yet. There is no convener-verification
// endpoint in the API yet, so we never fake verification — this is the honest
// dead-end with a path back. TODO(backend): wire a real convener-verify flow
// (NIN + DOB) once the endpoint ships, then retry create.
export function HostingNotEnabled({ detail }: { detail?: string }) {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Event hosting isn't enabled on your account yet"
      description={
        detail ??
        "Hosting gadarings requires a convener-enabled account. This is coming soon — for now, you can keep discovering and attending events."
      }
      action={<ButtonLink href="/discover" size="sm">Browse events</ButtonLink>}
    />
  );
}
