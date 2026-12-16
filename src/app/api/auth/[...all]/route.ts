import { toNextJsHandler } from "better-auth/next-js";
import { auth, ensureDb } from "@/lib/auth-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
