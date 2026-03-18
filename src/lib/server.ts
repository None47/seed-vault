import { redirect } from "next/navigation";
import { getAuthSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function requireAdmin() {
  const session = await getAuthSession();
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ADMIN") redirect("/dashboard");
  return session;
}

export async function requireBuyer() {
  const session = await getAuthSession();
  if (!session?.user) redirect("/login");
  if (session.user.role === "ADMIN") redirect("/admin");
  const buyer = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      buyerProfile: true,
      documents: true,
      addresses: true,
      cart: { include: { items: { include: { product: true } } } }
    }
  });
  if (!buyer) redirect("/login");
  return { session, buyer };
}

export function ensureBuyerAccess(status: string, pathname: string) {
  const allowedForInactive = new Set(["/dashboard", "/dashboard/kyc", "/dashboard/profile"]);
  if (status !== "ACTIVE" && !allowedForInactive.has(pathname)) {
    redirect("/dashboard/kyc");
  }
}
