"use client";

import { forwardRef, type InputHTMLAttributes } from "react";
import styles from "./Input.module.css";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { invalid, className, ...rest },
  ref,
) {
  const classes = [styles.input, invalid ? styles.invalid : "", className ?? ""].filter(Boolean).join(" ");
  return <input ref={ref} className={classes} aria-invalid={invalid || undefined} {...rest} />;
});
