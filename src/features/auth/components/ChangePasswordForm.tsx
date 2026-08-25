"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { changePasswordSchema, type ChangePasswordInput } from "@/modules/auth/validators/auth.schemas";
import { changePasswordRequest, ApiRequestError } from "@/features/auth/api/auth-client";
import { Button, FormField, PasswordInput, Alert } from "@/components/ui";
import formStyles from "./AuthForm.module.css";

const CHANGE_PASSWORD_FIELDS = ["currentPassword", "newPassword", "confirmNewPassword"] as const;

export function ChangePasswordForm() {
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: ChangePasswordInput) {
    setFormError(null);
    setSuccess(false);
    try {
      await changePasswordRequest(values);
      setSuccess(true);
      reset();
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
        if ((CHANGE_PASSWORD_FIELDS as readonly string[]).includes(fieldError.field)) {
          setError(fieldError.field as (typeof CHANGE_PASSWORD_FIELDS)[number], { message: fieldError.message });
        }
      }
    }
  }

  return (
    <form className={formStyles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
      {formError && <Alert variant="error">{formError}</Alert>}
      {success && <Alert variant="success">Password updated. Other devices have been signed out.</Alert>}

      <FormField label="Current password" error={errors.currentPassword?.message}>
        <PasswordInput autoComplete="current-password" {...register("currentPassword")} />
      </FormField>

      <FormField
        label="New password"
        error={errors.newPassword?.message}
        helperText="At least 8 characters, with a letter and a number"
      >
        <PasswordInput autoComplete="new-password" {...register("newPassword")} />
      </FormField>

      <FormField label="Confirm new password" error={errors.confirmNewPassword?.message}>
        <PasswordInput autoComplete="new-password" {...register("confirmNewPassword")} />
      </FormField>

      <Button type="submit" loading={isSubmitting}>
        Update password
      </Button>
    </form>
  );
}
