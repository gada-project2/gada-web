import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { myApplications } from "@/lib/api/volunteers";
import type { VolunteerApplication, VolunteerApplicationStatus } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { formatEventDateShort } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Volunteering" };

function statusPill(status: VolunteerApplicationStatus) {
  if (status === "APPROVED") return <Pill tone="brand">Approved</Pill>;
  if (status === "REJECTED") return <Pill tone="coral">Not selected</Pill>;
  if (status === "SUSPENDED") return <Pill tone="coral">Suspended</Pill>;
  return <Pill tone="invited">Pending review</Pill>;
}

export default async function VolunteeringPage() {
  const applications: VolunteerApplication[] = await myApplications().catch(() => []);

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">Volunteering</h1>
        <p className="text-sm text-muted">Your volunteer applications across gadarings.</p>
      </header>

      {applications.length === 0 ? (
        <EmptyState
          icon={HeartHandshake}
          title="No applications yet"
          description="Find a gadaring recruiting volunteers and apply from its Volunteers tab."
          action={<ButtonLink href="/discover" size="sm">Browse gadarings</ButtonLink>}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((a) => {
            const eventId = a.gadaring?.id;
            const inner = (
              <Card className="flex items-center justify-between gap-3 p-4 transition-colors hover:border-hairline-strong">
                <div className="min-w-0">
                  <h3 className="line-clamp-1 font-semibold text-ink">{a.gadaring?.name ?? "Gadaring"}</h3>
                  <p className="text-sm text-muted">
                    {a.volunteerRole?.roleName ?? "Volunteer"}
                    {a.gadaring?.startDate ? ` · ${formatEventDateShort(a.gadaring.startDate)}` : ""}
                  </p>
                </div>
                {statusPill(a.status)}
              </Card>
            );
            return eventId ? (
              <Link key={a.id} href={`/events/${eventId}`} className="block outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded-lg">{inner}</Link>
            ) : (
              <div key={a.id}>{inner}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
