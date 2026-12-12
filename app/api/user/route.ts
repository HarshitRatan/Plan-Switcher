import { getAllUsers, getUserById } from "@/app/db/dbUtils";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("id");
  if (userId) {
    const parsedId = Number(userId);
    if (!Number.isInteger(parsedId)) {
      return NextResponse.json({ error: "Invalid user id" }, { status: 400 });
    }
    const user = await getUserById(parsedId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    return NextResponse.json({ user }, { status: 200 });
  } else {
    const allusers = await getAllUsers();
    return NextResponse.json({ allusers }, { status: 200 });
  }
}
