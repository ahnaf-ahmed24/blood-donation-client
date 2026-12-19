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
import api, { apiErrorMessage } from "@/lib/api";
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
  /** Set when a signed-in user's profile could not be fetched after retries. */
  profileError: string | null;
  isAuthenticated: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, isPending, refetch } = authClient.useSession();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const loadProfile = useCallback(async () => {
    setProfileLoading(true);
    setProfileError(null);

    // A cold API instance can drop the very first request, so retry before
    // giving up. Without this a single transient failure left the dashboard on
    // an endless loader with no way out.
    let lastError: unknown = null;
    let loaded: Profile | null = null;
    let succeeded = false;

    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        // Force a fresh JWT on the retries: the cached one may be the one that
        // was just rejected.
        const token = await getAccessToken(attempt > 1);
        if (!token) throw new Error("no-access-token");

        const response = await api.get<ApiEnvelope<Profile>>("/users/me");
        loaded = response.data?.data ?? null;
        succeeded = true;
        break;
      } catch (error) {
        lastError = error;
      }
      if (attempt < 3) {
        await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
      }
    }

    setProfile(loaded);
    if (!succeeded) {
      setProfileError(
        lastError instanceof Error && lastError.message === "no-access-token"
          ? "Your session could not be verified – please sign in again."
          : apiErrorMessage(lastError, "We could not reach your profile.")
      );
    } else if (!loaded) {
      setProfileError("We could not read your profile.");
    }
    setProfileLoading(false);
  }, []);

  const syncAuth = useCallback(() => {
    // Wait for BetterAuth to settle – redirecting earlier would bounce a
    // logged-in user to /login every time a private route is reloaded.
    if (isPending) return;

    if (!session) {
      setProfile(null);
      setProfileError(null);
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
      profileError,
      isAuthenticated: Boolean(session),
      refreshProfile: loadProfile,
      signOut,
    }),
    [session, isPending, profile, profileLoading, profileError, loadProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

export default AuthProvider;
