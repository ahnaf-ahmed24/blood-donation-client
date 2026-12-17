"use client";

import Link from "next/link";

/**
 * Root error boundary – any uncaught render or data error in a segment below
 * the root layout lands here instead of a blank screen. `reset()` re-renders
 * the failed segment, which clears a transient API failure without a reload.
 */
export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="grid min-h-screen place-items-center bg-base-200/50 px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-base-300 bg-base-100 p-8 text-center shadow-lift">
        <span
          className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-error/10 text-2xl text-error"
          aria-hidden
        >
          ⚠
        </span>
        <h1 className="mt-4 text-xl font-extrabold tracking-tight">
          Something went wrong
        </h1>
        <p className="mt-2 break-words text-sm leading-relaxed text-base-content/60">
          {error.message || "An unexpected error occurred while loading this page."}
        </p>
        {error.digest && (
          <p className="mt-2 text-xs text-base-content/40">
            Reference: <span className="font-mono">{error.digest}</span>
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <button type="button" onClick={reset} className="btn btn-primary">
            Try again
          </button>
          <Link href="/" className="btn btn-ghost">
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}
