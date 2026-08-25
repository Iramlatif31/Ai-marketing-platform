"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerSchema, type RegisterInput } from "@/modules/auth/validators/auth.schemas";
import { registerRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { Button, FormField, Input, PasswordInput, Alert, Checkbox } from "@/components/ui";
import { AuthCard } from "./AuthCard";
import formStyles from "./AuthForm.module.css";
import fieldStyles from "./FieldError.module.css";

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const knownFields = ["name", "email", "password", "confirmPassword", "acceptTerms"] as const;

  async function onSubmit(values: RegisterInput) {
    setFormError(null);
    try {
      await registerRequest(values);
      router.push(`/verify-email/pending?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      if (!(err instanceof ApiRequestError)) {
        setFormError("Something went wrong. Please try again.");
        return;
      }

      if (!err.fieldErrors?.length) {
        setFormError(err.message);
        return;
      }

      for (const fieldError of err.fieldErrors) {
        if ((knownFields as readonly string[]).includes(fieldError.field)) {
          setError(fieldError.field as (typeof knownFields)[number], { message: fieldError.message });
        }
      }
    }
  }

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start building your marketing workspace"
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={formStyles.link}>
            Log in
          </Link>
        </>
      }
    >
      <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        {formError && <Alert variant="error">{formError}</Alert>}

        <FormField label="Full name" error={errors.name?.message}>
          <Input autoComplete="name" placeholder="Jane Doe" {...register("name")} />
        </FormField>

        <FormField label="Email" error={errors.email?.message}>
          <Input type="email" autoComplete="email" placeholder="you@company.com" {...register("email")} />
        </FormField>

        <FormField label="Password" error={errors.password?.message} helperText="At least 8 characters, with a letter and a number">
          <PasswordInput autoComplete="new-password" placeholder="••••••••" {...register("password")} />
        </FormField>

        <FormField label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" placeholder="••••••••" {...register("confirmPassword")} />
        </FormField>

        <div>
          <Checkbox label="I agree to the Terms of Service and Privacy Policy" {...register("acceptTerms")} />
          {errors.acceptTerms?.message && <p className={fieldStyles.error}>{errors.acceptTerms.message}</p>}
        </div>

        <Button type="submit" fullWidth loading={isSubmitting}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
