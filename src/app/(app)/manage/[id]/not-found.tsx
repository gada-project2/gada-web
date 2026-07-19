import { CalendarX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function ManageNotFound() {
  return (
    <EmptyState
      icon={CalendarX}
      title="Gadaring not found"
      description="This gadaring doesn't exist or isn't yours to manage."
      action={<ButtonLink href="/manage" size="sm">Your gadarings</ButtonLink>}
    />
  );
}
