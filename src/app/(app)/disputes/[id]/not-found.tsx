import { ShieldAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function DisputeNotFound() {
  return (
    <EmptyState
      icon={ShieldAlert}
      title="Dispute not available"
      description="This dispute doesn't exist, or it isn't one you filed."
      action={<ButtonLink href="/disputes" size="sm">My disputes</ButtonLink>}
    />
  );
}
