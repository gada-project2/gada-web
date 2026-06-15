import type { Payment, PaymentStatus } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { formatNaira, formatEventDateShort } from "@/lib/utils";

function paymentPill(status: PaymentStatus) {
  if (status === "SUCCESS") return <Pill tone="brand">Paid</Pill>;
  if (status === "FAILED") return <Pill tone="coral">Failed</Pill>;
  return <Pill tone="invited">Pending</Pill>;
}

export function PaymentRow({ payment }: { payment: Payment }) {
  const when = payment.paidAt ?? payment.createdAt;
  return (
    <Card className="flex items-center justify-between gap-4 p-4">
      <div className="min-w-0">
        <p className="font-semibold text-ink">{formatNaira(payment.amountKobo)}</p>
        <p className="text-xs text-faint">
          {payment.provider}
          {when ? ` · ${formatEventDateShort(when)}` : ""}
        </p>
      </div>
      {paymentPill(payment.status)}
    </Card>
  );
}
