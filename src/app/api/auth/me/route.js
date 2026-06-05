import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../../lib/db";
import { Session as MongoSession, User as MongoUser } from "../../../../lib/models";
import { cookies } from "next/headers";

export async function GET() {
  try {
    await dbConnect();

    const Session = isUsingFallback() ? LocalModels.Session : MongoSession;
    const User = isUsingFallback() ? LocalModels.User : MongoUser;

    const cookieStore = await cookies();
    const token = cookieStore.get("session-token")?.value;

    if (!token) {
      return NextResponse.json({ user: null });
    }

    // For local fallback, findOne only checks token (no $gt operator support)
    const activeSession = await Session.findOne({ token });

    if (!activeSession) {
      return NextResponse.json({ user: null });
    }

    // Check expiry manually for both local and mongo sessions
    if (activeSession.expiresAt && new Date(activeSession.expiresAt) < new Date()) {
      return NextResponse.json({ user: null });
    }

    // Look up user by session's userId
    let user = null;
    if (isUsingFallback()) {
      user = await LocalModels.User.findById(activeSession.userId);
    } else {
      user = await MongoUser.findById(activeSession.userId);
    }

    if (!user) {
      return NextResponse.json({ user: null });
    }

    return NextResponse.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Auth status query error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

export const dynamic = "force-dynamic";
