import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { findByEmail } from "@/lib/users-db"
import { signToken, COOKIE_OPTIONS } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json()

    if (!email || !password)
      return NextResponse.json({ error: "Email and password required" }, { status: 400 })

    const user = findByEmail(email)
    if (!user)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })

    const valid = await bcrypt.compare(password, user.passwordHash)
    if (!valid)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 })

    const token = signToken({ userId: user.id, username: user.username, email: user.email })

    const res = NextResponse.json({
      success: true,
      user: { id: user.id, username: user.username, email: user.email },
    })
    res.cookies.set({ ...COOKIE_OPTIONS, value: token })
    return res
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 })
  }
}
