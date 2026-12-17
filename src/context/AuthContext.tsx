"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authClient } from "@/lib/auth-client";
import useDeferredLoad from "@/hooks/useDeferredLoad";
import api from "@/lib/api";
import { clearAccessToken, getAccessToken } from "@/lib/token";
import type { ApiEnvelope, Profile } from "@/types";

interface AuthContextValue {
  /** BetterAuth session (null while signed out). */
  session: Awaited<ReturnType<typeof authClient.getSession>>["data"];
  /** true while BetterAuth is resolving the session – NEVER redirect during this. */
  isLoading: boolean;
  /** Authoritative profile (role/status) loaded from the Express API. */
  profile: Profile | null;
  profileLoading: boolean;
  isAuthenticated: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    try {
      const token = await getAccessToken();
      if (!token) {
        setProfile(null);
        return;
      }
      const response = await api.get<ApiEnvelope<Profile>>("/users/me");
      setProfile(response.data?.data ?? null);
    } catch {
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const syncAuth = useCallback(() => {
    // Wait for BetterAuth to settle – redirecting earlier would bounce a
    // logged-in user to /login every time a private route is reloaded.
    if (isPending) return;

    if (!session) {
      setProfile(null);
      clearAccessToken();
      setProfileLoading(false);
      return;
    }

    void loadProfile();
  }, [isPending, session, loadProfile]);

  // Deferred through the shared hook so the effect body performs no
  // synchronous state update (react-hooks/set-state-in-effect).
  useDeferredLoad(syncAuth);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearAccessToken();
      setProfile(null);
      await refetch();
    }
  }, [refetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      isLoading: isPending,
      profile,
      profileLoading,
      isAuthenticated: Boolean(session),
      refreshProfile: loadProfile,
      signOut,
    }),
    [session, isPending, profile, profileLoading, loadProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default AuthProvider;
