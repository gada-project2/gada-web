"use server";
import { headers } from "next/headers";
import { Resend } from "resend";
import { contactSchema, type ContactValues } from "./schema";

// Minimal in-memory spam guard (per server instance, resets on restart).
// Keyed by ip+email; rejects repeat submissions within the window.
const RATE_WINDOW_MS = 30_000;
const recent = new Map<string, number>();

// Collapse CR/LF in single-line fields to avoid email header injection.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export async function contactSubmit(values: ContactValues): Promise<{ ok: boolean; error?: string }> {
  // 1) Never trust the client — re-validate server-side with the same schema.
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please check the form and try again." };
  }
  const { name, email, topic, message } = parsed.data;

  // 2) Rate guard.
  const hdrs = await headers();
  const ip = (hdrs.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim() || "unknown";
  const key = `${ip}:${email.toLowerCase()}`;
  const now = Date.now();
  const previous = recent.get(key);
  if (previous && now - previous < RATE_WINDOW_MS) {
    return { ok: false, error: "You just sent a message — please wait a moment before sending another." };
  }

  // 3) Read server-only config and build the Resend client lazily. Never hardcode
  //    or log the key. If unconfigured, fail honestly — do not pretend to send.
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  if (!apiKey || !to || !from) {
    console.warn("[contact] Email is not configured — set RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.");
    return { ok: false, error: "Email is not configured yet. Please reach us via the channels listed." };
  }

  // Throttle from here on, so repeat attempts within the window are rejected too.
  recent.set(key, now);

  // 4) Plain-text body (no HTML → no markup injection); single-line fields sanitised.
  const text = [
    "New contact enquiry from the gada website.",
    "",
    `Name:  ${oneLine(name)}`,
    `Email: ${oneLine(email)}`,
    `Topic: ${oneLine(topic)}`,
    "",
    "Message:",
    message.trim(),
  ].join("\n");

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      to,
      replyTo: oneLine(email),
      subject: `gada contact: ${oneLine(topic)}`,
      text,
    });
    if (error) {
      console.warn("[contact] Resend send failed:", error.message);
      return { ok: false, error: "We couldn't send your message right now. Please try again shortly." };
    }
  } catch (err) {
    console.warn("[contact] Resend threw:", err instanceof Error ? err.message : "unknown error");
    return { ok: false, error: "We couldn't send your message right now. Please try again shortly." };
  }

  return { ok: true };
}
