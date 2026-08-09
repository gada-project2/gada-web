import { Users2 } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function GroupNotFound() {
  return (
    <EmptyState
      icon={Users2}
      title="Group not found"
      description="This group doesn't exist or may have been deleted."
      action={<ButtonLink href="/groups" size="sm">All groups</ButtonLink>}
    />
  );
}
