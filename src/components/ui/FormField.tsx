"use client";

import { cloneElement, isValidElement, useId, type ReactElement } from "react";
import styles from "./FormField.module.css";

type FieldChildProps = {
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  invalid?: boolean;
};

type FormFieldProps = {
  label: string;
  error?: string;
  helperText?: string;
  children: ReactElement<FieldChildProps>;
};

export function FormField({ label, error, helperText, children }: FormFieldProps) {
  const inputId = useId();
  const messageId = useId();
  const message = error ?? helperText;

  const child = isValidElement(children)
    ? cloneElement(children, {
        id: inputId,
        "aria-describedby": message ? messageId : undefined,
        "aria-invalid": Boolean(error) || undefined,
        invalid: Boolean(error),
      })
    : children;

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      {child}
      {message && (
        <p id={messageId} className={error ? styles.error : styles.helper} role={error ? "alert" : undefined}>
          {message}
        </p>
      )}
    </div>
  );
}
