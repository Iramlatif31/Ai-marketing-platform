"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { Alert, Button, Spinner } from "@/components/ui";
import styles from "./page.module.css";

export default function HomePage() {
  const { user, status, logout } = useAuth();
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

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  return (
    <div className={styles.center}>
      <h1 className={styles.title}>Welcome, {user?.name}</h1>
      <p className={styles.subtitle}>{user?.email}</p>

      {!user?.emailVerifiedAt && (
        <Alert variant="info">
          Your email isn&apos;t verified yet.{" "}
          <Link href={`/verify-email/pending?email=${encodeURIComponent(user?.email ?? "")}`} className={styles.link}>
            Resend the link
          </Link>
        </Alert>
      )}

      <div className={styles.actions}>
        <Link href="/settings/security" className={styles.link}>
          Security settings
        </Link>
        <Button type="button" variant="secondary" onClick={handleLogout}>
          Log out
        </Button>
      </div>
    </div>
  );
}
