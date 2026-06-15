import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { Section } from "@/components/marketing/Section";
import { CtaBand } from "@/components/marketing/CtaBand";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Answers about gada — getting started, tickets and payments, safety, organising, volunteers and vendors.",
  openGraph: { title: "gada FAQ", description: "Common questions, answered.", type: "website" },
};

type QA = { q: string; a: React.ReactNode };
const GROUPS: { title: string; items: QA[] }[] = [
  {
    title: "Getting started",
    items: [
      { q: "What is gada?", a: "gada is an events platform for Nigeria. You can discover gatherings (we call them gadarings), buy tickets, volunteer, join circles, and create and manage your own events — all in one place." },
      { q: "Is it free to use?", a: "Yes — browsing events and creating an account are free. Individual events may charge for tickets, set by the organiser. Free events are clearly marked." },
      { q: "Do I need an account?", a: "You can browse and view events without one. To buy a ticket, volunteer or host, you'll create a free account — it takes a minute." },
    ],
  },
  {
    title: "Tickets & payments",
    items: [
      { q: "How do tickets work?", a: "Organisers publish one or more ticket tiers (free or paid). When you get a ticket, it carries a unique QR code used for fast, fraud-resistant check-in at the door." },
      { q: "Which payment methods are supported?", a: "Paid tickets are processed in Nigerian naira through local payment rails — Paystack and Flutterwave — so you can pay with the cards and methods you already use." },
      { q: "Can I get a refund?", a: "Refunds follow the organiser's policy for each event, so check the event details before you buy. Automated in-app refunds are rolling out — until then, reach out to the organiser or our team for help." },
    ],
  },
  {
    title: "Safety",
    items: [
      { q: "What is verified check-in?", a: "Every ticket has a unique QR code. Organisers scan it at entry, which confirms the holder is genuine and keeps gatherings authentic and secure." },
      { q: "How do emergency contacts work?", a: "You can add emergency (ICE) contacts to your profile so trusted people are easy to reach. Live location sharing and an in-app SOS are rolling out and aren't available just yet." },
    ],
  },
  {
    title: "Organising",
    items: [
      { q: "How fast can I create an event?", a: "Most organisers publish a gadaring in under three minutes — set the schedule, location, ticket tiers and details in a single guided flow." },
      { q: "Can anyone host?", a: "Yes. Hosting is open to everyone after a quick verification step that helps keep events trustworthy for attendees." },
      { q: "How do I manage attendees?", a: "Your organiser dashboard shows ticket sales and a live check-in view, so you can see who has arrived in real time." },
    ],
  },
  {
    title: "Volunteers & vendors",
    items: [
      { q: "How do I volunteer?", a: "On an event that's recruiting, browse the open roles, apply by the skills you bring, and track your application status. Approved volunteers get clear instructions for their role." },
      { q: "Can vendors join?", a: "A vendor marketplace — showcase services, pin a booth and run discounts — is coming soon. It isn't available yet, but it's on the way." },
    ],
  },
];

export default function FaqPage() {
  return (
    <>
      <Section className="pt-16 sm:pt-20">
        <div className="max-w-2xl space-y-3">
          <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">Frequently asked questions</h1>
          <p className="text-lg text-muted">Everything you need to know about gathering on gada.</p>
        </div>

        <div className="mt-12 space-y-10">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-wide text-faint">{group.title}</h2>
              <div className="space-y-3">
                {group.items.map((item) => (
                  <details key={item.q} className="group rounded-lg border border-hairline bg-surface">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 outline-none focus-visible:ring-2 focus-visible:ring-brand/40 [&::-webkit-details-marker]:hidden">
                      <span className="font-medium text-ink">{item.q}</span>
                      <ChevronDown className="h-5 w-5 shrink-0 text-muted transition-transform group-open:rotate-180" aria-hidden />
                    </summary>
                    <div className="px-5 pb-5 text-sm leading-relaxed text-muted">{item.a}</div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <p className="mt-12 text-sm text-muted">
          Still have a question?{" "}
          <Link href="/contact" className="font-medium text-brand-ink hover:underline">Get in touch</Link>.
        </p>
      </Section>

      <CtaBand />
    </>
  );
}
