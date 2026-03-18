import { NextResponse } from "next/server";
import { checkOverdueCredits } from "@/lib/creditJobs";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const result = await checkOverdueCredits();
  return NextResponse.json({ success: true, ...result });
}
