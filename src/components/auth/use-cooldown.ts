"use client";
import { useCallback, useEffect, useState } from "react";

/** Countdown timer for OTP resend buttons. Call `start(seconds)` to (re)arm. */
export function useCooldown(initial = 0) {
  const [seconds, setSeconds] = useState(initial);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const start = useCallback((s = 45) => setSeconds(s), []);
  return { seconds, active: seconds > 0, start };
}
