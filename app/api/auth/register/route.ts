import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { findByEmail, findByUsername, createUser } from "@/lib/users-db"
import { signToken, COOKIE_OPTIONS } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { username, email, password } = await req.json()

    if (!username || !email || !password)
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })

    if (password.length < 6)
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 })

    if (findByEmail(email))
      return NextResponse.json({ error: "Email already registered" }, { status: 409 })

    if (findByUsername(username))
      return NextResponse.json({ error: "Username already taken" }, { status: 409 })

    const passwordHash = await bcrypt.hash(password, 10)
    const user = createUser({ username, email, passwordHash })

    const token = signToken({ userId: user.id, username: user.username, email: user.email })

    const res = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username, email: user.email },
    })
    res.cookies.set({ ...COOKIE_OPTIONS, value: token })
    return res
  } catch (err) {
    return NextResponse.json({ error: "Registration failed" }, { status: 500 })
  }
}
