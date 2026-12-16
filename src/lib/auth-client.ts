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

/**
 * Registration payload for the custom `user.additionalFields` declared in
 * `auth-server.ts` (bloodGroup / district / upazila / avatar).
 *
 * `createAuthClient()` cannot see the server-side schema, so the extra fields
 * are declared here and cast once, in one place, instead of at every call site.
 */
export interface SignUpDonorInput {
  name: string;
  email: string;
  password: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  avatar: string;
}

/** BetterAuth sign-up with the LifeLink donor fields attached. */
export function signUpDonor(input: SignUpDonorInput) {
  return authClient.signUp.email(
    input as unknown as Parameters<typeof authClient.signUp.email>[0]
  );
}
