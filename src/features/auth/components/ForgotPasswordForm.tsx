"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/modules/auth/validators/auth.schemas";
import { forgotPasswordRequest } from "@/features/auth/api/auth-client";
import { Button, FormField, Input, Alert } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";

export function ForgotPasswordForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(values: ForgotPasswordInput) {
    // Always succeed from the UI's perspective — the backend never reveals
    // whether the email is actually registered, so neither should this form.
    await forgotPasswordRequest(values.email).catch(() => {});
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <AuthCard
        title="Check your email"
        subtitle="If that email has an account, we've sent a reset link."
        footer={
          <Link href="/login" className={formStyles.link}>
            Back to login
          </Link>
        }
      >
        <Alert variant="success">
          Follow the link in the email to choose a new password. It expires in a little while, so use it soon.
        </Alert>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link"
      footer={
        <>
          Remembered it?{" "}
          <Link href="/login" className={formStyles.link}>
            Back to login
          </Link>
        </>
      }
    >
      <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} />
        </FormField>

        <Button type="submit" fullWidth loading={isSubmitting}>
          Send reset link
        </Button>
      </form>
    </AuthCard>
  );
}
