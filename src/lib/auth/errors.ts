import "server-only";
import { ApiError } from "@/lib/api/client";

// Best-effort mapping of backend error codes → human-friendly copy. Exact code
// strings aren't documented in the spec, so we match a set of plausible codes,
// fall back to HTTP-status heuristics, and finally to the server's own message
// (which is already user-facing in this API).
const CODE_MESSAGES: Record<string, string> = {
  OTP_INVALID: "That code isn't right. Double-check it and try again.",
  INVALID_OTP: "That code isn't right. Double-check it and try again.",
  OTP_EXPIRED: "That code has expired. Request a new one.",
  EXPIRED_OTP: "That code has expired. Request a new one.",
  RATE_LIMITED: "Too many attempts. Please wait a moment and try again.",
  TOO_MANY_REQUESTS: "Too many attempts. Please wait a moment and try again.",
  USER_EXISTS: "An account with this email already exists. Try signing in instead.",
  EMAIL_EXISTS: "An account with this email already exists. Try signing in instead.",
  ACCOUNT_EXISTS: "An account with this email already exists. Try signing in instead.",
  INVALID_CREDENTIALS: "Email or password is incorrect.",
  USER_NOT_FOUND: "We couldn't find an account with that email.",
  ACCOUNT_NOT_VERIFIED: "Please verify your email before continuing.",
  UNVERIFIED: "Please verify your email before continuing.",
};

export function getAuthErrorMessage(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.code && CODE_MESSAGES[err.code]) return CODE_MESSAGES[err.code];
    switch (err.status) {
      case 429:
        return "Too many attempts. Please wait a moment and try again.";
      case 401:
        return "Email or password is incorrect.";
      case 409:
        return "An account with this email already exists. Try signing in instead.";
    }
    if (err.message) return err.message;
  }
  return "Something went wrong. Please try again.";
}
