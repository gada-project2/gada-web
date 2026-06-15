"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Navigation, Check, X } from "lucide-react";
import type { FindMeRequest } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { FormError } from "@/components/ui/Input";
import { LocationViewer } from "./LocationViewer";
import { respondFindMeAction } from "@/lib/safety/actions";

export function FindMeInbox({ initial }: { initial: FindMeRequest[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function respond(id: string, action: "accept" | "reject") {
    setError(null);
    startTransition(async () => {
      const res = await respondFindMeAction(id, action);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  if (initial.length === 0) {
    return (
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">Find Me requests</h2>
        <EmptyState
          icon={Navigation}
          title="No incoming requests"
          description="When an emergency contact asks to find you, it'll appear here for you to accept or reject."
        />
      </section>
    );
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-ink">Find Me requests</h2>
      <FormError>{error}</FormError>
      <div className="space-y-2">
        {initial.map((req) => {
          const name = req.sender?.displayName || "Someone";
          return (
            <Card key={req.id} className="space-y-3 p-4">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-tint text-sm font-semibold text-brand-ink">
                  {name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink">{name} wants to find you</p>
                  {req.gadaring?.name && <p className="text-xs text-muted">At {req.gadaring.name}</p>}
                  {/* Accepting shares YOUR location back with the sender. */}
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button size="sm" onClick={() => respond(req.id, "accept")} disabled={pending}>
                    <Check className="h-4 w-4" /> Accept
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => respond(req.id, "reject")} disabled={pending}>
                    <X className="h-4 w-4" /> Reject
                  </Button>
                </div>
              </div>
              {req.sender?.id && (
                <div className="border-t border-hairline pt-3">
                  <LocationViewer userId={req.sender.id} name={req.sender.displayName} />
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </section>
  );
}
