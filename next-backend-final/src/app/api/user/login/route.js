import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getClientPromise } from "@/lib/mongodb";
import { createToken } from "@/lib/auth";

export async function POST(req) {
  try {
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const client = await getClientPromise();
    const db = client.db(process.env.DB_NAME);
    const users = db.collection(process.env.USER_COLLECTION);

    const user = await users.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: "Invalid login" }, { status: 401 });
    }

    const ok = await bcrypt.compare(password, user.password);

    if (!ok) {
      return NextResponse.json({ error: "Invalid login" }, { status: 401 });
    }

    const token = createToken(user);

    return NextResponse.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("LOGIN_ERROR", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
