import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../lib/db";
import { User as MongoUser } from "../../../lib/models";

function getUserModel() {
  return isUsingFallback() ? LocalModels.User : MongoUser;
}

export async function GET() {
  try {
    await dbConnect();
    const User = getUserModel();
    // Exclude password hashes for security
    const users = await User.find({}).select("-passwordHash -passwordSalt").sort({ createdAt: -1 });
    return NextResponse.json(users);
  } catch (error) {
    console.error("Users GET error:", error);
    return NextResponse.json({ error: "Database query error" }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await dbConnect();
    const User = getUserModel();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing user id parameter" }, { status: 400 });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "User deleted", deleted });
  } catch (error) {
    console.error("Users DELETE error:", error);
    return NextResponse.json({ error: "Database delete error" }, { status: 500 });
  }
}
