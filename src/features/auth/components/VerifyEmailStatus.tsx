"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { verifyEmailRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { Alert, Spinner } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";

type Status = "verifying" | "success" | "error";

export function VerifyEmailStatus() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [status, setStatus] = useState<Status>(token ? "verifying" : "error");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    verifyEmailRequest(token)
      .then(() => {
        if (!cancelled) setStatus("success");
      })
      .catch((err) => {
        if (cancelled) return;
        setMessage(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === "verifying") {
    return (
      <AuthCard title="Verifying your email" subtitle="This will only take a moment">
        <div className={formStyles.centerRow}>
          <Spinner size={28} />
        </div>
      </AuthCard>
    );
  }

  if (status === "success") {
    return (
      <AuthCard
        title="Email verified"
        subtitle="Your email address has been confirmed."
        footer={
          <Link href="/login" className={formStyles.link}>
            Continue to login
          </Link>
        }
      >
        <Alert variant="success">You're all set.</Alert>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Verification failed"
      subtitle="We couldn't verify your email"
      footer={
        <Link href="/verify-email/pending" className={formStyles.link}>
          Request a new link
        </Link>
      }
    >
      <Alert variant="error">{message ?? "This verification link is missing or invalid."}</Alert>
    </AuthCard>
  );
}
