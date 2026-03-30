"use client"

import { useState, useRef } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend
} from "recharts"
import {
  Mic, MicOff, Loader2, Zap, AlertTriangle, TrendingUp,
  Target, CreditCard, ShieldCheck, Info, ArrowRight, CheckCircle,
  BrainCircuit, PieChart as PieIcon, ShoppingBag, Home, Utensils,
  Car, Smartphone, Heart, Film, MoreHorizontal
} from "lucide-react"
import { ShiningText } from "@/components/ui/shining-text"
import { calculatePlan, extractFinancialData, PlannerResult } from "@/lib/calculator"
import Link from "next/link"
import { useArmorStore } from "@/lib/store"

const SAMPLE_VOICE = "I earn 1 lakh per month, my expenses are around 60 thousand, and I have a home loan of 4 lakh outstanding."

const fmtINR = (n: number) =>
  "₹" + (n >= 10000000 ? (n / 10000000).toFixed(1) + "Cr" : n >= 100000 ? (n / 100000).toFixed(1) + "L" : n.toLocaleString("en-IN"))

const RISK_COLORS = ["#10b981", "#f59e0b", "#ef4444", "#dc2626"]
const GROWTH_COLORS = { conservative: "#10b981", moderate: "#00d4ff", aggressive: "#a855f7" }
const PIE_COLORS = ["#00d4ff", "#f59e0b", "#10b981"]

const EXPENSE_PIE_COLORS: Record<string, string> = {
  Food: "#f97316", Rent: "#3b82f6", EMI: "#ef4444",
  Shopping: "#a855f7", Travel: "#00d4ff", Utilities: "#f59e0b",
  Health: "#10b981", Entertainment: "#ec4899", Others: "#6b7280"
}

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  Food: Utensils, Rent: Home, EMI: CreditCard,
  Shopping: ShoppingBag, Travel: Car, Utilities: Smartphone,
  Health: Heart, Entertainment: Film, Others: MoreHorizontal
}

interface ExpBreakdownItem { name: string; amount: number; percentage: number }

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null
  return (
    <div className="glass px-4 py-3 rounded-xl border border-white/10 text-xs">
      <p className="text-gray-400 mb-1">Year {label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>{p.name}: {fmtINR(p.value)}</p>
      ))}
    </div>
  )
}

/* ── Manual Transaction Input Component ── */
function TransactionInput({ onCategorize }: { onCategorize: (data: ExpBreakdownItem[]) => void }) {
  const [text, setText] = useState("")
  const [loading, setLoading] = useState(false)

  const handleCategorize = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await fetch("/api/categorize-expense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      })
      const data = await res.json()
      if (data.success) onCategorize(data.breakdown)
    } catch { /* silent */ }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-2">
      <textarea
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={`e.g.\nZomato 450\nRent 15000\nEMI 8000\nUber 300`}
        rows={4}
        className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-gray-300 placeholder-gray-600 focus:outline-none focus:border-orange-500/40 resize-none transition-all"
      />
      <button
        onClick={handleCategorize}
        disabled={loading || !text.trim()}
        className="w-full py-2 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-semibold hover:bg-orange-500/30 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <PieIcon className="w-3.5 h-3.5" />}
        {loading ? "Categorizing…" : "Categorize Transactions"}
      </button>
    </div>
  )
}

export default function PlannerPage() {
  const { transcript, sessions } = useArmorStore()
  const [form, setForm] = useState({ salary: "", expenses: "", debt: "", years: "10", rate: "10" })
  const [result, setResult] = useState<PlannerResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [extracted, setExtracted] = useState<{ salary: number | null; expenses: number | null; debt: number | null } | null>(null)
  const [voiceActive, setVoiceActive] = useState(false)
  const [voiceText, setVoiceText] = useState("")
  const [expBreakdownData, setExpBreakdownData] = useState<ExpBreakdownItem[] | null>(null)
  const [expLoading, setExpLoading] = useState(false)
  const voiceRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleChange = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const handleGenerate = async () => {
    const salary = parseFloat(form.salary) || 0
    const expenses = parseFloat(form.expenses) || 0
    const debt = parseFloat(form.debt) || 0
    const years = parseInt(form.years) || 10
    const rate = (parseFloat(form.rate) || 10) / 100

    if (!salary) return
    setLoading(true)
    setTimeout(() => {
      setResult(calculatePlan({ salary, expenses, debt, interestRate: rate, goalYears: years }))
      setLoading(false)
    }, 600)

    // Auto-trigger expense categorization
    if (expenses > 0) {
      setExpLoading(true)
      setExpBreakdownData(null)
      try {
        // Build text from last session if available
        const latestSession = sessions[0]
        const sessionText = latestSession ? latestSession.transcript.join(". ") : ""
        const res = await fetch("/api/categorize-expense", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: sessionText || undefined,
            totalExpenses: expenses,
          })
        })
        const data = await res.json()
        if (data.success) setExpBreakdownData(data.breakdown)
      } catch {
        // silent fail
      } finally {
        setExpLoading(false)
      }
    }
  }

  const handleVoiceFill = () => {
    setVoiceActive(true)
    setVoiceText("")
    let idx = 0
    voiceRef.current = setInterval(() => {
      idx++
      setVoiceText(SAMPLE_VOICE.slice(0, idx * 3))
      if (idx * 3 >= SAMPLE_VOICE.length) {
        if (voiceRef.current) clearInterval(voiceRef.current)
        setVoiceActive(false)
        const ext = extractFinancialData(SAMPLE_VOICE)
        setExtracted(ext)
        setForm(f => ({
          ...f,
          salary: String(ext.salary ?? f.salary),
          expenses: String(ext.expenses ?? f.expenses),
          debt: String(ext.debt ?? f.debt),
        }))
      }
    }, 40)
  }

  // Auto-fill from last session transcript if available
  const handleFillFromSession = () => {
    const latestSession = sessions[0]
    if (!latestSession) return
    const combined = latestSession.transcript.join(" ")
    const ext = extractFinancialData(combined)
    setExtracted(ext)
    if (ext.salary) setForm(f => ({ ...f, salary: String(ext.salary) }))
    if (ext.expenses) setForm(f => ({ ...f, expenses: String(ext.expenses) }))
    if (ext.debt) setForm(f => ({ ...f, debt: String(ext.debt) }))
  }

  const riskColor = result
    ? result.riskScore < 25 ? "text-emerald-400" : result.riskScore < 50 ? "text-yellow-400" : result.riskScore < 75 ? "text-orange-400" : "text-red-400"
    : ""

  const expBreakdown = result ? [
    { name: "Needs (~50%)", value: result.budgetBreakdown.recommended.needs },
    { name: "Wants (~30%)", value: result.budgetBreakdown.recommended.wants },
    { name: "Savings (~20%)", value: result.budgetBreakdown.recommended.savings },
  ] : []

  return (
    <div className="min-h-screen bg-[#050508] pt-24 pb-20 px-6">
      <div className="orb absolute top-20 left-0 w-[400px] h-[400px] bg-purple-500/8 opacity-60" />
      <div className="orb absolute bottom-0 right-0 w-[300px] h-[300px] bg-cyan-500/8 opacity-60" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <BrainCircuit className="w-5 h-5 text-purple-400" />
            <span className="text-xs text-purple-400 font-semibold uppercase tracking-widest">Financial Planner</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Smart Financial <span className="gradient-text">Plan Generator</span>
          </h1>
          <p className="text-gray-400 max-w-xl">
            Talk naturally or enter your details — get a personalized plan using FIRE, compound interest & debt strategies.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Input Panel */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 space-y-5"
          >
            {/* Voice input */}
            <div className="glass rounded-3xl p-6 border border-purple-500/20">
              <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                <Mic className="w-4 h-4 text-purple-400" />
                Voice-to-Planner <span className="text-xs text-purple-400 font-normal ml-1">(Killer Feature)</span>
              </h3>

              {/* Live voice text */}
              {(voiceText || voiceActive) && (
                <div className="bg-white/5 rounded-xl p-3 mb-3 min-h-[50px] text-xs text-gray-300 leading-relaxed">
                  {voiceText}<span className={voiceActive ? "animate-pulse" : ""}>{voiceActive ? "▋" : ""}</span>
                </div>
              )}

              {extracted && (
                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 mb-3 space-y-1">
                  <p className="text-xs text-purple-300 font-semibold mb-1.5">✨ Extracted from voice:</p>
                  {extracted.salary && <p className="text-xs text-gray-300">Salary → <span className="text-white font-bold">{fmtINR(extracted.salary)}</span></p>}
                  {extracted.expenses && <p className="text-xs text-gray-300">Expenses → <span className="text-white font-bold">{fmtINR(extracted.expenses)}</span></p>}
                  {extracted.debt && <p className="text-xs text-gray-300">Debt → <span className="text-white font-bold">{fmtINR(extracted.debt)}</span></p>}
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={handleVoiceFill}
                  disabled={voiceActive}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold hover:bg-purple-500/30 transition-all disabled:opacity-50"
                >
                  {voiceActive ? <MicOff className="w-3.5 h-3.5 animate-pulse" /> : <Mic className="w-3.5 h-3.5" />}
                  {voiceActive ? "Listening..." : "Demo Voice Input"}
                </button>
                <button
                  onClick={handleFillFromSession}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-300 text-xs font-semibold hover:bg-cyan-500/20 transition-all"
                >
                  <BrainCircuit className="w-3.5 h-3.5" />
                  From Last Session
                </button>
              </div>
            </div>

            {/* Manual Form */}
            <div className="glass rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-semibold text-white">Or enter manually</h3>

              {[
                { key: "salary", label: "Monthly Salary", placeholder: "e.g. 100000", icon: "💰" },
                { key: "expenses", label: "Monthly Expenses", placeholder: "e.g. 60000", icon: "🛒" },
                { key: "debt", label: "Total Debt", placeholder: "e.g. 300000 (0 if none)", icon: "💳" },
              ].map(({ key, label, placeholder, icon }) => (
                <div key={key}>
                  <label className="text-xs text-gray-400 mb-1.5 block">{icon} {label}</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm">₹</span>
                    <input
                      type="number"
                      value={form[key as keyof typeof form]}
                      onChange={e => handleChange(key, e.target.value)}
                      placeholder={placeholder}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-7 pr-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-cyan-500/50 transition-all"
                    />
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">📅 Goal Years</label>
                  <input
                    type="number"
                    value={form.years}
                    onChange={e => handleChange("years", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-400 mb-1.5 block">📈 Expected Return %</label>
                  <input
                    type="number"
                    value={form.rate}
                    onChange={e => handleChange("rate", e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-all"
                  />
                </div>
              </div>

              <button
                onClick={handleGenerate}
                disabled={loading || !form.salary}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-purple-500 to-blue-600 text-sm font-bold text-white shadow-lg shadow-purple-500/30 hover:shadow-purple-500/60 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <ShiningText text="Calculating your plan..." className="text-sm" />
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Generate My Financial Plan
                  </>
                )}
              </button>
            </div>

            {/* Disclaimer */}
            <div className="glass rounded-2xl p-4 border border-yellow-500/20 bg-yellow-500/5">
              <div className="flex gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-gray-400 leading-relaxed">
                  Based on financial principles (FIRE, compound interest). <strong className="text-yellow-300">Not financial advice.</strong> Consult a SEBI-registered advisor.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Results */}
          <div className="lg:col-span-3 space-y-6">
            <AnimatePresence mode="wait">
              {!result && !loading && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass rounded-3xl p-12 flex flex-col items-center justify-center text-center h-full min-h-[400px]"
                >
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-purple-500/20 flex items-center justify-center mb-5">
                    <BrainCircuit className="w-10 h-10 text-purple-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Your Plan Awaits</h3>
                  <p className="text-gray-500 text-sm max-w-xs">
                    Enter your financial details or use voice input to generate your personalized plan.
                  </p>
                  <div className="mt-6 flex gap-4 text-xs text-gray-600">
                    <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-600" />FIRE Formula</span>
                    <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-600" />Compound Growth</span>
                    <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5 text-emerald-600" />Debt Strategy</span>
                  </div>
                </motion.div>
              )}

              {result && (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-5"
                >
                  {/* KPI Row */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: "Monthly Savings", value: fmtINR(result.monthlySavings), icon: TrendingUp, color: result.monthlySavings > 0 ? "text-emerald-400" : "text-red-400", sub: `${result.savingsRate}% of income` },
                      { label: "FIRE Target", value: fmtINR(result.fireTarget), icon: Target, color: "text-cyan-400", sub: `~${result.yearsToFIRE} yrs away` },
                      { label: "10-Yr Projection", value: fmtINR(result.investmentProjection), icon: TrendingUp, color: "text-blue-400", sub: `${form.rate}% p.a. SIP` },
                      { label: "Risk Score", value: `${result.riskScore}/100`, icon: ShieldCheck, color: riskColor, sub: result.riskLabel },
                    ].map(({ label, value, icon: Icon, color, sub }, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="glass rounded-2xl p-4 hover:-translate-y-0.5 transition-all"
                      >
                        <Icon className={`w-4 h-4 ${color} mb-2`} />
                        <div className={`text-lg font-black ${color}`}>{value}</div>
                        <div className="text-xs text-gray-300 font-medium mt-0.5">{label}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{sub}</div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Growth Chart */}
                  <div className="glass rounded-3xl p-6">
                    <h3 className="text-sm font-semibold text-white mb-1">Investment Growth Projection</h3>
                    <p className="text-xs text-gray-500 mb-4">Conservative (7%) · Moderate ({form.rate}%) · Aggressive (15%)</p>
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={result.growthData}>
                        <defs>
                          {Object.entries(GROWTH_COLORS).map(([k, color]) => (
                            <linearGradient key={k} id={k} x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                              <stop offset="95%" stopColor={color} stopOpacity={0} />
                            </linearGradient>
                          ))}
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                        <XAxis dataKey="year" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} label={{ value: "Years", position: "insideBottom", offset: -2, fill: "#6b7280", fontSize: 10 }} />
                        <YAxis tick={{ fill: "#6b7280", fontSize: 9 }} axisLine={false} tickLine={false} tickFormatter={v => v >= 100000 ? `₹${(v/100000).toFixed(0)}L` : `₹${v}`} width={55} />
                        <Tooltip content={<CustomTooltip />} />
                        {Object.entries(GROWTH_COLORS).map(([k, color]) => (
                          <Area key={k} type="monotone" dataKey={k} stroke={color} strokeWidth={2} fill={`url(#${k})`} name={k.charAt(0).toUpperCase()+k.slice(1)} />
                        ))}
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Debt + Budget row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    {/* Debt Plan */}
                    <div className="glass rounded-3xl p-6">
                      <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-orange-400" />
                        Debt Repayment (Avalanche)
                      </h3>
                      {result.debtPlan.monthlyPayment > 0 ? (
                        <div className="space-y-3">
                          {[
                            { l: "Monthly Payment", v: fmtINR(result.debtPlan.monthlyPayment), c: "text-orange-300" },
                            { l: "Clear in", v: `${result.debtPlan.monthsToClear} months`, c: "text-white" },
                            { l: "Interest Saved", v: fmtINR(result.debtPlan.totalInterestPaid), c: "text-red-400" },
                          ].map(({ l, v, c }, i) => (
                            <div key={i} className="flex items-center justify-between text-sm">
                              <span className="text-gray-400">{l}</span>
                              <span className={`font-bold ${c}`}>{v}</span>
                            </div>
                          ))}
                          <div className="mt-3 text-xs text-gray-500 bg-white/3 rounded-lg px-3 py-2">
                            Pay highest-interest debt first (Avalanche method) to minimise total interest paid.
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-24 gap-2">
                          <CheckCircle className="w-8 h-8 text-emerald-400" />
                          <p className="text-sm text-emerald-400 font-medium">Debt-free! 🎉</p>
                          <p className="text-xs text-gray-500">Redirect savings to investments.</p>
                        </div>
                      )}
                    </div>

                    {/* Budget Pie */}
                    <div className="glass rounded-3xl p-6">
                      <h3 className="text-sm font-semibold text-white mb-4">Recommended 50-30-20 Budget</h3>
                      <ResponsiveContainer width="100%" height={160}>
                        <PieChart>
                          <Pie data={expBreakdown} cx="50%" cy="50%" outerRadius={60} dataKey="value" paddingAngle={3}>
                            {expBreakdown.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                          </Pie>
                          <Tooltip formatter={(v) => fmtINR(Number(v))} contentStyle={{ background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: "11px" }} />
                          <Legend wrapperStyle={{ fontSize: "10px", color: "#9ca3af" }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  {/* Expense Breakdown Module */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="glass rounded-3xl p-6 border border-orange-500/20"
                  >
                    <h3 className="text-sm font-semibold text-white mb-1 flex items-center gap-2">
                      <PieIcon className="w-4 h-4 text-orange-400" />
                      Expense Breakdown
                      <span className="text-xs text-orange-400 font-normal ml-1">Where is your money going?</span>
                    </h3>

                    {expLoading && (
                      <div className="flex items-center gap-2 text-xs text-gray-500 py-6 justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" /> Categorizing expenses…
                      </div>
                    )}

                    {!expLoading && expBreakdownData && expBreakdownData.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Pie Chart */}
                        <div>
                          <ResponsiveContainer width="100%" height={200}>
                            <PieChart>
                              <Pie
                                data={expBreakdownData}
                                cx="50%" cy="50%"
                                innerRadius={45} outerRadius={80}
                                paddingAngle={3} dataKey="amount"
                              >
                                {expBreakdownData.map((entry, i) => (
                                  <Cell key={i} fill={EXPENSE_PIE_COLORS[entry.name] ?? "#6b7280"} />
                                ))}
                              </Pie>
                              <Tooltip
                                formatter={(v) => [fmtINR(Number(v)), "Amount"]}
                                contentStyle={{ background: "rgba(0,0,0,0.85)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: "11px" }}
                              />
                              <Legend
                                wrapperStyle={{ fontSize: "10px", color: "#9ca3af" }}
                                formatter={(value) => <span style={{ color: EXPENSE_PIE_COLORS[value] ?? "#9ca3af" }}>{value}</span>}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>

                        {/* Category List */}
                        <div className="space-y-2">
                          {expBreakdownData.map((item, i) => {
                            const Icon = CATEGORY_ICONS[item.name] ?? MoreHorizontal
                            const color = EXPENSE_PIE_COLORS[item.name] ?? "#6b7280"
                            return (
                              <motion.div key={i}
                                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.06 }}
                                className="flex items-center gap-3"
                              >
                                <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                                  style={{ background: color + "20" }}>
                                  <Icon className="w-3.5 h-3.5" style={{ color }} />
                                </div>
                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-0.5">
                                    <span className="text-xs font-medium text-gray-300">{item.name}</span>
                                    <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold" style={{ color }}>{item.percentage}%</span>
                                      <span className="text-xs text-gray-500">{fmtINR(item.amount)}</span>
                                    </div>
                                  </div>
                                  <div className="h-1.5 rounded-full overflow-hidden bg-white/5">
                                    <motion.div className="h-full rounded-full"
                                      style={{ background: color }}
                                      initial={{ width: 0 }}
                                      animate={{ width: `${item.percentage}%` }}
                                      transition={{ duration: 0.8, delay: i * 0.06, ease: "easeOut" }}
                                    />
                                  </div>
                                </div>
                              </motion.div>
                            )
                          })}

                          {/* Total */}
                          <div className="mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                            <span className="text-xs text-gray-500">Total Monthly Expense</span>
                            <span className="text-sm font-bold text-white">
                              {fmtINR(expBreakdownData.reduce((s, i) => s + i.amount, 0))}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {!expLoading && !expBreakdownData && (
                      <p className="text-xs text-gray-600 py-4 text-center">
                        Enter monthly expenses above and click Generate to see breakdown.
                      </p>
                    )}

                    {/* Manual transaction input */}
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <p className="text-xs text-gray-500 mb-2">Or paste your transactions (one per line):</p>
                      <TransactionInput onCategorize={setExpBreakdownData} />
                    </div>
                  </motion.div>

                  {/* AI Suggestions */}
                  <div className="glass rounded-3xl p-6 border border-cyan-500/20">
                    <h3 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
                      <BrainCircuit className="w-4 h-4 text-cyan-400" />
                      Rule-Based Financial Insights
                    </h3>
                    <div className="space-y-2.5">
                      {result.suggestions.map((s, i) => (
                        <div key={i} className="flex gap-3 text-sm text-gray-300 bg-white/3 rounded-xl px-4 py-3">
                          <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          {s}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Disclaimer */}
                  <div className="flex gap-2 px-4 py-3 rounded-xl bg-yellow-500/5 border border-yellow-500/20">
                    <Info className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-gray-400">{result.disclaimer}</p>
                  </div>

                  {/* Link to ETF */}
                  <div className="flex justify-end">
                    <Link href="/etf" className="flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200 transition-colors glass px-5 py-3 rounded-2xl hover:border-cyan-500/30 border border-white/10">
                      <TrendingUp className="w-4 h-4" />
                      View Real ETF Performance Data
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
