"use client";

import { forwardRef, type InputHTMLAttributes, type ReactNode } from "react";
import styles from "./Checkbox.module.css";

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: ReactNode;
};

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, id, className, ...rest },
  ref,
) {
  return (
    <label className={[styles.wrapper, className ?? ""].filter(Boolean).join(" ")} htmlFor={id}>
      <input ref={ref} type="checkbox" id={id} className={styles.input} {...rest} />
      <span className={styles.label}>{label}</span>
    </label>
  );
});
