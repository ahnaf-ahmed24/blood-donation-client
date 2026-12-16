import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { auth, ensureDb } from "@/lib/auth-server";

// Cache Components forbids the `runtime` / `dynamic` segment configs; this
// handler reads the session cookie so it is request-driven either way.

type ExtraFields = {
  role?: "donor" | "volunteer" | "admin";
  status?: "active" | "blocked";
  bloodGroup?: string;
  district?: string;
  upazila?: string;
  avatar?: string;
};

/**
 * Exchanges a BetterAuth session cookie for a signed JWT that the Express API
 * (`server/`) verifies with the same JWT_SECRET. This is what makes the private
 * APIs protected by "JWT with role based authentication".
 */
async function issueToken(request: Request) {
  try {
    await ensureDb();
    const session = await auth.api.getSession({ headers: request.headers });

    if (!session?.user) {
      return NextResponse.json(
        { success: false, message: "You must be signed in to get an access token" },
        { status: 401 }
      );
    }

    const user = session.user as typeof session.user & ExtraFields;
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return NextResponse.json(
        { success: false, message: "JWT_SECRET is not configured on the server" },
        { status: 500 }
      );
    }

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        role: user.role ?? "donor",
      },
      secret,
      {
        expiresIn: (process.env.JWT_EXPIRES_IN ?? "7d") as jwt.SignOptions["expiresIn"],
        issuer: "lifelink-api",
        audience: "lifelink-client",
      }
    );

    return NextResponse.json({
      success: true,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        avatar: user.avatar || user.image || "",
        bloodGroup: user.bloodGroup ?? "",
        district: user.district ?? "",
        upazila: user.upazila ?? "",
        role: user.role ?? "donor",
        status: user.status ?? "active",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Could not create an access token",
      },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  return issueToken(request);
}

export async function POST(request: Request) {
  return issueToken(request);
}
