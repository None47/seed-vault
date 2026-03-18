import { NextResponse } from "next/server";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

class ApiAuthError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof ApiAuthError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof Error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ error: "Internal server error" }, { status: 500 });
}

export async function requireAuth() {
  const session = await getAuthSession();
  if (!session?.user?.id) throw new ApiAuthError("Unauthorized", 401);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      buyerProfile: true
    }
  });

  if (!user) throw new ApiAuthError("User not found", 401);
  return user;
}

export async function requireAdmin() {
  const user = await requireAuth();
  if (user.role !== "ADMIN") throw new ApiAuthError("Forbidden", 403);
  return user;
}

export async function requireActiveBuyer() {
  const user = await requireAuth();
  if (user.role !== "BUYER") throw new ApiAuthError("Forbidden", 403);
  if (user.status !== "ACTIVE") throw new ApiAuthError("Buyer account is not active", 403);
  return user;
}
