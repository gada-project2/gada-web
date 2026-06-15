import { CalendarX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function ManageNotFound() {
  return (
    <EmptyState
      icon={CalendarX}
      title="Event not found"
      description="This event doesn't exist or isn't yours to manage."
      action={<ButtonLink href="/manage" size="sm">Your events</ButtonLink>}
    />
  );
}
