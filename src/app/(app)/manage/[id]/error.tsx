"use client";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function ManageDetailError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="Couldn't load this event"
      description="Something went wrong, or you may not have access to manage it."
      action={<Button variant="secondary" size="sm" onClick={reset}>Try again</Button>}
    />
  );
}
