export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { SetupAdminForm } from "@/components/admin/SetupAdminForm";

export default async function SetupPage() {
  if (process.env.DATABASE_URL) {
    const admin = await prisma.user.findFirst({ where: { role: "ADMIN" } });
    if (admin) redirect("/admin");
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-6 py-16">
      <SetupAdminForm />
    </div>
  );
}
