"use client"

import { motion } from "framer-motion"
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts"
import { TrendingUp, TrendingDown, AlertCircle, Zap } from "lucide-react"
import { insightsData } from "@/lib/mock-data"

const COLORS = ["#00d4ff", "#3b82f6", "#a855f7", "#ec4899", "#f59e0b", "#10b981"]

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass px-4 py-3 rounded-xl border border-white/10 shadow-xl">
        <p className="text-xs text-gray-400 mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-semibold text-white">
            ₹{p.value.toLocaleString("en-IN")}
          </p>
        ))}
      </div>
    )
  }
  return null
}

const kpis = [
  {
    label: "Monthly EMI Burden",
    value: "₹53,000",
    change: "+51.4%",
    trend: "up",
    note: "vs 3 months ago",
    color: "from-red-500/20 to-orange-500/20",
    border: "border-red-500/20",
    textColor: "text-red-400",
  },
  {
    label: "Monthly SIP",
    value: "₹15,000",
    change: "+50%",
    trend: "up",
    note: "vs 3 months ago",
    color: "from-emerald-500/20 to-teal-500/20",
    border: "border-emerald-500/20",
    textColor: "text-emerald-400",
  },
  {
    label: "Total Loan Exposure",
    value: "₹47 L",
    change: "3 loans",
    trend: "neutral",
    note: "Home + Car + Personal",
    color: "from-blue-500/20 to-indigo-500/20",
    border: "border-blue-500/20",
    textColor: "text-blue-400",
  },
  {
    label: "Conversation Sessions",
    value: "5",
    change: "Last 30 days",
    trend: "neutral",
    note: "22 entities tracked",
    color: "from-purple-500/20 to-pink-500/20",
    border: "border-purple-500/20",
    textColor: "text-purple-400",
  },
]

const alerts = [
  { type: "warning", msg: "EMI-to-income ratio is 62%. Recommended: below 40%." },
  { type: "info", msg: "SIP increased by 50% this month — great progress toward financial goals!" },
  { type: "warning", msg: "No emergency fund discussed in any session this month." },
]

export default function InsightsPage() {
  return (
    <div className="min-h-screen bg-[#050508] pt-24 pb-16 px-6">
      <div className="orb absolute top-20 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-cyan-500/8" />
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-5 h-5 text-cyan-400" />
            <span className="text-xs text-cyan-400 font-semibold uppercase tracking-widest">WOW Factor</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Financial <span className="gradient-text">Intelligence</span>
          </h1>
          <p className="text-gray-400">AI-generated insights from all your captured conversations.</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`glass rounded-2xl p-5 bg-gradient-to-br ${kpi.color} border ${kpi.border} hover:-translate-y-0.5 transition-all duration-300`}
            >
              <div className="text-xs text-gray-400 mb-2">{kpi.label}</div>
              <div className="text-2xl font-black text-white mb-1">{kpi.value}</div>
              <div className="flex items-center gap-1.5">
                {kpi.trend === "up" ? <TrendingUp className={`w-3.5 h-3.5 ${kpi.textColor}`} /> : <TrendingDown className="w-3.5 h-3.5 text-gray-400" />}
                <span className={`text-xs font-semibold ${kpi.textColor}`}>{kpi.change}</span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5">{kpi.note}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* EMI Trend */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-3xl p-6">
            <h3 className="text-sm font-semibold text-white mb-5">Monthly EMI Burden Trend</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={insightsData.monthlyEMI}>
                <defs>
                  <linearGradient id="emiGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="amount" stroke="#ef4444" strokeWidth={2} fill="url(#emiGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* SIP Growth */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass rounded-3xl p-6">
            <h3 className="text-sm font-semibold text-white mb-5">SIP Investment Journey</h3>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={insightsData.sipContributions}>
                <defs>
                  <linearGradient id="sipGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fill="url(#sipGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Loan Breakdown Pie */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass rounded-3xl p-6">
            <h3 className="text-sm font-semibold text-white mb-5">Loan Portfolio Breakdown</h3>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={insightsData.loanBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={75} paddingAngle={4} dataKey="value">
                    {insightsData.loanBreakdown.map((_, index) => (
                      <Cell key={index} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => [`₹${(v/100000).toFixed(1)}L`, ""]} contentStyle={{ background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff" }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {insightsData.loanBreakdown.map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i] }} />
                    <div>
                      <div className="text-xs text-gray-300">{item.name}</div>
                      <div className="text-xs text-gray-500">₹{(item.value / 100000).toFixed(1)}L</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Entity Frequency */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="glass rounded-3xl p-6">
            <h3 className="text-sm font-semibold text-white mb-5">Most Discussed Financial Topics</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={insightsData.entityFrequency} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} width={70} />
                <Tooltip contentStyle={{ background: "rgba(0,0,0,0.8)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: "12px" }} />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                  {insightsData.entityFrequency.map((_, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* AI Alerts */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass rounded-3xl p-6">
          <h3 className="text-sm font-semibold text-white mb-5 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-yellow-400" />
            AI-Generated Financial Alerts
          </h3>
          <div className="space-y-3">
            {alerts.map((alert, i) => (
              <div
                key={i}
                className={`flex items-start gap-4 px-4 py-4 rounded-2xl ${
                  alert.type === "warning"
                    ? "bg-yellow-500/10 border border-yellow-500/20"
                    : "bg-emerald-500/10 border border-emerald-500/20"
                }`}
              >
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${alert.type === "warning" ? "bg-yellow-400" : "bg-emerald-400"}`} />
                <p className="text-sm text-gray-300 leading-relaxed">{alert.msg}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
