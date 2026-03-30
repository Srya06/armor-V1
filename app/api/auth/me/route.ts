import { NextResponse } from "next/server"
import { getAuthUser } from "@/lib/auth"
import { findById } from "@/lib/users-db"

export async function GET() {
  const payload = await getAuthUser()
  if (!payload) return NextResponse.json({ user: null })

  const user = findById(payload.userId)
  if (!user) return NextResponse.json({ user: null })

  return NextResponse.json({
    user: { id: user.id, username: user.username, email: user.email, createdAt: user.createdAt, sessionCount: user.sessions.length }
  })
}
