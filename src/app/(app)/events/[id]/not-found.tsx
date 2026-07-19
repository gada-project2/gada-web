import { CalendarX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function GadaringNotFound() {
  return (
    <EmptyState
      icon={CalendarX}
      title="Gadaring not found"
      description="This gadaring may be private, cancelled, or no longer available."
      action={<ButtonLink href="/discover" size="sm">Back to discover</ButtonLink>}
    />
  );
}
