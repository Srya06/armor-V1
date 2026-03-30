import { NextResponse } from "next/server"

// Indian ETFs and Index Funds on NSE (Yahoo Finance symbols end in .NS or .BO)
const INDIAN_ETF_SYMBOLS = [
  { symbol: "NIFTYBEES.NS", name: "Nippon Nifty BeES", category: "Equity - Large Cap" },
  { symbol: "JUNIORBEES.NS", name: "Nippon Junior BeES", category: "Equity - Mid Cap" },
  { symbol: "GOLDBEES.NS", name: "Nippon Gold BeES", category: "Gold" },
  { symbol: "BANKBEES.NS", name: "Nippon Bank BeES", category: "Equity - Sectoral" },
  { symbol: "ITBEES.NS", name: "Nippon IT BeES", category: "Equity - Sectoral" },
  { symbol: "LIQUIDBEES.NS", name: "Nippon Liquid BeES", category: "Debt - Liquid" },
  { symbol: "CPSEETF.NS", name: "CPSE ETF", category: "Equity - PSU" },
  { symbol: "SETFNIF50.NS", name: "SBI ETF Nifty 50", category: "Equity - Large Cap" },
  { symbol: "MOM50.NS", name: "Motilal Nifty 50 ETF", category: "Equity - Large Cap" },
  { symbol: "NETFIT.NS", name: "Nippon ETF Nifty IT", category: "Equity - Sectoral" },
]

async function fetchYahooQuote(symbol: string) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?interval=1d&range=5y`
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      "Accept": "application/json",
    },
    next: { revalidate: 3600 }, // cache 1 hour
  })
  if (!res.ok) return null
  const data = await res.json()
  return data
}

function calcCAGR(start: number, end: number, years: number) {
  if (!start || !end || years <= 0) return null
  return ((Math.pow(end / start, 1 / years) - 1) * 100).toFixed(2)
}

export async function GET() {
  const results = []

  for (const etf of INDIAN_ETF_SYMBOLS) {
    try {
      const raw = await fetchYahooQuote(etf.symbol)
      const chart = raw?.chart?.result?.[0]
      if (!chart) continue

      const quotes = chart.indicators?.quote?.[0]
      const timestamps = chart.timestamp
      const closes = quotes?.close

      if (!closes || closes.length < 2) continue

      // Filter nulls
      const validPairs = timestamps
        .map((t: number, i: number) => ({ t, c: closes[i] }))
        .filter((p: { t: number; c: number | null }) => p.c != null)

      const latest = validPairs[validPairs.length - 1]?.c ?? 0
      const oldest = validPairs[0]?.c ?? 0

      const totalYears = (validPairs.length) / 252  // trading days per year

      // 1Y return
      const oneYearAgo = validPairs[Math.max(0, validPairs.length - 252)]?.c
      const oneYearReturn = oneYearAgo ? (((latest - oneYearAgo) / oneYearAgo) * 100).toFixed(2) : null

      // 3Y return
      const threeYearAgo = validPairs[Math.max(0, validPairs.length - 756)]?.c
      const threeYearReturn = threeYearAgo ? calcCAGR(threeYearAgo, latest, 3) : null

      // 5Y CAGR
      const fiveYearCAGR = calcCAGR(oldest, latest, Math.min(totalYears, 5))

      // 52-week high/low
      const last52 = closes.slice(-252).filter((c: number | null) => c != null)
      const high52 = last52.length ? Math.max(...last52).toFixed(2) : null
      const low52 = last52.length ? Math.min(...last52).toFixed(2) : null

      const meta = chart.meta
      results.push({
        symbol: etf.symbol,
        name: etf.name,
        category: etf.category,
        price: latest.toFixed(2),
        currency: meta?.currency ?? "INR",
        exchange: meta?.exchangeName ?? "NSE",
        return1Y: oneYearReturn,
        return3Y: threeYearReturn,
        cagr5Y: fiveYearCAGR,
        high52W: high52,
        low52W: low52,
        dataSource: "Yahoo Finance",
        disclaimer: "Past performance does not guarantee future returns.",
      })
    } catch {
      // skip failed symbols
    }
  }

  // Sort by 5Y CAGR descending
  results.sort((a, b) => {
    const ca = parseFloat(a.cagr5Y ?? "-999")
    const cb = parseFloat(b.cagr5Y ?? "-999")
    return cb - ca
  })

  return NextResponse.json({
    success: true,
    fetchedAt: new Date().toISOString(),
    count: results.length,
    etfs: results,
    disclaimer:
      "Data sourced from Yahoo Finance. Based on historical data only. Not financial advice. Consult a SEBI-registered advisor.",
  })
}
