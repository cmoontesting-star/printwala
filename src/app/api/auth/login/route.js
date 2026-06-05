import { NextResponse } from "next/server";
import { dbConnect, isUsingFallback, LocalModels } from "../../../../lib/db";
import { User as MongoUser, Session as MongoSession } from "../../../../lib/models";
import { verifyPassword } from "../../../../data/dbHelper";
import crypto from "crypto";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    await dbConnect();
    const User = isUsingFallback() ? LocalModels.User : MongoUser;
    const Session = isUsingFallback() ? LocalModels.Session : MongoSession;
    const body = await req.json();
    const { email, password } = body;

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Please enter email and password" },
        { status: 400 }
      );
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Verify Password
    const isValid = verifyPassword(password, user.passwordSalt, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // Generate Session Token
    const sessionToken = crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7); // Session valid for 7 days

    // Save session in MongoDB
    await Session.create({
      token: sessionToken,
      userId: user._id,
      expiresAt
    });

    // Set secure cookie
    const cookieStore = await cookies();
    cookieStore.set("session-token", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt
    });

    return NextResponse.json({
      message: "Login successful",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
