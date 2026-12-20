import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/auth";

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
}

export type RequireAuthResult =
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; response: NextResponse };

/**
 * Verifies the Auth.js session on the server for protected Route Handlers.
 */
export async function requireAuth(): Promise<RequireAuthResult> {
  const session = await auth();
  const userId = session?.user?.id;

  if (!userId) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication is required.",
          },
        },
        { status: 401 }
      ),
    };
  }

  return {
    ok: true,
    user: {
      id: userId,
      email: session.user?.email ?? "",
      name: session.user?.name ?? "User",
    },
  };
}
