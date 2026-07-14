import { NextResponse } from "next/server";
import { getHurricaneConditions } from "@/lib/hazard/sourceAdapters";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getHurricaneConditions());
}

