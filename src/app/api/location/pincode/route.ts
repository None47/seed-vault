import { NextRequest, NextResponse } from "next/server";
import { getPincodeDetails } from "@/lib/pincode";

export async function GET(request: NextRequest) {
  const pincode = request.nextUrl.searchParams.get("pincode");
  if (!pincode) return NextResponse.json({ valid: false }, { status: 400 });
  const details = await getPincodeDetails(pincode);
  return NextResponse.json(details);
}
