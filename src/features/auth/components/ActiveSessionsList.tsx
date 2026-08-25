"use client";

import { useCallback, useEffect, useState } from "react";
import {
  listSessionsRequest,
  revokeSessionRequest,
  ApiRequestError,
  type ClientSession,
} from "@/features/auth/api/auth-client";
import { Alert, Button, Spinner } from "@/components/ui";
import formStyles from "./AuthForm.module.css";
import styles from "./ActiveSessionsList.module.css";

function describeDevice(userAgent: string | null): string {
  if (!userAgent) return "Unknown device";

  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /Chrome\//.test(userAgent)
      ? "Chrome"
      : /Firefox\//.test(userAgent)
        ? "Firefox"
        : /Safari\//.test(userAgent)
          ? "Safari"
          : "Browser";

  const os = /Windows/.test(userAgent)
    ? "Windows"
    : /Mac OS X/.test(userAgent)
      ? "macOS"
      : /Android/.test(userAgent)
        ? "Android"
        : /iPhone|iPad/.test(userAgent)
          ? "iOS"
          : /Linux/.test(userAgent)
            ? "Linux"
            : "Unknown OS";

  return `${browser} on ${os}`;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function ActiveSessionsList() {
  const [sessions, setSessions] = useState<ClientSession[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revokingId, setRevokingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { sessions } = await listSessionsRequest();
      setSessions(sessions);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Could not load sessions.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRevoke(id: string) {
    setRevokingId(id);
    setError(null);
    try {
      await revokeSessionRequest(id);
      await load();
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Could not revoke that session.");
    } finally {
      setRevokingId(null);
    }
  }

  if (error) return <Alert variant="error">{error}</Alert>;

  if (!sessions) {
    return (
      <div className={formStyles.centerRow}>
        <Spinner size={24} />
      </div>
    );
  }

  if (sessions.length === 0) {
    return <p className={styles.empty}>No active sessions.</p>;
  }

  return (
    <div className={styles.list}>
      {sessions.map((session) => (
        <div className={styles.row} key={session.id}>
          <div className={styles.info}>
            <span className={styles.device}>
              {describeDevice(session.userAgent)}
              {session.isCurrent && <span className={styles.badge}>This device</span>}
            </span>
            <span className={styles.meta}>
              {session.ipAddress ?? "Unknown IP"} · last used {formatRelativeTime(session.lastUsedAt)}
            </span>
          </div>
          {!session.isCurrent && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => handleRevoke(session.id)}
              loading={revokingId === session.id}
            >
              Log out
            </Button>
          )}
        </div>
      ))}
    </div>
  );
}
