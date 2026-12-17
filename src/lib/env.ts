/**
 * Public environment variables (the ones the browser is allowed to see).
 *
 * Next.js inlines every `NEXT_PUBLIC_*` value at build time, so this module is
 * safe to import from both client and server components. Nothing stored here
 * is a secret – anything in the browser bundle is readable by whoever loads
 * the page.
 *
 * Required values throw at import time with an actionable message instead of
 * silently falling back to `localhost`, which would appear to work in
 * development and break the moment the app is deployed.
 */

const SETUP_HINT =
  "Copy `.env.example` to `.env.local`, fill it in, then restart the dev server.";

/** Fails fast when a mandatory variable is missing or blank. */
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

/** Optional value normalised to `undefined` when blank, so `??` never sees "". */
function optional(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/* ------------------------------------------------------------------
   Required
   ------------------------------------------------------------------ */

/** Base URL of the Express API, without a trailing slash. */
export const API_BASE_URL = requireValue(
  process.env.NEXT_PUBLIC_API_URL,
  "NEXT_PUBLIC_API_URL",
  "it is the base URL of the Express API (e.g. http://localhost:5001/api)"
);

/* ------------------------------------------------------------------
   Optional integrations – the app degrades gracefully without them
   ------------------------------------------------------------------ */

/** ImageBB key for avatar uploads; empty means "generate initials instead". */
export const IMGBB_API_KEY = optional(process.env.NEXT_PUBLIC_IMGBB_API_KEY);

/** Stripe publishable key; empty means "use the demo checkout". */
export const STRIPE_PUBLISHABLE_KEY = optional(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
);

/** Contact + branding shown in the navbar, footer and metadata. */
export const SITE = {
  name: optional(process.env.NEXT_PUBLIC_SITE_NAME) ?? "LifeLink",
  url: optional(process.env.NEXT_PUBLIC_SITE_URL) ?? "http://localhost:3000",
  phone: optional(process.env.NEXT_PUBLIC_CONTACT_PHONE) ?? "+880 1700-000000",
  email:
    optional(process.env.NEXT_PUBLIC_CONTACT_EMAIL) ?? "hello@lifelink.example",
} as const;

/** Everything in one object, handy for logging a redacted config snapshot. */
export const publicEnv = {
  apiUrl: API_BASE_URL,
  imgbbApiKey: IMGBB_API_KEY,
  stripePublishableKey: STRIPE_PUBLISHABLE_KEY,
  site: SITE,
} as const;

export default publicEnv;
