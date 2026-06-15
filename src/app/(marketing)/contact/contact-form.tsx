"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input, FormField, FormError } from "@/components/ui/Input";
import { contactSchema, CONTACT_TOPICS, type ContactValues } from "./schema";
import { contactSubmit } from "./actions";

const fieldClass =
  "h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30 aria-[invalid=true]:border-coral";

export function ContactForm() {
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: "General enquiry" },
  });

  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-hairline bg-surface px-6 py-12 text-center" role="status">
        <CheckCircle2 className="h-10 w-10 text-brand" aria-hidden />
        <h2 className="text-lg font-semibold text-ink">Thanks — we&apos;ll be in touch</h2>
        <p className="max-w-sm text-sm text-muted">
          We&apos;ve received your message and will get back to you soon. In the meantime, the channels on
          the right are the fastest way to reach us.
        </p>
      </div>
    );
  }

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setFormError(null);
        const res = await contactSubmit(values);
        if (!res.ok) { setFormError(res.error ?? "Something went wrong."); return; }
        setDone(true);
      })}
    >
      <FormError>{formError}</FormError>

      <FormField label="Name" htmlFor="name" error={errors.name?.message}>
        <Input id="name" autoComplete="name" placeholder="Your name" aria-invalid={!!errors.name} {...register("name")} />
      </FormField>

      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" aria-invalid={!!errors.email} {...register("email")} />
      </FormField>

      <FormField label="Topic" htmlFor="topic" error={errors.topic?.message}>
        <select id="topic" className={fieldClass} aria-invalid={!!errors.topic} {...register("topic")}>
          {CONTACT_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </FormField>

      <FormField label="Message" htmlFor="message" error={errors.message?.message}>
        <textarea
          id="message"
          rows={5}
          placeholder="How can we help?"
          aria-invalid={!!errors.message}
          className={`${fieldClass} h-auto resize-y py-2.5`}
          {...register("message")}
        />
      </FormField>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
