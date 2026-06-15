import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils";

/** Vertical-rhythm wrapper for marketing sections. */
export function Section({
  id, className, containerClassName, children,
}: {
  id?: string; className?: string; containerClassName?: string; children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("py-20 sm:py-24", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
