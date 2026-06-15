import type { Metadata } from "next";
import { Mail, MapPin, Camera, X, Clock } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Section } from "@/components/marketing/Section";
import { ContactForm } from "./contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with the gada team — questions, hosting help, partnerships and press.",
  openGraph: { title: "Contact gada", description: "We'd love to hear from you.", type: "website" },
};

export default function ContactPage() {
  return (
    <Section className="pt-16 sm:pt-20">
      <div className="max-w-2xl space-y-3">
        <h1 className="text-4xl font-semibold leading-tight tracking-tight text-ink sm:text-5xl">Get in touch</h1>
        <p className="text-lg text-muted">
          Questions, ideas, or need a hand hosting? Send us a note — or reach us directly through the
          channels below.
        </p>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div>
          <ContactForm />
        </div>

        <div className="space-y-6">
          {/* TODO: replace all placeholder contact details below with real values. */}
          <Card className="space-y-5 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-faint">Direct channels</h2>

            <a href="mailto:hello@gadaapp.com" className="flex items-start gap-3 outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                <Mail className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">Email</span>
                <span className="block text-sm text-muted">hello@gadaapp.com</span>
              </span>
            </a>

            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                <MapPin className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">Location</span>
                <span className="block text-sm text-muted">Abuja, Nigeria</span>
              </span>
            </div>

            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-brand-tint text-brand-ink">
                <Clock className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <span className="block text-sm font-medium text-ink">Response time</span>
                <span className="block text-sm text-muted">We usually reply within 1–2 business days.</span>
              </span>
            </div>
          </Card>

          <Card className="space-y-3 p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-faint">Follow along</h2>
            <div className="flex gap-3">
              <a href="#" aria-label="gada on Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-hairline-strong text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40">
                <Camera className="h-5 w-5" aria-hidden />
              </a>
              <a href="#" aria-label="gada on Twitter / X" className="grid h-10 w-10 place-items-center rounded-full border border-hairline-strong text-muted outline-none transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40">
                <X className="h-5 w-5" aria-hidden />
              </a>
            </div>
            <p className="text-xs text-faint">Social links are placeholders — to be replaced before launch.</p>
          </Card>
        </div>
      </div>
    </Section>
  );
}
