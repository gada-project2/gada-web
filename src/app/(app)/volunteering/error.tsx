"use client";
import { TriangleAlert } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";

export default function VolunteeringError({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      icon={TriangleAlert}
      title="Couldn't load your applications"
      description="Something went wrong. Please try again."
      action={<Button variant="secondary" size="sm" onClick={reset}>Try again</Button>}
    />
  );
}
