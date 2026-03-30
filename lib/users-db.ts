import fs from "fs"
import path from "path"

const DB_PATH = path.join(process.cwd(), "data", "users.json")

export interface UserRecord {
  id: string
  username: string
  email: string
  passwordHash: string
  createdAt: string
  sessions: string[] // session IDs
}

function ensureDB() {
  const dir = path.dirname(DB_PATH)
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, "[]", "utf-8")
}

export function getUsers(): UserRecord[] {
  ensureDB()
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"))
}

function saveUsers(users: UserRecord[]) {
  ensureDB()
  fs.writeFileSync(DB_PATH, JSON.stringify(users, null, 2), "utf-8")
}

export function findByEmail(email: string): UserRecord | null {
  return getUsers().find(u => u.email === email) ?? null
}

export function findByUsername(username: string): UserRecord | null {
  return getUsers().find(u => u.username === username) ?? null
}

export function findById(id: string): UserRecord | null {
  return getUsers().find(u => u.id === id) ?? null
}

export function createUser(data: Omit<UserRecord, "id" | "createdAt" | "sessions">): UserRecord {
  const users = getUsers()
  const user: UserRecord = {
    ...data,
    id: `user_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
    sessions: [],
  }
  users.push(user)
  saveUsers(users)
  return user
}

export function addSessionToUser(userId: string, sessionId: string) {
  const users = getUsers()
  const user = users.find(u => u.id === userId)
  if (user) {
    user.sessions.push(sessionId)
    saveUsers(users)
  }
}
