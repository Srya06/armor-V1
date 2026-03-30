"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Shield, Mic, History, BarChart2, BrainCircuit, TrendingUp, LogOut, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { useEffect, useState } from "react"

const navItems = [
  { href: "/", label: "Home", icon: Shield },
  { href: "/dashboard", label: "Record", icon: Mic },
  { href: "/history", label: "History", icon: History },
  { href: "/insights", label: "Insights", icon: BarChart2 },
  { href: "/planner", label: "Planner", icon: BrainCircuit },
  { href: "/etf", label: "ETF Data", icon: TrendingUp },
]

interface AuthUser { id: string; username: string; email: string }

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const [user, setUser] = useState<AuthUser | null>(null)
  const [showMenu, setShowMenu] = useState(false)

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.json())
      .then(d => setUser(d.user))
      .catch(() => setUser(null))
  }, [pathname]) // re-check on route change

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    setUser(null)
    router.push("/login")
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 bg-black/60 backdrop-blur-xl border-b border-white/10">
      <Link href="/" className="flex items-center gap-2 group">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/30 group-hover:shadow-cyan-500/60 transition-all duration-300">
          <Shield className="w-4 h-4 text-white" />
        </div>
        <span className="text-white font-bold text-lg tracking-tight">
          Armor<span className="text-cyan-400">.</span>
        </span>
      </Link>

      <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-full px-2 py-2 border border-white/10">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href}
            className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300",
              pathname === href
                ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                : "text-gray-400 hover:text-white hover:bg-white/10"
            )}>
            <Icon className="w-3.5 h-3.5" />
            {label}
          </Link>
        ))}
      </div>

      {/* Right: User or Record Now */}
      <div className="flex items-center gap-3">
        {user ? (
          <div className="relative">
            <button onClick={() => setShowMenu(s => !s)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-all">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
                {user.username[0].toUpperCase()}
              </div>
              <span className="text-sm text-white font-medium hidden sm:block">{user.username}</span>
            </button>

            {showMenu && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-2xl overflow-hidden"
                style={{ background: "rgba(8,12,20,0.95)", border: "1px solid rgba(255,255,255,0.1)", backdropFilter: "blur(20px)" }}>
                <div className="px-4 py-3 border-b border-white/10">
                  <p className="text-xs font-semibold text-white">{user.username}</p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
                <Link href="/dashboard" onClick={() => setShowMenu(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                  <Mic className="w-4 h-4" /> Record Session
                </Link>
                <Link href="/history" onClick={() => setShowMenu(false)}
                  className="flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-colors">
                  <History className="w-4 h-4" /> My History
                </Link>
                <button onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors">
                  <LogOut className="w-4 h-4" /> Sign Out
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link href="/login"
              className="text-sm text-gray-400 hover:text-white transition-colors hidden sm:block">
              Sign in
            </Link>
            <Link href="/dashboard"
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 hover:scale-105 transition-all duration-300">
              <Mic className="w-4 h-4" />
              Record Now
            </Link>
          </>
        )}
      </div>
    </nav>
  )
}
