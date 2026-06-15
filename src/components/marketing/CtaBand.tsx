import { Container } from "@/components/ui/Container";
import { ButtonLink } from "@/components/ui/Button";

export function CtaBand() {
  return (
    <section className="py-20 sm:py-24">
      <Container>
        <div className="flex flex-col items-center gap-6 rounded-lg bg-brand-tint px-6 py-14 text-center sm:px-12">
          <div className="space-y-2">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">Ready to gather?</h2>
            <p className="mx-auto max-w-md text-muted">
              Join gada and discover events near you — or host your own in minutes.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/signup">Get started</ButtonLink>
            <ButtonLink href="/about" variant="secondary">Learn more</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
