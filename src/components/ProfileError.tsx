"use client";

import { FiLogOut, FiRefreshCw } from "react-icons/fi";

interface Props {
  /** Human readable reason the profile could not be loaded. */
  message: string;
  onRetry: () => void;
  onSignOut?: () => void;
}

/**
 * Shown when BetterAuth has resolved a session but the profile could not be
 * fetched from the API.
 *
 * Without this state a single failed `/users/me` left the dashboard on an
 * endless "Loading your dashboard…" spinner with no way out — the loader is
 * correct while the request is in flight, but once it has failed the user
 * needs a retry and an escape hatch instead.
 */
export default function ProfileError({ message, onRetry, onSignOut }: Props) {
  return (
    <div className="grid min-h-[60vh] place-items-center p-6">
      <div className="w-full max-w-xl rounded-2xl border border-error/30 bg-error/5 p-8 text-center">
        <p className="font-semibold text-error">{message}</p>
        <p className="mt-2 text-sm text-base-content/60">
          Your session is still signed in — this is usually a temporary
          connection problem.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={onRetry} className="btn btn-primary btn-sm">
            <FiRefreshCw aria-hidden />
            Try again
          </button>
          {onSignOut && (
            <button type="button" onClick={onSignOut} className="btn btn-ghost btn-sm">
              <FiLogOut aria-hidden />
              Sign out
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
