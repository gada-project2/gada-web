"use server";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import { getTokens, setSession, clearSession } from "@/lib/auth/session";
import { getAuthErrorMessage } from "@/lib/auth/errors";
import type { ActionResult, TokenPair } from "@/lib/api/types";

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

export async function verifyOtp(email: string, otp: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/verify-otp", { method: "POST", body: { email, otp } });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

// step 3 — sets password and signs the user in. `role` is required by the API;
// we always default to PARTICIPANT (attend-capable) and never show a role picker.
export async function completeSignup(email: string, password: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/complete-signup", {
      method: "POST",
      body: { email, password, confirmPassword: password, role: "PARTICIPANT" },
    });
    await setSession(tokens);
    return { ok: true, next: DEFAULT_NEXT };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

export async function signInPassword(email: string, password: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/signin", { method: "POST", body: { email, password } });
    await setSession(tokens);
    return { ok: true, next: DEFAULT_NEXT };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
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

export async function signInOtp(email: string, otp: string): Promise<ActionResult> {
  try {
    const tokens = await apiFetch<TokenPair>("/auth/signin-otp", { method: "POST", body: { email, otp } });
    await setSession(tokens);
    return { ok: true, next: DEFAULT_NEXT };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

export async function forgotPassword(email: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/forgot-password", { method: "POST", body: { email } });
    return { ok: true, next: `/reset?email=${encodeURIComponent(email)}` };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
}

export async function resetPassword(email: string, otp: string, newPassword: string): Promise<ActionResult> {
  try {
    await apiFetch("/auth/reset-password", { method: "POST", body: { email, otp, newPassword } });
    return { ok: true, next: "/signin" };
  } catch (err) {
    return { ok: false, error: getAuthErrorMessage(err) };
  }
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
