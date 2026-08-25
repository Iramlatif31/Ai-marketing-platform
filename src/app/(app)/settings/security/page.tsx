"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { ChangePasswordForm } from "@/features/auth/components/ChangePasswordForm";
import { ActiveSessionsList } from "@/features/auth/components/ActiveSessionsList";
import { Spinner } from "@/components/ui";
import styles from "./page.module.css";

export default function SecuritySettingsPage() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
    }
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className={styles.center}>
        <Spinner size={28} />
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <div className={styles.header}>
          <Link href="/" className={styles.backLink}>
            ← Back
          </Link>
          <h1 className={styles.title}>Security</h1>
        </div>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Change password</h2>
          <ChangePasswordForm />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Active sessions</h2>
          <ActiveSessionsList />
        </section>
      </div>
    </div>
  );
}
