import { switchUserPlanById } from "@/app/db/dbUtils";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { userId, isPrePaid } = body;

  const parsedUserId =
    typeof userId === "number" || (typeof userId === "string" && userId.trim() !== "")
      ? Number(userId)
      : NaN;
  if (!Number.isInteger(parsedUserId)) {
    return NextResponse.json({ error: "Valid userId is required" }, { status: 400 });
  }
  if (isPrePaid !== undefined && typeof isPrePaid !== "boolean") {
    return NextResponse.json(
      { error: "isPrePaid must be a boolean when provided" },
      { status: 400 },
    );
  }
  const result = await switchUserPlanById(parsedUserId, isPrePaid);
  if (!result) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Done", result }, { status: 201 });
}
