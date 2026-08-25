import type { Metadata } from "next";
import { Suspense } from "react";
import { VerifyEmailStatus } from "@/features/auth/components/VerifyEmailStatus";

export const metadata: Metadata = { title: "Verify email — AI Marketing Platform" };

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailStatus />
    </Suspense>
  );
}
