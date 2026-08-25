import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/features/auth/components/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot password — AI Marketing Platform" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
