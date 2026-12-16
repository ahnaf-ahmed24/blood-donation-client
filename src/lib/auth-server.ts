import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { MongoClient } from "mongodb";

/**
 * BetterAuth server instance (MongoDB adapter).
 *
 * This module is imported ONLY from server code (route handlers / server
 * components) – the browser talks to it through `src/lib/auth-client.ts`.
 */

const mongoUri =
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/lifelink";

const client = new MongoClient(mongoUri, {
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
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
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
