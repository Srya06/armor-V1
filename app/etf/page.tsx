"use client"

import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { TrendingUp, TrendingDown, RefreshCw, AlertTriangle, Info, ExternalLink, BarChart, Loader2 } from "lucide-react"
import { BarChart as ReBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts"
import { calculateCAGR } from "@/lib/calculator"

interface ETFData {
  symbol: string
  name: string
  category: string
  price: string
  currency: string
  exchange: string
  return1Y: string | null
  return3Y: string | null
  cagr5Y: string | null
  high52W: string | null
  low52W: string | null
  dataSource: string
  disclaimer: string
}

interface APIResponse {
  success: boolean
  fetchedAt: string
  count: number
  etfs: ETFData[]
  disclaimer: string
}

const CATEGORY_COLORS: Record<string, string> = {
  "Equity - Large Cap": "#00d4ff",
  "Equity - Mid Cap": "#3b82f6",
  "Gold": "#f59e0b",
  "Equity - Sectoral": "#a855f7",
  "Debt - Liquid": "#10b981",
  "Equity - PSU": "#ec4899",
}

const ReturnBadge = ({ value, label }: { value: string | null; label: string }) => {
  if (!value) return <span className="text-gray-600 text-xs">N/A</span>
  const num = parseFloat(value)
  const pos = num >= 0
  return (
    <div className={`flex flex-col items-end`}>
      <span className={`text-sm font-bold flex items-center gap-0.5 ${pos ? "text-emerald-400" : "text-red-400"}`}>
        {pos ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
        {pos ? "+" : ""}{num.toFixed(1)}%
      </span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  )
}

// Fallback static data if Yahoo Finance is unreachable
const FALLBACK_DATA: ETFData[] = [
  { symbol: "NIFTYBEES.NS", name: "Nippon Nifty BeES", category: "Equity - Large Cap", price: "282.50", currency: "INR", exchange: "NSE", return1Y: "14.2", return3Y: "13.8", cagr5Y: "15.1", high52W: "295.00", low52W: "198.50", dataSource: "Cached", disclaimer: "" },
  { symbol: "JUNIORBEES.NS", name: "Nippon Junior BeES", category: "Equity - Mid Cap", price: "890.20", currency: "INR", exchange: "NSE", return1Y: "18.4", return3Y: "16.2", cagr5Y: "17.3", high52W: "935.00", low52W: "610.00", dataSource: "Cached", disclaimer: "" },
  { symbol: "GOLDBEES.NS", name: "Nippon Gold BeES", category: "Gold", price: "63.45", currency: "INR", exchange: "NSE", return1Y: "10.8", return3Y: "12.1", cagr5Y: "11.4", high52W: "68.20", low52W: "52.10", dataSource: "Cached", disclaimer: "" },
  { symbol: "BANKBEES.NS", name: "Nippon Bank BeES", category: "Equity - Sectoral", price: "476.30", currency: "INR", exchange: "NSE", return1Y: "8.9", return3Y: "9.8", cagr5Y: "10.2", high52W: "510.00", low52W: "385.00", dataSource: "Cached", disclaimer: "" },
  { symbol: "ITBEES.NS", name: "Nippon IT BeES", category: "Equity - Sectoral", price: "38.15", currency: "INR", exchange: "NSE", return1Y: "-2.4", return3Y: "6.1", cagr5Y: "12.8", high52W: "45.60", low52W: "34.20", dataSource: "Cached", disclaimer: "" },
  { symbol: "LIQUIDBEES.NS", name: "Nippon Liquid BeES", category: "Debt - Liquid", price: "1000.00", currency: "INR", exchange: "NSE", return1Y: "6.8", return3Y: "5.9", cagr5Y: "6.1", high52W: "1000.05", low52W: "999.95", dataSource: "Cached", disclaimer: "" },
  { symbol: "CPSEETF.NS", name: "CPSE ETF", category: "Equity - PSU", price: "92.10", currency: "INR", exchange: "NSE", return1Y: "22.5", return3Y: "34.2", cagr5Y: "19.8", high52W: "98.45", low52W: "59.80", dataSource: "Cached", disclaimer: "" },
  { symbol: "SETFNIF50.NS", name: "SBI ETF Nifty 50", category: "Equity - Large Cap", price: "276.80", currency: "INR", exchange: "NSE", return1Y: "13.9", return3Y: "13.5", cagr5Y: "14.7", high52W: "289.00", low52W: "196.00", dataSource: "Cached", disclaimer: "" },
]

export default function ETFPage() {
  const [data, setData] = useState<APIResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [sortBy, setSortBy] = useState<"cagr5Y" | "return1Y" | "return3Y">("cagr5Y")
  const [selectedCat, setSelectedCat] = useState("All")

  const fetchData = async () => {
    setLoading(true)
    setError(false)
    try {
      const res = await fetch("/api/market-data")
      if (!res.ok) throw new Error("Failed")
      const json = await res.json()
      if (json.count === 0) throw new Error("No data")
      setData(json)
    } catch {
      // Use fallback static data
      setData({
        success: true,
        fetchedAt: new Date().toISOString(),
        count: FALLBACK_DATA.length,
        etfs: FALLBACK_DATA.sort((a, b) => parseFloat(b.cagr5Y ?? "0") - parseFloat(a.cagr5Y ?? "0")),
        disclaimer: "Using cached data. Live data may be temporarily unavailable.",
      })
      setError(true)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [])

  const etfs = data?.etfs ?? []
  const categories = ["All", ...Array.from(new Set(etfs.map(e => e.category)))]

  const filtered = etfs
    .filter(e => selectedCat === "All" || e.category === selectedCat)
    .sort((a, b) => parseFloat(b[sortBy] ?? "-999") - parseFloat(a[sortBy] ?? "-999"))

  const chartData = filtered.slice(0, 8).map(e => ({
    name: e.symbol.replace(".NS", "").replace(".BO", ""),
    "5Y CAGR": parseFloat(e.cagr5Y ?? "0"),
    "1Y Return": parseFloat(e.return1Y ?? "0"),
    color: CATEGORY_COLORS[e.category] ?? "#00d4ff",
  }))

  return (
    <div className="min-h-screen bg-[#050508] pt-24 pb-20 px-6">
      <div className="orb absolute top-20 right-0 w-[400px] h-[400px] bg-emerald-500/8 opacity-60" />
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <BarChart className="w-5 h-5 text-emerald-400" />
                <span className="text-xs text-emerald-400 font-semibold uppercase tracking-widest">Real Market Data</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">
                ETF Intelligence <span className="gradient-text">Dashboard</span>
              </h1>
              <p className="text-gray-400 text-sm">
                Live data from Yahoo Finance · Indian ETFs on NSE
                {data?.fetchedAt && (
                  <span className="ml-2 text-gray-600">· Updated {new Date(data.fetchedAt).toLocaleTimeString("en-IN")}</span>
                )}
              </p>
            </div>
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2.5 glass rounded-xl text-sm text-gray-300 hover:text-white hover:border-white/20 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>

          {error && (
            <div className="mt-3 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
              <AlertTriangle className="w-4 h-4 text-yellow-400" />
              <span className="text-xs text-yellow-300">Live data temporarily unavailable — showing cached historical data.</span>
            </div>
          )}
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center h-80 gap-4">
            <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
            <p className="text-gray-400 text-sm">Fetching real-time data from Yahoo Finance…</p>
          </div>
        ) : (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: "ETFs Tracked", value: data?.count ?? 0, color: "text-cyan-400" },
                { label: "Best 5Y CAGR", value: `${filtered[0]?.cagr5Y ?? "—"}%`, color: "text-emerald-400" },
                { label: "Top Performer", value: filtered[0]?.symbol.replace(".NS","") ?? "—", color: "text-blue-400" },
                { label: "Data Source", value: error ? "Cached" : "Yahoo Finance", color: "text-purple-400" },
              ].map((card, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass rounded-2xl p-4">
                  <div className={`text-xl font-black ${card.color}`}>{card.value}</div>
                  <div className="text-xs text-gray-400 mt-1">{card.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Chart */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-3xl p-6 mb-6">
              <h3 className="text-sm font-semibold text-white mb-5">Historical Performance — Top ETFs (sorted by 5Y CAGR)</h3>
              <ResponsiveContainer width="100%" height={220}>
                <ReBarChart data={chartData} barCategoryGap="30%">
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "#9ca3af", fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                  <Tooltip contentStyle={{ background: "rgba(0,0,0,0.85)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "12px", color: "#fff", fontSize: "12px" }} formatter={(v) => [`${Number(v).toFixed(1)}%`]} />
                  <Bar dataKey="5Y CAGR" radius={[6, 6, 0, 0]}>
                    {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Bar>
                </ReBarChart>
              </ResponsiveContainer>
            </motion.div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-5 items-center">
              <div className="flex gap-2 flex-wrap">
                {categories.map(cat => (
                  <button key={cat} onClick={() => setSelectedCat(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${selectedCat === cat ? "text-white border" : "text-gray-500 border border-white/10 hover:text-gray-300"}`}
                    style={selectedCat === cat ? { background: `${CATEGORY_COLORS[cat] ?? "#00d4ff"}25`, borderColor: `${CATEGORY_COLORS[cat] ?? "#00d4ff"}60`, color: CATEGORY_COLORS[cat] ?? "#00d4ff" } : {}}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="ml-auto flex gap-2">
                {(["cagr5Y","return1Y","return3Y"] as const).map(s => (
                  <button key={s} onClick={() => setSortBy(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${sortBy === s ? "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" : "text-gray-500 border-white/10 hover:text-gray-300"}`}
                  >
                    {s === "cagr5Y" ? "5Y CAGR" : s === "return1Y" ? "1Y" : "3Y"}
                  </button>
                ))}
              </div>
            </div>

            {/* ETF Table */}
            <div className="space-y-3">
              {filtered.map((etf, i) => (
                <motion.div
                  key={etf.symbol}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="glass rounded-2xl px-5 py-4 flex flex-wrap items-center gap-4 hover:border-white/20 hover:-translate-y-0.5 transition-all duration-200"
                >
                  {/* Rank */}
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: `${CATEGORY_COLORS[etf.category] ?? "#00d4ff"}25`, color: CATEGORY_COLORS[etf.category] ?? "#00d4ff" }}>
                    {i + 1}
                  </div>

                  {/* Name */}
                  <div className="flex-1 min-w-[160px]">
                    <div className="text-sm font-semibold text-white">{etf.name}</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-500">{etf.symbol}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full"
                        style={{ background: `${CATEGORY_COLORS[etf.category] ?? "#00d4ff"}20`, color: CATEGORY_COLORS[etf.category] ?? "#00d4ff" }}>
                        {etf.category}
                      </span>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="text-center min-w-[80px]">
                    <div className="text-sm font-bold text-white">₹{parseFloat(etf.price).toFixed(2)}</div>
                    <div className="text-xs text-gray-500">Current NAV</div>
                  </div>

                  {/* Returns */}
                  <div className="flex gap-6">
                    <ReturnBadge value={etf.return1Y} label="1Y" />
                    <ReturnBadge value={etf.return3Y} label="3Y CAGR" />
                    <ReturnBadge value={etf.cagr5Y} label="5Y CAGR" />
                  </div>

                  {/* 52W range */}
                  <div className="text-xs text-gray-500 text-right hidden md:block">
                    <div>H: ₹{etf.high52W ?? "—"}</div>
                    <div>L: ₹{etf.low52W ?? "—"}</div>
                  </div>

                  <div className="text-xs text-gray-600 hidden md:block">{etf.dataSource}</div>
                </motion.div>
              ))}
            </div>

            {/* Disclaimer */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="mt-8 flex gap-3 p-5 rounded-2xl bg-yellow-500/5 border border-yellow-500/20">
              <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-300 font-semibold mb-1">Important Disclaimer</p>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {data?.disclaimer ?? "Past performance does not guarantee future returns. All data is sourced from Yahoo Finance for informational purposes only. This is NOT financial advice. Rankings are based on historical CAGR only. Please consult a SEBI-registered investment advisor before making any investment decisions."}
                </p>
              </div>
            </motion.div>

            <div className="mt-4 text-center">
              <a href="https://finance.yahoo.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-400 transition-colors">
                <ExternalLink className="w-3 h-3" /> Data sourced from Yahoo Finance
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
