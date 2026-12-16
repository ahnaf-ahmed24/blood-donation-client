import { createAuthClient } from "better-auth/react";

/**
 * Browser side of BetterAuth. Talks to `/api/auth/*` on this same origin
 * (handled by `app/api/auth/[...all]/route.ts`), so cookies stay first-party
 * and there is no CORS configuration needed for authentication.
 */
export const authClient = createAuthClient();

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  emailVerified?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
  // additional fields declared in src/lib/auth-server.ts
  role: "donor" | "volunteer" | "admin";
  status: "active" | "blocked";
  bloodGroup: string;
  district: string;
  upazila: string;
  avatar: string;
};

export type AuthSession = {
  user: AuthUser;
  session: { id: string; expiresAt: Date; createdAt: Date };
};

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export type BloodGroup = (typeof BLOOD_GROUPS)[number];
