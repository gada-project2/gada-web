import { z } from "zod";

export const CONTACT_TOPICS = [
  "General enquiry",
  "Hosting & organising",
  "Tickets & payments",
  "Volunteering",
  "Press & partnerships",
  "Other",
] as const;

export const contactSchema = z.object({
  name: z.string().min(2, "Tell us your name"),
  email: z.email("Enter a valid email address"),
  topic: z.enum(CONTACT_TOPICS),
  message: z.string().min(10, "A little more detail helps").max(2000, "That's a bit long — please trim it"),
});

export type ContactValues = z.infer<typeof contactSchema>;
