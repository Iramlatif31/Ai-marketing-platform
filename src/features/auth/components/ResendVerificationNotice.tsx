"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { resendVerificationRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { Alert, Button } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";

const RESEND_COOLDOWN_SECONDS = 30;

export function ResendVerificationNotice() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") ?? "";
  const [sending, setSending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function handleResend() {
    if (!email) return;
    setSending(true);
    setError(null);
    try {
      await resendVerificationRequest(email);
      setSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
      const interval = setInterval(() => {
        setCooldown((value) => {
          if (value <= 1) {
            clearInterval(interval);
            return 0;
          }
          return value - 1;
        });
      }, 1000);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthCard
      title="Check your inbox"
      subtitle={email ? `We sent a verification link to ${email}` : "We sent you a verification link"}
      footer={
        <Link href="/login" className={formStyles.link}>
          Back to login
        </Link>
      }
    >
      {sent && <Alert variant="success">Verification email sent — check your inbox (and spam folder).</Alert>}
      {error && <Alert variant="error">{error}</Alert>}

      {email && (
        <Button type="button" variant="secondary" fullWidth onClick={handleResend} loading={sending} disabled={cooldown > 0}>
          {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend verification email"}
        </Button>
      )}
    </AuthCard>
  );
}
