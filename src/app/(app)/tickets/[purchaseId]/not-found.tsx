import { TicketX } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function TicketNotFound() {
  return (
    <EmptyState
      icon={TicketX}
      title="Ticket not found"
      description="This ticket doesn't exist or isn't yours to view."
      action={<ButtonLink href="/tickets" size="sm">My tickets</ButtonLink>}
    />
  );
}
