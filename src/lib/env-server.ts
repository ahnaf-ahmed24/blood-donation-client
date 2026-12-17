/**
 * Server-only environment for the Next.js app (route handlers and server
 * components).
 *
 * None of these are prefixed with `NEXT_PUBLIC_`, so Next.js never inlines
 * them into a browser bundle – importing this file from a `"use client"`
 * component would yield `undefined` at runtime. It is only imported by
 * `src/lib/auth-server.ts` and `src/app/api/token/route.ts`.
 *
 * Secrets are never given a hardcoded fallback: a missing value fails loudly
 * at start-up instead of quietly running with a guessable default.
 */

const SETUP_HINT =
  "Copy `.env.example` to `.env.local`, fill it in, then restart the dev server.";

function requireValue(
  value: string | undefined,
  key: string,
  why: string
): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`[env] ${key} is not set – ${why}. ${SETUP_HINT}`);
  }
  return trimmed;
}

function optional(value: string | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

/** MongoDB connection string used by the BetterAuth adapter. */
export const MONGODB_URI = requireValue(
  process.env.MONGODB_URI,
  "MONGODB_URI",
  "it is the MongoDB connection string for the BetterAuth adapter"
);

/** BetterAuth signing secret – sessions are worthless without it. */
export const BETTER_AUTH_SECRET = requireValue(
  process.env.BETTER_AUTH_SECRET,
  "BETTER_AUTH_SECRET",
  "it signs BetterAuth sessions; generate one with `openssl rand -base64 32`"
);

/** Public origin of this Next.js app (BetterAuth cookie/callback base). */
export const BETTER_AUTH_URL = optional(
  process.env.BETTER_AUTH_URL,
  "http://localhost:3000"
);

/**
 * Shared secret used to sign the JWT handed to the Express API.
 * Must be byte-identical to `JWT_SECRET` in `server/.env`, otherwise every
 * private API call is rejected.
 */
export const JWT_SECRET = requireValue(
  process.env.JWT_SECRET,
  "JWT_SECRET",
  "it must match JWT_SECRET in server/.env so the API accepts our tokens"
);

/** Lifetime of the access token exchanged at `/api/token`. */
export const JWT_EXPIRES_IN = optional(process.env.JWT_EXPIRES_IN, "7d");

export const serverEnv = {
  mongodbUri: MONGODB_URI,
  betterAuthSecret: BETTER_AUTH_SECRET,
  betterAuthUrl: BETTER_AUTH_URL,
  jwtSecret: JWT_SECRET,
  jwtExpiresIn: JWT_EXPIRES_IN,
} as const;

export default serverEnv;
