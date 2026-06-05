import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../../lib/db";
import { Session as MongoSession } from "../../../../lib/models";
import { cookies } from "next/headers";

export async function POST() {
  try {
    await dbConnect();

    const Session = isUsingFallback() ? LocalModels.Session : MongoSession;

    const cookieStore = await cookies();
    const token = cookieStore.get("session-token")?.value;

    if (token) {
      await Session.deleteOne({ token });
    }

    // Clear session-token cookie
    cookieStore.delete("session-token");

    return NextResponse.json({ message: "Logged out successfully" });
  } catch (error) {
    console.error("Logout Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
