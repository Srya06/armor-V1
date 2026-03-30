// Financial Calculator Engine — All math, no predictions
// Uses: FIRE formula, Compound Interest, Debt strategies, 50-30-20 rule

export interface PlannerInput {
  salary: number       // monthly
  expenses: number     // monthly
  debt: number         // total outstanding
  interestRate?: number  // annual % (default 10%)
  goalYears?: number     // projection years (default 10)
}

export interface DebtPlan {
  monthlyPayment: number
  monthsToClear: number
  totalInterestPaid: number
  strategy: "snowball" | "avalanche"
}

export interface PlannerResult {
  monthlySavings: number
  savingsRate: number           // %
  fireTarget: number            // 25x annual expenses
  yearsToFIRE: number
  investmentProjection: number  // compound interest over goalYears
  growthData: { year: number; conservative: number; moderate: number; aggressive: number }[]
  debtPlan: DebtPlan
  budgetBreakdown: { needs: number; wants: number; savings: number; recommended: { needs: number; wants: number; savings: number } }
  riskScore: number             // 0-100
  riskLabel: string
  suggestions: string[]
  disclaimer: string
}

// Compound interest: A = P(1+r)^t
export function compoundGrowth(principal: number, annualRate: number, years: number): number {
  return principal * Math.pow(1 + annualRate, years)
}

// SIP future value: FV = P × [((1+r)^n - 1) / r] × (1+r)
export function sipFutureValue(monthly: number, annualRate: number, years: number): number {
  const r = annualRate / 12
  const n = years * 12
  if (r === 0) return monthly * n
  return monthly * ((Math.pow(1 + r, n) - 1) / r) * (1 + r)
}

// CAGR calculation
export function calculateCAGR(startValue: number, endValue: number, years: number): number {
  if (startValue <= 0 || years <= 0) return 0
  return (Math.pow(endValue / startValue, 1 / years) - 1) * 100
}

// FIRE target = 25 × annual expenses
export function fireTarget(monthlyExpenses: number): number {
  return monthlyExpenses * 12 * 25
}

// Years to FIRE given monthly savings and target
export function yearsToFIRE(monthlySavings: number, fire: number, annualReturn = 0.10): number {
  if (monthlySavings <= 0) return 99
  // binary search for years
  let lo = 0, hi = 60
  while (hi - lo > 0.1) {
    const mid = (lo + hi) / 2
    if (sipFutureValue(monthlySavings, annualReturn, mid) >= fire) hi = mid
    else lo = mid
  }
  return Math.round(lo * 10) / 10
}

// Debt strategy: 30% of salary for repayment
export function calculateDebtPlan(debt: number, salary: number, annualInterest = 0.14): DebtPlan {
  const monthlyPayment = Math.min(salary * 0.3, debt)
  const r = annualInterest / 12
  let monthsToClear = 0
  let totalInterest = 0
  let remaining = debt

  if (r === 0) {
    monthsToClear = debt / monthlyPayment
  } else {
    // Loan amortization
    monthsToClear = Math.log(monthlyPayment / (monthlyPayment - r * debt)) / Math.log(1 + r)
    totalInterest = monthlyPayment * monthsToClear - debt
  }

  return {
    monthlyPayment: Math.round(monthlyPayment),
    monthsToClear: Math.ceil(isFinite(monthsToClear) ? monthsToClear : 999),
    totalInterestPaid: Math.round(Math.max(0, totalInterest)),
    strategy: "avalanche",
  }
}

// Risk score 0–100 (higher = more risk)
export function riskScore(salary: number, expenses: number, debt: number): { score: number; label: string } {
  const emiBurden = debt > 0 ? (salary * 0.3) / salary : 0
  const savingsRate = Math.max(0, (salary - expenses) / salary)
  const debtToIncome = debt / (salary * 12)

  let score = 0
  if (savingsRate < 0.1) score += 40
  else if (savingsRate < 0.2) score += 20
  if (debtToIncome > 5) score += 30
  else if (debtToIncome > 2) score += 15
  if (expenses > salary) score += 30

  score = Math.min(100, score)
  const label = score < 25 ? "Low Risk" : score < 50 ? "Moderate" : score < 75 ? "High Risk" : "Critical"
  return { score, label }
}

// Main calculator
export function calculatePlan(input: PlannerInput): PlannerResult {
  const { salary, expenses, debt } = input
  const rate = input.interestRate ?? 0.10
  const years = input.goalYears ?? 10

  const monthlySavings = salary - expenses
  const savingsRate = salary > 0 ? Math.round((monthlySavings / salary) * 100) : 0

  const fire = fireTarget(expenses)
  const ytf = yearsToFIRE(Math.max(0, monthlySavings), fire, rate)

  // Growth projections over goalYears
  const growthData = Array.from({ length: years }, (_, i) => ({
    year: i + 1,
    conservative: Math.round(sipFutureValue(Math.max(0, monthlySavings), 0.07, i + 1)),
    moderate: Math.round(sipFutureValue(Math.max(0, monthlySavings), rate, i + 1)),
    aggressive: Math.round(sipFutureValue(Math.max(0, monthlySavings), 0.15, i + 1)),
  }))

  const debtPlan = debt > 0 ? calculateDebtPlan(debt, salary) : {
    monthlyPayment: 0, monthsToClear: 0, totalInterestPaid: 0, strategy: "avalanche" as const
  }

  // 50-30-20 breakdown
  const budgetBreakdown = {
    needs: Math.round(expenses * 0.7),   // estimate
    wants: Math.round(expenses * 0.3),
    savings: Math.max(0, monthlySavings),
    recommended: {
      needs: Math.round(salary * 0.5),
      wants: Math.round(salary * 0.3),
      savings: Math.round(salary * 0.2),
    },
  }

  const { score, label } = riskScore(salary, expenses, debt)

  const suggestions: string[] = []
  if (savingsRate < 20) suggestions.push("Try to save at least 20% of your income — consider the 50-30-20 rule.")
  if (debt > salary * 12 * 3) suggestions.push("Your debt is more than 3× your annual income. Prioritize debt repayment using the Avalanche method.")
  if (expenses > salary) suggestions.push("Your expenses exceed your income. Identify and cut unnecessary 'wants' spending immediately.")
  if (monthlySavings > 0) suggestions.push(`Even a ₹${monthlySavings.toLocaleString("en-IN")} SIP at 10% p.a. could grow to ₹${growthData[years-1]?.moderate.toLocaleString("en-IN")} in ${years} years.`)
  if (ytf < 30) suggestions.push(`You could potentially achieve Financial Independence in ~${ytf} years. Stay consistent!`)

  return {
    monthlySavings,
    savingsRate,
    fireTarget: Math.round(fire),
    yearsToFIRE: ytf,
    investmentProjection: growthData[years - 1]?.moderate ?? 0,
    growthData,
    debtPlan,
    budgetBreakdown,
    riskScore: score,
    riskLabel: label,
    suggestions,
    disclaimer: "This analysis is based on historical financial principles and mathematical models. It is not financial advice. Consult a SEBI-registered advisor for personalized guidance.",
  }
}

// ─── VOICE EXTRACTOR ────────────────────────────────────────────────────────

function parseMoney(value: string, unit: string | undefined): number {
  const num = parseFloat(value)
  if (!unit) return num
  const u = unit.toLowerCase()
  if (u === "lakh" || u === "lac" || u === "l") return num * 100000
  if (u === "k" || u === "thousand") return num * 1000
  if (u === "crore" || u === "cr") return num * 10000000
  return num
}

export function extractFinancialData(text: string): { salary: number | null; expenses: number | null; debt: number | null } {
  const t = text.toLowerCase()
  let salary: number | null = null
  let expenses: number | null = null
  let debt: number | null = null

  // Salary patterns: "I earn 1 lakh", "salary is 85000", "my income is 50k"
  const salaryRx = /(?:earn|salary|income|package|ctc|get\s+paid)[^\d]*(\d+(?:\.\d+)?)\s*(lakh|lac|l|k|thousand|crore|cr)?/i
  const sm = t.match(salaryRx)
  if (sm) salary = parseMoney(sm[1], sm[2])

  // Expense patterns: "spend 60k", "expenses are 40000", "monthly cost is 50k"
  const expRx = /(?:spend|expense|expenses|cost|outflow|spending)[^\d]*(\d+(?:\.\d+)?)\s*(lakh|lac|l|k|thousand|crore|cr)?/i
  const em = t.match(expRx)
  if (em) expenses = parseMoney(em[1], em[2])

  // Debt patterns: "loan of 3 lakh", "debt is 5 lakh", "owe 2 lakh"
  const debtRx = /(?:loan|debt|owe|emi|borrowed|taken)[^\d]*(\d+(?:\.\d+)?)\s*(lakh|lac|l|k|thousand|crore|cr)?/i
  const dm = t.match(debtRx)
  if (dm) debt = parseMoney(dm[1], dm[2])

  return { salary, expenses, debt }
}
