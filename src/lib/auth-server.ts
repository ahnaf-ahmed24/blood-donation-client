import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";
import {
  BETTER_AUTH_SECRET,
  BETTER_AUTH_URL,
  MONGODB_URI,
} from "./env-server";

/**
 * BetterAuth server instance (MongoDB adapter).
 *
 * This module is imported ONLY from server code (route handlers / server
 * components) – the browser talks to it through `src/lib/auth-client.ts`.
 * All secrets come from `src/lib/env-server.ts`, which refuses to start
 * without them.
 */

const client = new MongoClient(MONGODB_URI, {
  serverSelectionTimeoutMS: 10000,
});

let connection: Promise<MongoClient> | null = null;

/** Lazily open the connection and reuse it across hot-reloads / invocations. */
export function ensureDb(): Promise<MongoClient> {
  if (!connection) {
    connection = client.connect().catch((error) => {
      connection = null;
      throw error;
    });
  }
  return connection;
}

export const auth = betterAuth({
  appName: "LifeLink Blood Donation",
  secret: BETTER_AUTH_SECRET,
  baseURL: BETTER_AUTH_URL,
  database: mongodbAdapter(client.db()),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
    autoSignIn: true,
  },

  // Social login is explicitly NOT required by the assignment.
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
  },

  user: {
    additionalFields: {
      // Role/status are server-controlled: never accepted from the client.
      role: {
        type: "string",
        required: false,
        defaultValue: "donor",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      bloodGroup: { type: "string", required: true, input: true },
      district: { type: "string", required: true, input: true },
      upazila: { type: "string", required: true, input: true },
      avatar: { type: "string", required: true, input: true },
    },
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
  },
});

export type Session = typeof auth.$Infer.Session;
export default auth;
