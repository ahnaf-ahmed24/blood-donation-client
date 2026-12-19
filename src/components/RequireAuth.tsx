"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import PageLoader from "@/components/PageLoader";
import ProfileError from "@/components/ProfileError";
import type { Role } from "@/types";

interface Props {
  children: ReactNode;
  /** When given, only these roles may see the page (others are sent back). */
  roles?: Role[];
}

/**
 * Guards every private route.
 *
 * Two rules from the brief are enforced here:
 *  1. The redirect only happens after BetterAuth has finished resolving the
 *     session, so reloading a private route as a logged-in user NEVER bounces
 *     to /login (no premature redirect while `isLoading` is true).
 *  2. Role restricted pages (admin / volunteer) render a loader until the
 *     authoritative profile arrives, then redirect unauthorized roles.
 */
export default function RequireAuth({ children, roles }: Props) {
  const { session, isLoading, profile, profileLoading, profileError, refreshProfile, signOut } =
    useAuth();
  const router = useRouter();

  const needsRoleCheck = Boolean(roles?.length);
  const authorized =
    !needsRoleCheck || !profile || roles!.includes(profile.role);

  useEffect(() => {
    if (isLoading) return; // still resolving – do not redirect yet

    if (!session) {
      const returnTo = `${window.location.pathname}${window.location.search}`;
      router.replace(`/login?next=${encodeURIComponent(returnTo)}`);
      return;
    }

    if (needsRoleCheck && !profileLoading && profile && !authorized) {
      router.replace("/dashboard");
    }
  }, [
    isLoading,
    session,
    profile,
    profileLoading,
    needsRoleCheck,
    authorized,
    router,
  ]);

  // Signed out → keep showing the loader until the redirect completes.
  if (isLoading || !session) return <PageLoader label="Checking your session…" />;

  // Signed in but we do not know the role yet.
  if (needsRoleCheck && profileLoading) {
    return <PageLoader label="Loading your dashboard…" />;
  }

  // The role check needs the profile and the request failed after its retries.
  // Offer a retry instead of spinning forever on a transient outage.
  if (needsRoleCheck && !profile) {
    return (
      <ProfileError
        message={profileError ?? "We could not load your profile."}
        onRetry={() => void refreshProfile()}
        onSignOut={() => void signOut()}
      />
    );
  }

  // Unauthorized role → redirect in flight, render nothing in the meantime.
  if (needsRoleCheck && !authorized) return null;

  return <>{children}</>;
}
