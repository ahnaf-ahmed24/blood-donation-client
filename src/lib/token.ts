/**
 * Access-token lifecycle.
 *
 * BetterAuth keeps the session in an httpOnly cookie. The Express API however
 * expects a signed JWT (assignment: "JWT verification to protect private
 * APIs"), so the cookie is exchanged for a JWT through `/api/token` and cached
 * in localStorage until it is about to expire.
 */

const TOKEN_KEY = "lifelink_access_token";
const REFRESH_SKEW_MS = 60_000; // refresh one minute before expiry

let inflight: Promise<string | null> | null = null;

export interface JwtClaims {
  sub?: string;
  email?: string;
  role?: "donor" | "volunteer" | "admin";
  iat?: number;
  exp?: number;
}

export function decodeToken(token: string): JwtClaims | null {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64)) as JwtClaims;
  } catch {
    return null;
  }
}

function isUsable(token: string | null): token is string {
  if (!token) return false;
  const claims = decodeToken(token);
  if (!claims?.exp) return false;
  return claims.exp * 1000 > Date.now() + REFRESH_SKEW_MS;
}

export function readCachedToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    return isUsable(token) ? token : null;
  } catch {
    return null;
  }
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* storage disabled – nothing to clean up */
  }
}

/** Calls `/api/token` (same origin, httpOnly cookie) and caches the JWT. */
export async function requestAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (inflight) return inflight;

  inflight = (async () => {
    try {
      const response = await fetch("/api/token", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
      });
      if (!response.ok) return null;
      const payload = (await response.json()) as { token?: string };
      if (!payload.token) return null;
      window.localStorage.setItem(TOKEN_KEY, payload.token);
      return payload.token;
    } catch {
      return null;
    } finally {
      inflight = null;
    }
  })();

  return inflight;
}

export async function getAccessToken(force = false): Promise<string | null> {
  if (!force) {
    const cached = readCachedToken();
    if (cached) return cached;
  }
  return requestAccessToken();
}

const tokenApi = { getAccessToken, clearAccessToken, decodeToken, readCachedToken };

export default tokenApi;
