"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Eye, EyeOff, Loader2, ShieldCheck, Mail, User, Lock, ArrowRight, Sparkles } from "lucide-react"
import Link from "next/link"

function LoginPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get("redirect") || "/dashboard"

  const [mode, setMode] = useState<"login" | "register">("login")
  const [form, setForm] = useState({ username: "", email: "", password: "" })
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const update = (k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }))
    setError("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register"
      const body = mode === "login"
        ? { email: form.email, password: form.password }
        : { username: form.username, email: form.email, password: form.password }

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || "Something went wrong")
        return
      }

      setSuccess(mode === "login" ? `Welcome back, ${data.user.username}! 🎉` : `Account created! Welcome, ${data.user.username}! 🎉`)
      setTimeout(() => router.push(redirect), 800)
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#020408] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-bg opacity-30" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse,rgba(0,212,255,0.08),transparent_70%)]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-[radial-gradient(ellipse,rgba(168,85,247,0.06),transparent_70%)]" />
        {/* Floating orbs */}
        {[
          { size: 300, x: "10%", y: "20%", color: "rgba(0,212,255,0.04)" },
          { size: 200, x: "80%", y: "60%", color: "rgba(168,85,247,0.05)" },
          { size: 150, x: "60%", y: "10%", color: "rgba(16,185,129,0.04)" },
        ].map((orb, i) => (
          <motion.div key={i}
            className="absolute rounded-full"
            style={{ width: orb.size, height: orb.size, left: orb.x, top: orb.y, background: orb.color, filter: "blur(60px)" }}
            animate={{ y: [0, -20, 0], x: [0, 10, 0] }}
            transition={{ duration: 8 + i * 2, repeat: Infinity, ease: "easeInOut" }}
          />
        ))}
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #00d4ff, #3b82f6)", boxShadow: "0 0 20px rgba(0,212,255,0.4)" }}>
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black text-white">Armor.</span>
          </Link>
          <p className="text-gray-500 text-sm">Financial Conversation Intelligence</p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: "24px",
            backdropFilter: "blur(20px)",
            boxShadow: "0 0 60px rgba(0,212,255,0.06), 0 30px 60px rgba(0,0,0,0.3)",
          }}
        >
          {/* Gradient top border */}
          <div className="absolute top-0 left-8 right-8 h-px bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />

          <div className="p-8">
            {/* Mode tabs */}
            <div className="flex gap-1 p-1 rounded-xl mb-8" style={{ background: "rgba(255,255,255,0.04)" }}>
              {(["login", "register"] as const).map(m => (
                <button key={m} onClick={() => { setMode(m); setError(""); setSuccess("") }}
                  className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200"
                  style={{
                    background: mode === m ? "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(59,130,246,0.2))" : "transparent",
                    color: mode === m ? "#00d4ff" : "#94a3b8",
                    border: mode === m ? "1px solid rgba(0,212,255,0.3)" : "1px solid transparent",
                  }}>
                  {m === "login" ? "Sign In" : "Create Account"}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {success ? (
                <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-8">
                  <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 0.5 }}
                    className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                    style={{ background: "rgba(16,185,129,0.2)", border: "2px solid rgba(16,185,129,0.4)" }}>
                    <ShieldCheck className="w-8 h-8 text-emerald-400" />
                  </motion.div>
                  <p className="text-white font-semibold">{success}</p>
                  <p className="text-gray-500 text-sm mt-1">Taking you to dashboard…</p>
                </motion.div>
              ) : (
                <motion.form key={mode} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit} className="space-y-4">

                  {/* Username (register only) */}
                  <AnimatePresence>
                    {mode === "register" && (
                      <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                        <label className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2 block">Username</label>
                        <div className="relative">
                          <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                          <input
                            type="text" placeholder="rajat_kapoor" value={form.username}
                            onChange={e => update("username", e.target.value)}
                            required={mode === "register"}
                            className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all"
                            style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                            onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.4)"}
                            onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Email */}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input
                        type="email" placeholder="you@example.com" value={form.email}
                        onChange={e => update("email", e.target.value)}
                        required
                        className="w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                        onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.4)"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2 block">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input
                        type={showPass ? "text" : "password"} placeholder="••••••••" value={form.password}
                        onChange={e => update("password", e.target.value)}
                        required minLength={6}
                        className="w-full pl-10 pr-12 py-3 rounded-xl text-sm text-white placeholder-gray-600 outline-none transition-all"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}
                        onFocus={e => e.target.style.borderColor = "rgba(0,212,255,0.4)"}
                        onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
                      />
                      <button type="button" onClick={() => setShowPass(s => !s)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-400 transition-colors">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Error */}
                  <AnimatePresence>
                    {error && (
                      <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                        className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
                        {error}
                      </motion.p>
                    )}
                  </AnimatePresence>

                  {/* Submit */}
                  <motion.button
                    type="submit" disabled={loading}
                    whileTap={{ scale: 0.98 }} whileHover={{ scale: 1.01 }}
                    className="w-full py-3.5 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 disabled:opacity-60 transition-all"
                    style={{
                      background: "linear-gradient(135deg, #00d4ff, #3b82f6)",
                      boxShadow: "0 0 30px rgba(0,212,255,0.3)",
                    }}>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === "login" ? <ArrowRight className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    {loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}
                  </motion.button>

                  <p className="text-center text-xs text-gray-600 mt-2">
                    {mode === "login" ? "No account? " : "Already have one? "}
                    <button type="button" onClick={() => setMode(mode === "login" ? "register" : "login")}
                      className="text-cyan-400 hover:text-cyan-300 transition-colors font-semibold">
                      {mode === "login" ? "Create one" : "Sign in"}
                    </button>
                  </p>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        <p className="text-center text-xs text-gray-700 mt-6">
          🔒 Passwords are bcrypt hashed · JWT stored in httpOnly cookie
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginPageContent />
    </Suspense>
  )
}
