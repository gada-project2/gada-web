import type { Metadata } from "next";
import { Compass, CalendarPlus, HeartHandshake, Store } from "lucide-react";
import { Pill } from "@/components/ui/Pill";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "Services",
  description: "Discover and attend, create and host, volunteer by skill, and showcase your services as a vendor on gada.",
  openGraph: { title: "What you can do on gada", description: "Discover, host, volunteer and more.", type: "website" },
};

const OFFERINGS = [
  {
    icon: Compass,
    title: "Discover & attend",
    soon: false,
    body: "Browse gatherings near you by category, date, price and distance — no account needed to look. Grab free or paid tickets and check in with a QR code at the door.",
    points: ["Search and filter events", "Free and paid tickets", "Fast QR check-in"],
  },
  {
    icon: CalendarPlus,
    title: "Create & host",
    soon: false,
    body: "Publish a gadaring in under three minutes. Sell tickets on local rails and watch arrivals roll in on a live check-in dashboard.",
    points: ["Set up in under three minutes", "Tickets on local payment rails", "Live check-in dashboard"],
  },
  {
    icon: HeartHandshake,
    title: "Volunteer",
    soon: false,
    body: "Lend a hand at events you care about. Apply by skill, get clear instructions for your role, and build a history that travels with you.",
    points: ["Apply by skill", "Clear role instructions", "Build a volunteering history"],
  },
  {
    icon: Store,
    title: "Vendors",
    soon: false,
    body: "Showcase your services, pin a booth on the event map and list your prices for attendees in the vendor marketplace.",
    points: ["Showcase your services", "Pin a booth on the map", "Run attendee discounts"],
  },
];

export default function ServicesPage() {
  return (
    <>
      <Section className="pt-16 sm:pt-20">
        <div className="max-w-3xl space-y-5">
          <Pill tone="brand">What you can do</Pill>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            One platform for everyone who gathers.
          </h1>
          <p className="text-lg text-muted">
            Whether you&apos;re here to attend, to host, to help out or to sell — gada has a place for you.
          </p>
        </div>
      </Section>

      <Section className="pt-0">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {OFFERINGS.map((o) => (
            <Card key={o.title} className="space-y-4 p-6">
              <div className="flex items-center justify-between">
                <div className="grid h-11 w-11 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                  <o.icon className="h-5 w-5" aria-hidden />
                </div>
                {o.soon && <Pill tone="invited">Coming soon</Pill>}
              </div>
              <div className="space-y-2">
                <h2 className="text-xl font-semibold text-ink">{o.title}</h2>
                <p className="text-sm text-muted">{o.body}</p>
              </div>
              <ul className="space-y-1.5 text-sm text-muted">
                {o.points.map((p) => (
                  <li key={p} className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
