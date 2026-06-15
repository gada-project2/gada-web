import type { Metadata } from "next";
import { ShieldCheck, Zap, Handshake } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Pill } from "@/components/ui/Pill";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "About",
  description: "gada makes gatherings easy to organise and safe to attend in Nigeria — built on verified attendance and a real safety net.",
  openGraph: { title: "About gada", description: "Why we're building gada.", type: "website" },
};

const PRINCIPLES = [
  { icon: ShieldCheck, title: "Safety first", body: "Every decision starts with the people in the room. Verified attendance and emergency contacts aren't add-ons — they're the foundation." },
  { icon: Zap, title: "Speed", body: "Hosting should take minutes, not days. We remove the busywork so organisers can focus on the gathering itself." },
  { icon: Handshake, title: "Trust", body: "Real people, real events. Verification and clear histories build the trust that good gatherings depend on." },
];

export default function AboutPage() {
  return (
    <>
      <Section className="pt-16 sm:pt-20">
        <div className="max-w-3xl space-y-5">
          <Pill tone="brand">Our mission</Pill>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">
            Make gatherings easy to organise and safe to attend.
          </h1>
          <p className="text-lg text-muted">
            gada is built for the way Nigeria gathers — from concerts and conferences to community
            meet-ups and parties. We bring discovery, ticketing, volunteering and safety into one
            place, so showing up is simple and hosting is effortless.
          </p>
        </div>
      </Section>

      <section className="bg-surface py-20 sm:py-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-2">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">The problem</h2>
              <p className="text-muted">
                Organising a gathering means juggling chat threads, spreadsheets, payment links and
                guesswork at the door. And for everyone attending, safety is too often an afterthought —
                no easy way to verify an event is real, or to reach someone if things go wrong.
              </p>
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold tracking-tight text-ink">What makes gada different</h2>
              <p className="text-muted">
                We pair <span className="font-medium text-ink">verified attendance</span> with an{" "}
                <span className="font-medium text-ink">emergency-contact safety net</span>, wrapped in a
                social-professional hybrid where conveners, participants, volunteers and vendors all
                belong. It&apos;s discovery, tickets and trust — together.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <div className="mb-12 max-w-2xl space-y-3">
          <h2 className="text-3xl font-semibold tracking-tight text-ink">What we believe</h2>
          <p className="text-muted">The principles behind every gadaring.</p>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PRINCIPLES.map((p) => (
            <Card key={p.title} className="space-y-3 p-6">
              <div className="grid h-11 w-11 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                <p.icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="font-semibold text-ink">{p.title}</h3>
              <p className="text-sm text-muted">{p.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
