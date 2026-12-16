import { toNextJsHandler } from "better-auth/next-js";
import { auth, ensureDb } from "@/lib/auth-server";

// Cache Components (next.config.ts) does not allow the `runtime` / `dynamic`
// route segment configs – Node.js is the default and the handler is request
// driven (it reads cookies), so it is dynamic by nature.

const handlers = toNextJsHandler(auth.handler);

async function withDb(request: Request) {
  // Make sure MongoDB is reachable before BetterAuth touches it, otherwise the
  // very first request after a cold start would 500.
  await ensureDb();
  return request;
}

export async function GET(request: Request) {
  return handlers.GET(await withDb(request));
}

export async function POST(request: Request) {
  return handlers.POST(await withDb(request));
}
