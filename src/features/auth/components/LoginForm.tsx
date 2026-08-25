"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginSchema, type LoginInput } from "@/modules/auth/validators/auth.schemas";
import { loginRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Button, FormField, Input, PasswordInput, Alert } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";

export function LoginForm() {
  const router = useRouter();
  const { refetch } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    try {
      await loginRequest(values);
      await refetch();
      router.push("/");
    } catch (err) {
      setFormError(err instanceof ApiRequestError ? err.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className={formStyles.link}>
            Create one
          </Link>
        </>
      }
    >
      <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} />
        </FormField>

        <FormField label="Password" error={errors.password?.message}>
          <PasswordInput autoComplete="current-password" placeholder="••••••••" {...register("password")} />
        </FormField>

        <div className={formStyles.row}>
          <Link href="/forgot-password" className={formStyles.link}>
            Forgot password?
          </Link>
        </div>

        <Button type="submit" fullWidth loading={isSubmitting}>
          Log in
        </Button>
      </form>
    </AuthCard>
  );
}
