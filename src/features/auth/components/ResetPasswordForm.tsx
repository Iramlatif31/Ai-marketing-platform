"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { resetPasswordFormSchema, type ResetPasswordFormInput } from "@/modules/auth/validators/auth.schemas";
import { resetPasswordRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { Button, FormField, PasswordInput, Alert } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormInput>({ resolver: zodResolver(resetPasswordFormSchema) });

  if (!token) {
    return (
      <AuthCard title="Invalid link" subtitle="This password reset link is missing its token.">
        <Alert variant="error">Request a new link from the forgot password page.</Alert>
        <p>
          <Link href="/forgot-password" className={formStyles.link}>
            Request a new link
          </Link>
        </p>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title="Password updated" subtitle="You can now log in with your new password.">
        <Alert variant="success">All other devices have been signed out for your security.</Alert>
        <Button type="button" fullWidth onClick={() => router.push("/login")}>
          Go to login
        </Button>
      </AuthCard>
    );
  }

  async function onSubmit(values: ResetPasswordFormInput) {
    setFormError(null);
    try {
      await resetPasswordRequest({ token, ...values });
      setDone(true);
    } catch (err) {
      setFormError(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <AuthCard title="Choose a new password" subtitle="Enter a new password for your account">
      <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        <FormField
          label="New password"
          error={errors.password?.message}
          helperText="At least 8 characters, with a letter and a number"
        >
          <PasswordInput autoComplete="new-password" placeholder="••••••••" {...register("password")} />
        </FormField>

        <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" placeholder="••••••••" {...register("confirmPassword")} />
        </FormField>

        <Button type="submit" fullWidth loading={isSubmitting}>
          Reset password
        </Button>
      </form>
    </AuthCard>
  );
}
