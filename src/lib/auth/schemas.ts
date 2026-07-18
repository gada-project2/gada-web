import { z } from "zod";

const email = z.email("Enter a valid email address");
const otp = z.string().regex(/^\d{6}$/, "Enter the 6-digit code");
const newPassword = z.string().min(8, "Use at least 8 characters");

export const emailSchema = z.object({ email });
export type EmailValues = z.infer<typeof emailSchema>;

export const otpSchema = z.object({ otp });
export type OtpValues = z.infer<typeof otpSchema>;

// POST /auth/verify-otp — the API field is `code` (min 6 chars).
const code = z.string().min(6, "Enter the 6-digit code").max(6, "Enter the 6-digit code");
export const verifyOtpSchema = z.object({ code });
export type VerifyOtpValues = z.infer<typeof verifyOtpSchema>;

export const passwordSchema = z
  .object({
    displayName: z.string().min(1, "Enter your name").max(80, "Keep it under 80 characters"),
    password: newPassword,
    confirmPassword: z.string().min(1, "Confirm your password"),
  })
  .refine((d) => d.password === d.confirmPassword, { message: "Passwords don't match", path: ["confirmPassword"] });
export type PasswordValues = z.infer<typeof passwordSchema>;

export const signInSchema = z.object({ email, password: z.string().min(1, "Enter your password") });
export type SignInValues = z.infer<typeof signInSchema>;

export const forgotSchema = z.object({ email });
export type ForgotValues = z.infer<typeof forgotSchema>;

// The reset endpoint's OTP field is `code`; reuse the 6-digit `otp` validator.
export const resetSchema = z.object({ email, code: otp, newPassword });
export type ResetValues = z.infer<typeof resetSchema>;
