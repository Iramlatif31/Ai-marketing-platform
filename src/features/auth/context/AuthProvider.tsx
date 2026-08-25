"use client";

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import { fetchCurrentUser, logoutRequest, refreshSession, type ClientUser } from "@/features/auth/api/auth-client";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

export type AuthContextValue = {
  user: ClientUser | null;
  status: AuthStatus;
  /** Re-checks the current session, e.g. right after login/register. */
  refetch: () => Promise<void>;
  /** Clears local auth state, e.g. after the user is logged out server-side. */
  clear: () => void;
  /** Revokes the current session server-side, then clears local auth state. */
  logout: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<ClientUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const loadCurrentUser = useCallback(async () => {
    try {
      const { user } = await fetchCurrentUser();
      setUser(user);
      setStatus("authenticated");
      return;
    } catch {
      // Access token cookie may just be expired; try a silent refresh once
      // before concluding the user is actually logged out.
    }

    try {
      await refreshSession();
      const { user } = await fetchCurrentUser();
      setUser(user);
      setStatus("authenticated");
    } catch {
      setUser(null);
      setStatus("unauthenticated");
    }
  }, []);

  useEffect(() => {
    void loadCurrentUser();
  }, [loadCurrentUser]);

  const clear = useCallback(() => {
    setUser(null);
    setStatus("unauthenticated");
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      clear();
    }
  }, [clear]);

  return (
    <AuthContext.Provider value={{ user, status, refetch: loadCurrentUser, clear, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
