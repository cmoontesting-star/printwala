import { NextResponse } from "next/server";
import { dbConnect } from "../../../../lib/db";
import { User } from "../../../../lib/models";
import { hashPassword } from "../../../../data/dbHelper";

export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json();
    const { name, email, password } = body;

    // Validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "Missing required fields (name, email, password)" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address" },
        { status: 400 }
      );
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Hash password
    const { salt, hash } = hashPassword(password);

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      passwordSalt: salt,
      passwordHash: hash,
      role: "customer" // Default role is customer
    });

    return NextResponse.json(
      { message: "Registration successful", user: { id: newUser._id, name: newUser.name, email: newUser.email, role: newUser.role } },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
