"use server";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { getTokens, setSession, clearSession } from "@/lib/auth/session";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import type { ActionResult, TokenPair, OtpPurpose } from "@/lib/api/types";

const DEFAULT_NEXT = "/discover";

// signup → otp → complete-signup (step 1)
export async function signUp(email: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/signup", { method: "POST", body: { email } });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// resend the signup OTP
export async function resendOtp(email: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/send-otp", { method: "POST", body: { email } });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// POST /auth/verify-otp requires { email, code, purpose }. Only the signup flow
// calls this endpoint, so purpose defaults to "SIGNUP" (passed explicitly by the
// caller). The passwordless sign-in and reset flows use their own endpoints
// (/auth/signin-otp, /auth/reset-password), not verify-otp.
export async function verifyOtp(email: string, code: string, purpose: OtpPurpose = "SIGNUP"): Promise<ActionResult> {
  try {
    await apiFetch("/auth/verify-otp", { method: "POST", body: { email, code, purpose } });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// step 3 — sets the display name + password and signs the user in. Production
// requires displayName (1-80 chars).
export async function completeSignup(email: string, displayName: string, password: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/complete-signup", {
      method: "POST",
      body: { email, displayName, password },
    });
    await setSession(tokens);
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
  redirect(DEFAULT_NEXT); // cookie set above, then redirect (see signInPassword)
}

export async function signInPassword(email: string, password: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/signin", { method: "POST", body: { email, password } });
    await setSession(tokens);
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
  // Redirect from the server action AFTER the cookie is set, so the browser gets
  // Set-Cookie + the redirect in one response and follows it WITH the session
  // cookie. Must be outside try/catch — redirect() throws NEXT_REDIRECT.
  redirect(DEFAULT_NEXT);
}

// passwordless sign-in: send code, then verify it for tokens
export async function sendSignInOtp(email: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/send-signin-otp", { method: "POST", body: { email } });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// POST /auth/signin-otp requires { email, code } (the OTP field is `code`, not `otp`).
export async function signInOtp(email: string, code: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/signin-otp", { method: "POST", body: { email, code } });
    await setSession(tokens);
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
  redirect(DEFAULT_NEXT); // cookie set above, then redirect (see signInPassword)
}

export async function forgotPassword(email: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/forgot-password", { method: "POST", body: { email } });
    return { ok: true, next: `/reset?email=${encodeURIComponent(email)}` };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// POST /auth/reset-password requires { email, code, newPassword } (the OTP field
// is `code`, not `otp`). Resetting revokes ALL refresh tokens for the account.
export async function resetPassword(email: string, code: string, newPassword: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/reset-password", { method: "POST", body: { email, code, newPassword } });
    return { ok: true, next: "/signin" };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// After an authenticated user changes their own password, reset revokes this
// session's refresh token too — clear the (now-stale) cookies and send them to
// sign in again. redirect() throws NEXT_REDIRECT, so keep it outside try/catch.
export async function endSessionForPasswordChange(): Promise<void> {
  await clearSession();
  redirect("/signin?reason=password-changed");
}

// Best-effort server-side revoke, then always clear cookies and go home.
export async function logout(): Promise<void> {
  const { refreshToken } = await getTokens();
  if (refreshToken) {
    try {
      await apiFetch("/auth/logout", { method: "POST", body: { refreshToken } });
    } catch {
      // ignore — we clear the local session regardless
    }
  }
  await clearSession();
  redirect("/");
}
