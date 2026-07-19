"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { Spinner } from "@/components/ui/Spinner";
import { ButtonLink } from "@/components/ui/Button";
import { checkPayment } from "@/lib/tickets/actions";

const MAX_TRIES = 20;
const INTERVAL = 3000;

type Phase = "checking" | "success" | "failed" | "timeout";

export function ReturnPoller({ reference }: { reference: string }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("checking");
  const triesRef = useRef(0);

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      if (cancelled) return;
      triesRef.current += 1;
      try {
        const { status } = await checkPayment(reference);
        if (cancelled) return;
        if (status === "SUCCESS") {
          setPhase("success");
          // verify returns a payment, not a purchaseId — land on My tickets,
          // where the newly issued ticket appears.
          timer = setTimeout(() => router.replace("/tickets?tab=upcoming"), 1200);
          return;
        }
        if (status === "FAILED") {
          setPhase("failed");
          return;
        }
      } catch {
        // transient — keep polling until we hit the cap
      }
      if (triesRef.current >= MAX_TRIES) {
        setPhase("timeout");
        return;
      }
      timer = setTimeout(poll, INTERVAL);
    }

    poll();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [reference, router]);

  if (phase === "checking") {
    return (
      <Wrap>
        <Spinner className="h-8 w-8" />
        <h1 className="text-xl font-semibold text-ink">Confirming your payment…</h1>
        <p className="text-sm text-muted">This can take a few seconds. Please don&apos;t close this page.</p>
      </Wrap>
    );
  }

  if (phase === "success") {
    return (
      <Wrap>
        <CheckCircle2 className="h-10 w-10 text-brand" aria-hidden />
        <h1 className="text-xl font-semibold text-ink">Payment confirmed</h1>
        <p className="text-sm text-muted">Taking you to your ticket…</p>
      </Wrap>
    );
  }

  if (phase === "failed") {
    return (
      <Wrap>
        <XCircle className="h-10 w-10 text-coral" aria-hidden />
        <h1 className="text-xl font-semibold text-ink">Payment didn&apos;t go through</h1>
        <p className="text-sm text-muted">No charge was completed. You can try again from the gadaring.</p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <ButtonLink href="/discover">Browse gadarings</ButtonLink>
          <ButtonLink href="/tickets" variant="secondary">My tickets</ButtonLink>
        </div>
      </Wrap>
    );
  }

  return (
    <Wrap>
      <Clock className="h-10 w-10 text-muted" aria-hidden />
      <h1 className="text-xl font-semibold text-ink">Still processing</h1>
      <p className="text-sm text-muted">
        We haven&apos;t heard back from the gateway yet. Your ticket will appear in My tickets as soon as
        the payment is confirmed.
      </p>
      <ButtonLink href="/tickets">Go to My tickets</ButtonLink>
    </Wrap>
  );
}

function Wrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 py-20 text-center" role="status" aria-live="polite">
      {children}
    </div>
  );
}
