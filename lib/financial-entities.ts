export const FINANCIAL_KEYWORDS = [
  "loan", "loans", "emi", "sip", "interest", "investment", "invest",
  "mutual fund", "nifty", "sensex", "equity", "debt", "ppf", "nps",
  "insurance", "term insurance", "health insurance", "premium",
  "credit card", "cibil", "credit score", "income", "salary",
  "expense", "budget", "savings", "tax", "80c", "80ccd",
  "elss", "fd", "fixed deposit", "lic", "gold", "real estate",
  "mortgage", "principal", "tenure", "corpus", "return", "yield",
  "inflation", "indexation", "capital gain", "dividend", "portfolio",
  "asset", "liability", "net worth", "liquidity", "emergency fund",
  "retirement", "pension", "gratuity", "epf", "esop",
]

export const ENTITY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  loan: { bg: "bg-red-500/20", text: "text-red-300", border: "border-red-500/40" },
  emi: { bg: "bg-orange-500/20", text: "text-orange-300", border: "border-orange-500/40" },
  sip: { bg: "bg-emerald-500/20", text: "text-emerald-300", border: "border-emerald-500/40" },
  interest: { bg: "bg-yellow-500/20", text: "text-yellow-300", border: "border-yellow-500/40" },
  investment: { bg: "bg-blue-500/20", text: "text-blue-300", border: "border-blue-500/40" },
  expense: { bg: "bg-purple-500/20", text: "text-purple-300", border: "border-purple-500/40" },
  income: { bg: "bg-cyan-500/20", text: "text-cyan-300", border: "border-cyan-500/40" },
  insurance: { bg: "bg-pink-500/20", text: "text-pink-300", border: "border-pink-500/40" },
}

// Highlight financial keywords in a transcript line (returns HTML string)
export function highlightEntities(text: string): string {
  const highlights: Record<string, string> = {
    "emi": "#f97316", "loan": "#ef4444", "sip": "#10b981",
    "interest": "#f59e0b", "invest": "#3b82f6", "insurance": "#ec4899",
    "salary": "#00d4ff", "income": "#00d4ff", "expense": "#a855f7",
    "mutual fund": "#3b82f6", "nifty": "#00d4ff", "fd": "#f59e0b",
    "ppf": "#10b981", "nps": "#10b981", "tax": "#a855f7", "gold": "#f59e0b",
    "savings": "#10b981", "budget": "#a855f7", "corpus": "#3b82f6",
    "retirement": "#00d4ff", "equity": "#3b82f6", "debt": "#ef4444",
  }
  let result = text
  Object.entries(highlights).forEach(([word, color]) => {
    const regex = new RegExp(`\\b(${word}s?)\\b`, "gi")
    result = result.replace(regex, `<span style="color:${color};font-weight:600">$1</span>`)
  })
  return result
}

// ── Local Rule-Based Analysis (no API key required) ──────────────────────────

interface LocalEntity {
  text: string
  type: string
  amount: string
  timeline: string | null
  decisionStatus: "decided" | "pending" | "mentioned"
}

export interface LocalAnalysis {
  title: string
  summary: string
  entities: LocalEntity[]
  parties: string[]
  insights: string[]
  tags: string[]
  riskNote: string | null
  disclaimer: string
}

function parseAmount(sentence: string): string | null {
  const m = sentence.match(
    /(?:₹\s*)?(\d[\d,]*(?:\.\d+)?)\s*(lakh|lac|crore|cr|k|thousand)?(?:\s*(?:rupees?|rs\.?|per month))?/i
  )
  if (!m) return null
  const num = parseFloat(m[1].replace(/,/g, ""))
  const unit = (m[2] || "").toLowerCase()
  let val = num
  if (unit === "lakh" || unit === "lac") val = num * 100000
  else if (unit === "crore" || unit === "cr") val = num * 10000000
  else if (unit === "k" || unit === "thousand") val = num * 1000
  if (val < 100) return null
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)} Cr`
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)} L`
  return `₹${val.toLocaleString("en-IN")}`
}

function parseTimeline(sentence: string): string | null {
  const m = sentence.match(
    /(\d+)\s*(year|yr|month|months|week|day)s?|next\s+\w+|by\s+[A-Z][a-z]+|in\s+\d+\s*months?/i
  )
  return m ? m[0].trim() : null
}

function parseDecisionStatus(sentence: string): "decided" | "pending" | "mentioned" {
  const lower = sentence.toLowerCase()
  const decidedWords = ["will", "going to", "decided", "confirmed", "start", "done", "karna hai", "karenge", "lenge", "le liya"]
  const pendingWords = ["thinking", "maybe", "should i", "not sure", "considering", "sochna", "soch rahe", "check karte", "dekhte hain"]
  if (decidedWords.some(w => lower.includes(w))) return "decided"
  if (pendingWords.some(w => lower.includes(w))) return "pending"
  return "mentioned"
}

function parseParties(transcript: string[]): string[] {
  const parties = new Set<string>()
  const partyPatterns = [
    { pattern: /\b(i|me|mujhe|mera|main)\b/i, label: "self" },
    { pattern: /\b(wife|husband|spouse|ghar wale|family|biwi|pati)\b/i, label: "spouse/family" },
    { pattern: /\b(bank|banker|bank manager|branch)\b/i, label: "bank/banker" },
    { pattern: /\b(agent|advisor|CA|chartered accountant)\b/i, label: "financial advisor" },
    { pattern: /\b(friend|yaar|dost)\b/i, label: "friend" },
    { pattern: /\b(boss|manager|company|employer)\b/i, label: "employer" },
  ]
  transcript.forEach(s => {
    partyPatterns.forEach(({ pattern, label }) => {
      if (pattern.test(s)) parties.add(label)
    })
  })
  return parties.size > 0 ? [...parties] : ["self"]
}

export function localAnalyzeTranscript(transcript: string[]): LocalAnalysis {
  const entities: LocalEntity[] = []
  const tags: string[] = []

  const patterns: { keywords: string[]; type: string; label: string; tag: string }[] = [
    { keywords: ["emi", "equated monthly"], type: "emi", label: "EMI", tag: "#emi" },
    { keywords: ["home loan", "car loan", "personal loan", "loan"], type: "loan", label: "Loan", tag: "#loan" },
    { keywords: ["sip", "systematic investment"], type: "sip", label: "SIP", tag: "#sip" },
    { keywords: ["interest", "interest rate"], type: "interest", label: "Interest Rate", tag: "#interest" },
    { keywords: ["insurance", "premium", "term insurance"], type: "insurance", label: "Insurance", tag: "#insurance" },
    { keywords: ["salary", "income", "earn"], type: "income", label: "Income", tag: "#income" },
    { keywords: ["expense", "spend", "spending", "cost", "outflow"], type: "expense", label: "Expense", tag: "#expense" },
    { keywords: ["invest", "mutual fund", "mf", "elss", "ppf", "nps", "fd", "fixed deposit", "gold", "equity"], type: "investment", label: "Investment", tag: "#investment" },
  ]

  transcript.forEach(sentence => {
    const lower = sentence.toLowerCase()
    patterns.forEach(({ keywords, type, label, tag }) => {
      if (keywords.some(k => lower.includes(k))) {
        const amount = parseAmount(sentence)
        const timeline = parseTimeline(sentence)
        const decisionStatus = parseDecisionStatus(sentence)
        if (!tags.includes(tag)) tags.push(tag)
        const dup = entities.find(e => e.type === type && e.amount === (amount ?? "mentioned"))
        if (!dup) entities.push({ text: label, type, amount: amount ?? "mentioned", timeline, decisionStatus })
      }
    })
  })

  const topTypes = [...new Set(entities.map(e => e.type))]
  const titleMap: Record<string, string> = {
    loan: "Loan", emi: "EMI", sip: "SIP", interest: "Interest",
    insurance: "Insurance", income: "Income", expense: "Expenses", investment: "Investments",
  }
  const title = topTypes.length > 0
    ? `${topTypes.slice(0, 3).map(t => titleMap[t] ?? t).join(" & ")} Discussion`
    : "Financial Conversation"

  const entitySummary = entities.map(e => `${e.text} (${e.amount})`).join(", ")
  const summary = entities.length > 0
    ? `Captured ${transcript.length} statements. Financial topics detected: ${entitySummary}.`
    : `Captured ${transcript.length} statements. No financial amounts detected — try saying values clearly (e.g., "EMI is 25 thousand").`

  const insights: string[] = []
  const emi = entities.find(e => e.type === "emi")
  const sip = entities.find(e => e.type === "sip")
  const loan = entities.find(e => e.type === "loan")
  const income = entities.find(e => e.type === "income")

  if (emi) insights.push(`EMI of ${emi.amount} detected. Keep total EMIs under 40% of your monthly income.`)
  if (sip) insights.push(`SIP detected. Even small monthly SIPs grow significantly via compound interest over 10+ years.`)
  if (loan) insights.push(`Loan in scope. Use the Avalanche method (highest interest first) to save on total interest.`)
  if (income) insights.push(`Income mentioned. The 50-30-20 rule: 50% needs, 30% wants, 20% savings/investments.`)
  if (insights.length === 0)
    insights.push("Speak financial details clearly (amounts, loan type, EMI) for better entity detection.")

  const parties = parseParties(transcript)

  return {
    title,
    summary,
    entities,
    parties,
    insights,
    tags,
    riskNote: loan && emi ? "Review your EMI-to-income ratio to avoid over-leveraging." : null,
    disclaimer: "Local rule-based analysis — not financial advice. Add GOOGLE_API_KEY in .env.local for Gemini AI insights.",
  }
}
