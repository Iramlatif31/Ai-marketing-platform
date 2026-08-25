import type { Metadata } from "next";
import { Suspense } from "react";
import { ResendVerificationNotice } from "@/features/auth/components/ResendVerificationNotice";

export const metadata: Metadata = { title: "Verify your email — AI Marketing Platform" };

export default function VerifyEmailPendingPage() {
  return (
    <Suspense>
      <ResendVerificationNotice />
    </Suspense>
  );
}
