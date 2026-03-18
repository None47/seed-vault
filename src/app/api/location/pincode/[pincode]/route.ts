import { NextResponse } from "next/server";
import { getPincodeDetails } from "@/lib/pincode";

export async function GET(_: Request, { params }: { params: { pincode: string } }) {
  const details = await getPincodeDetails(params.pincode);
  return NextResponse.json(details);
}
