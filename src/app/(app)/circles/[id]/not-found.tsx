import { Users } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";

export default function CircleNotFound() {
  return (
    <EmptyState
      icon={Users}
      title="Circle not found"
      description="This circle doesn't exist or you're not a member."
      action={<ButtonLink href="/circles" size="sm">Your circles</ButtonLink>}
    />
  );
}
