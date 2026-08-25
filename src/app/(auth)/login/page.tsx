import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = { title: "Log in — AI Marketing Platform" };

export default function LoginPage() {
  return <LoginForm />;
}
