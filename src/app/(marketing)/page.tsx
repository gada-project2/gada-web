import type { Metadata } from "next";
import { Zap, QrCode, ShieldCheck, Users, Check, Compass, CalendarCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";
import { PhoneFrame } from "@/components/mock/PhoneFrame";
import { AppPreview } from "@/components/mock/AppPreview";

export const metadata: Metadata = {
  title: { absolute: "gada — let's gather, and arrive safely" },
  description: "Discover gadarings, buy tickets, volunteer and host gatherings across Nigeria — with verified check-in and safety built in.",
  openGraph: {
    title: "gada — let's gather, and arrive safely",
    description: "Discover, attend and host gatherings across Nigeria, safely.",
    type: "website",
  },
};

// TODO: replace placeholder stats with real figures once we have them.
const STATS = [
  { value: "Nationwide", label: "Gadarings across Nigeria" },
  { value: "Minutes", label: "To create and publish" },
  { value: "Built in", label: "Safety on every gadaring" },
];

const FEATURES = [
  { icon: Zap, title: "Create in minutes", body: "Publish a gadaring in under three minutes — schedule, tickets and details in one flow." },
  { icon: QrCode, title: "Verified check-in", body: "Every ticket carries a QR code, so check-in at the door is fast and fraud-resistant." },
  { icon: ShieldCheck, title: "Safety built in", body: "Emergency contacts and verified attendance help everyone arrive and gather safely." },
  { icon: Users, title: "Vendors & volunteers", body: "Bring your gadaring to life — recruit volunteers by skill and host vendors in one place." },
];

const STEPS = [
  { n: 1, icon: Compass, title: "Discover", body: "Browse gadarings near you by category, date and price — no account needed to look." },
  { n: 2, icon: CalendarCheck, title: "Attend safely", body: "Grab your ticket, add an emergency contact, and check in with your QR code." },
  { n: 3, icon: Sparkles, title: "Host", body: "Create your own gadaring, sell tickets on local rails, and manage attendees live." },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <Section className="pt-16 sm:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <Pill tone="brand">Now gathering across Nigeria</Pill>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
              Let&apos;s gather, and arrive <span className="text-brand">safely.</span>
            </h1>
            <p className="max-w-md text-lg text-muted">
              gada is where Nigeria gathers — discover gadarings, buy tickets, volunteer and host your own,
              with verified check-in and safety built into every gadaring.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/signup">Get started</ButtonLink>
              <ButtonLink href="/services" variant="secondary">For organisers</ButtonLink>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <div className="flex -space-x-2" aria-hidden>
                {["bg-brand-tint text-brand-ink", "bg-coral-tint text-coral-ink", "bg-invited-tint text-invited-ink", "bg-volunteering-tint text-volunteering-ink"].map((c, i) => (
                  <span key={i} className={`grid h-8 w-8 place-items-center rounded-full border-2 border-surface text-xs font-semibold ${c}`}>
                    {["A", "T", "C", "N"][i]}
                  </span>
                ))}
              </div>
              {/* TODO: replace with a real community figure. */}
              <p className="text-sm text-muted">Join a growing community of gatherers.</p>
            </div>
          </div>

          <div className="relative">
            <div className="absolute inset-0 -z-10 mx-auto h-72 w-72 rounded-full bg-brand-tint blur-3xl" aria-hidden />
            <PhoneFrame>
              <AppPreview />
            </PhoneFrame>
          </div>
        </div>
      </Section>

      {/* Stats band */}
      <section className="border-y border-hairline bg-surface py-14">
        <Container>
          <dl className="grid grid-cols-1 gap-8 text-center sm:grid-cols-3">
            {STATS.map((s) => (
              <div key={s.label} className="space-y-1">
                <dt className="text-3xl font-semibold tracking-tight text-ink">{s.value}</dt>
                <dd className="text-sm text-muted">{s.label}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Features grid */}
      <Section>
        <div className="mb-12 max-w-2xl space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">Everything you need to gather</h2>
          <p className="text-muted">From discovery to the door — gada handles tickets, people and safety so you can focus on the moment.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="space-y-3 p-5">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                <f.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="font-semibold text-ink">{f.title}</h3>
              <p className="text-sm text-muted">{f.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      {/* Safety spotlight */}
      <section className="bg-surface py-20 sm:py-24">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="space-y-5">
              <Pill tone="brand">Safety first</Pill>
              <h2 className="text-3xl font-semibold tracking-tight text-ink">Gather with peace of mind</h2>
              <p className="text-muted">
                Verified attendance keeps gatherings genuine, and an emergency-contact safety net means
                someone you trust is always a tap away.
              </p>
              <ul className="space-y-3">
                {[
                  "Verified check-in with a unique QR code on every ticket",
                  "Add emergency (ICE) contacts to your profile",
                  "Live location sharing and an in-app SOS are rolling out",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-ink">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Card className="space-y-4 p-6">
              <div className="flex items-center justify-between rounded-[12px] bg-brand-tint px-4 py-3">
                <div className="flex items-center gap-2 text-brand-ink">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                  <span className="text-sm font-medium">Checked in · 7:02 PM</span>
                </div>
                <Pill tone="brand">Verified</Pill>
              </div>
              <div className="flex items-center justify-between rounded-[12px] bg-coral-tint px-4 py-3">
                <div className="flex items-center gap-2 text-coral-ink">
                  <ShieldCheck className="h-5 w-5" aria-hidden />
                  <span className="text-sm font-medium">Emergency SOS</span>
                </div>
                <Pill tone="coral">Rolling out</Pill>
              </div>
              <p className="text-xs text-faint">A preview — live SOS and location sharing are coming soon.</p>
            </Card>
          </div>
        </Container>
      </section>

      {/* How it works */}
      <Section>
        <div className="mb-12 max-w-2xl space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">How it works</h2>
          <p className="text-muted">Three steps from curious to gathered.</p>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-semibold text-white">{s.n}</span>
                <s.icon className="h-5 w-5 text-brand-ink" aria-hidden />
              </div>
              <h3 className="text-lg font-semibold text-ink">{s.title}</h3>
              <p className="text-sm text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
