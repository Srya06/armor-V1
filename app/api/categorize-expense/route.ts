import { NextRequest, NextResponse } from "next/server"

// ── Category keyword rules ─────────────────────────────────────────────────
const CATEGORY_RULES: Record<string, string[]> = {
  Food: [
    "zomato", "swiggy", "food", "restaurant", "cafe", "coffee", "tea",
    "lunch", "dinner", "breakfast", "grocery", "groceries", "vegetables",
    "milk", "bread", "snacks", "eating", "eat", "meal", "chai", "khana",
    "bigbasket", "blinkit", "zepto", "dunzo", "hotel"
  ],
  Rent: [
    "rent", "house rent", "room rent", "apartment", "flat", "housing",
    "landlord", "pg", "paying guest", "accommodation", "lease"
  ],
  EMI: [
    "emi", "loan", "loan emi", "home loan", "car loan", "personal loan",
    "bike loan", "education loan", "mortgage", "installment", "kist",
    "equated monthly"
  ],
  Shopping: [
    "amazon", "flipkart", "myntra", "shopping", "clothes", "clothing",
    "shoes", "fashion", "meesho", "nykaa", "ajio", "mall", "market",
    "purchase", "bought", "buy", "gadget", "electronics", "phone", "laptop"
  ],
  Travel: [
    "uber", "ola", "rapido", "auto", "cab", "taxi", "bus", "train",
    "flight", "ticket", "travel", "trip", "petrol", "fuel", "diesel",
    "metro", "commute", "irctc", "indigo", "spicejet", "hotel stay",
    "booking", "make my trip", "goibibo"
  ],
  Utilities: [
    "electricity", "electric", "light bill", "water bill", "internet",
    "wifi", "broadband", "jio", "airtel", "vi", "bsnl", "recharge",
    "mobile bill", "phone bill", "gas", "lpg", "cylinder", "maintenance"
  ],
  Health: [
    "doctor", "hospital", "medicine", "medical", "pharmacy", "chemist",
    "health", "gym", "fitness", "insurance premium", "health insurance",
    "wellness", "apollo", "1mg", "netmeds", "surgery", "lab test"
  ],
  Entertainment: [
    "netflix", "prime", "hotstar", "spotify", "youtube premium", "ott",
    "movie", "cinema", "theatre", "game", "gaming", "playstation",
    "subscription", "music", "concert", "event"
  ],
  Others: [] // catch-all
}

// Classify a single text token into a category
function classifyText(text: string): string {
  const lower = text.toLowerCase()
  for (const [category, keywords] of Object.entries(CATEGORY_RULES)) {
    if (category === "Others") continue
    if (keywords.some(k => lower.includes(k))) return category
  }
  return "Others"
}

// Parse amount from text like "5000 on zomato", "spent 3k on food"
function extractAmountFromLine(line: string): number | null {
  const m = line.match(/(\d[\d,]*(?:\.\d+)?)\s*(lakh|lac|k|thousand)?/i)
  if (!m) return null
  let n = parseFloat(m[1].replace(/,/g, ""))
  const unit = (m[2] || "").toLowerCase()
  if (unit === "lakh" || unit === "lac") n *= 100000
  if (unit === "k" || unit === "thousand") n *= 1000
  return n > 0 ? n : null
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const {
      text,           // conversation text / transaction list (string)
      totalExpenses,  // total monthly expenses number (optional)
      transactions,   // array of { description, amount } (optional)
    } = body

    const categories: Record<string, number> = {
      Food: 0, Rent: 0, EMI: 0, Shopping: 0,
      Travel: 0, Utilities: 0, Health: 0, Entertainment: 0, Others: 0
    }

    // ── Mode 1: Structured transactions array ─────────────────────────────
    if (transactions && Array.isArray(transactions)) {
      for (const t of transactions) {
        const cat = classifyText(t.description || "")
        categories[cat] = (categories[cat] || 0) + (Number(t.amount) || 0)
      }
    }

    // ── Mode 2: Free text (conversation or comma-separated expenses) ───────
    if (text && typeof text === "string") {
      const lines = text.split(/[.\n,;]+/).map(l => l.trim()).filter(Boolean)
      for (const line of lines) {
        const amount = extractAmountFromLine(line)
        if (amount && amount >= 100) {
          // Check if amount is already categorised above
          const cat = classifyText(line)
          categories[cat] = (categories[cat] || 0) + amount
        }
      }
    }

    // ── Mode 3: Total expenses → estimate distribution ─────────────────────
    const hasRealData = Object.values(categories).some(v => v > 0)
    if (!hasRealData && totalExpenses && totalExpenses > 0) {
      // Typical Indian urban expense distribution
      const DISTRIBUTION: Record<string, number> = {
        Food: 0.20, Rent: 0.35, EMI: 0.15, Shopping: 0.08,
        Travel: 0.07, Utilities: 0.05, Health: 0.05, Entertainment: 0.03, Others: 0.02
      }
      for (const [cat, pct] of Object.entries(DISTRIBUTION)) {
        categories[cat] = Math.round(totalExpenses * pct)
      }
    }

    // ── Remove zero categories ────────────────────────────────────────────
    const nonZero: Record<string, number> = {}
    for (const [k, v] of Object.entries(categories)) {
      if (v > 0) nonZero[k] = v
    }

    const total = Object.values(nonZero).reduce((a, b) => a + b, 0)

    const percentages: Record<string, number> = {}
    for (const [k, v] of Object.entries(nonZero)) {
      percentages[k] = total > 0 ? Math.round((v / total) * 100) : 0
    }

    // Sort by amount descending
    const sorted = Object.entries(nonZero)
      .sort(([, a], [, b]) => b - a)
      .reduce((acc, [k, v]) => { acc[k] = v; return acc }, {} as Record<string, number>)
    const sortedPct = Object.entries(percentages)
      .sort(([a], [b]) => (sorted[b] || 0) - (sorted[a] || 0))
      .reduce((acc, [k, v]) => { acc[k] = v; return acc }, {} as Record<string, number>)

    return NextResponse.json({
      success: true,
      categories: sorted,
      percentages: sortedPct,
      total,
      itemCount: Object.keys(sorted).length,
      breakdown: Object.entries(sorted).map(([name, amount]) => ({
        name,
        amount,
        percentage: sortedPct[name] ?? 0,
      }))
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
