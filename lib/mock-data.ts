export interface FinancialEntity {
  text: string
  type: "loan" | "emi" | "sip" | "interest" | "investment" | "expense" | "income" | "insurance"
  amount?: string
}

export interface ConversationSession {
  id: string
  title: string
  date: string
  duration: string
  participants: string[]
  transcript: string[]
  summary: string
  entities: FinancialEntity[]
  tags: string[]
}

export const mockSessions: ConversationSession[] = [
  {
    id: "session-001",
    title: "Home Loan Discussion",
    date: "2026-03-29",
    duration: "12 min",
    participants: ["Rajat", "Dad"],
    transcript: [
      "Rajat: Papa, I was thinking about taking a home loan for the flat in Sector 45.",
      "Dad: Kitna loan chahiye? How much are you thinking?",
      "Rajat: Around 40 lakhs. The EMI will be roughly 35,000 per month for 20 years.",
      "Dad: Bhai, 35,000 EMI bahut zyada hai. What is the interest rate?",
      "Rajat: SBI is offering 8.4% per annum. HDFC is at 8.6%.",
      "Dad: Apna SIP band mat karna. Keep at least 10,000 SIP running.",
      "Rajat: Haan, I'll keep the 15,000 SIP in Mirae Asset going.",
      "Dad: And make sure you have an insurance cover also. Term insurance at least 1 crore.",
    ],
    summary:
      "Discussed taking a home loan of ₹40 lakhs for a flat in Sector 45. EMI of approximately ₹35,000/month for 20 years at 8.4% p.a. (SBI). Decided to maintain ₹15,000 SIP in Mirae Asset. Also flagged need for term insurance of at least ₹1 crore.",
    entities: [
      { text: "home loan", type: "loan", amount: "₹40 lakhs" },
      { text: "EMI", type: "emi", amount: "₹35,000/month" },
      { text: "SIP", type: "sip", amount: "₹15,000" },
      { text: "interest rate", type: "interest", amount: "8.4% p.a." },
      { text: "term insurance", type: "insurance", amount: "₹1 crore" },
    ],
    tags: ["home-loan", "emi", "sip", "insurance"],
  },
  {
    id: "session-002",
    title: "SIP Planning with Friends",
    date: "2026-03-27",
    duration: "8 min",
    participants: ["Rajat", "Arjun", "Priya"],
    transcript: [
      "Arjun: Yaar, tumne konsa mutual fund liya?",
      "Rajat: Maine Parag Parikh Flexi Cap liya hai. 5,000 monthly SIP.",
      "Priya: I started a SIP in Nifty 50 index fund, 3,000 per month.",
      "Arjun: Mera bhi index fund main interest hai. HDFC Nifty 50 or SBI Nifty 50?",
      "Rajat: Both are good. Expense ratio dekho — SBI is 0.12%, HDFC is 0.2%.",
      "Priya: I am also thinking about starting a ELSS fund for tax saving.",
      "Arjun: Yes, ELSS saves up to 1.5 lakh under Section 80C.",
      "Rajat: Agree. Axis Long Term Equity is good for ELSS.",
    ],
    summary:
      "Friends discussed mutual fund SIP options. Rajat has ₹5,000/month in Parag Parikh Flexi Cap. Priya investing ₹3,000/month in Nifty 50 Index. Discussed ELSS for tax saving under Section 80C (up to ₹1.5 lakh). Compared Nifty 50 funds by expense ratio.",
    entities: [
      { text: "SIP", type: "sip", amount: "₹5,000/month" },
      { text: "SIP", type: "sip", amount: "₹3,000/month" },
      { text: "ELSS", type: "investment", amount: "₹1.5 lakh (80C)" },
      { text: "expense ratio", type: "expense", amount: "0.12%" },
    ],
    tags: ["sip", "mutual-fund", "elss", "tax-saving"],
  },
  {
    id: "session-003",
    title: "Family Monthly Budget Review",
    date: "2026-03-25",
    duration: "15 min",
    participants: ["Rajat", "Mom", "Dad"],
    transcript: [
      "Mom: Is mahine grocery mein 12,000 lage. Bahut zyada ho raha hai.",
      "Dad: Utility bills bhi 4,500 aaye. Electricity double ho gayi.",
      "Rajat: My EMI this month is 18,000 for the car loan.",
      "Mom: And school fees for Riya — 8,500 quarterly.",
      "Rajat: Total fixed expenses are around 42,000. Income is 85,000.",
      "Dad: So roughly 43,000 left for savings and other expenses.",
      "Rajat: I want to increase my SIP from 10,000 to 15,000 next month.",
      "Mom: Theek hai, but keep some emergency fund bhi.",
    ],
    summary:
      "Monthly family budget reviewed. Total fixed expenses: ~₹42,000 (groceries ₹12,000, utilities ₹4,500, car EMI ₹18,000, school fees ₹8,500). Income: ₹85,000. Surplus: ₹43,000. Planning to increase SIP from ₹10,000 to ₹15,000. Noted need for emergency fund.",
    entities: [
      { text: "car loan EMI", type: "emi", amount: "₹18,000" },
      { text: "SIP increase", type: "sip", amount: "₹15,000" },
      { text: "monthly expenses", type: "expense", amount: "₹42,000" },
      { text: "income", type: "income", amount: "₹85,000" },
    ],
    tags: ["budget", "emi", "family", "sip"],
  },
  {
    id: "session-004",
    title: "Personal Loan vs Credit Card",
    date: "2026-03-20",
    duration: "6 min",
    participants: ["Rajat", "Arjun"],
    transcript: [
      "Arjun: Yaar, mujhe 2 lakh chahiye abhi. Credit card se nikalu ya personal loan lu?",
      "Rajat: Credit card ka interest 36-42% p.a. hota hai. Bahut zyada.",
      "Arjun: Personal loan mein kitna lagega?",
      "Rajat: Around 12-15% p.a. depending on your credit score.",
      "Arjun: Mera CIBIL score 720 hai.",
      "Rajat: That's decent. You'll get 13-14% easily. EMI for 2 lakh at 14% for 2 years is around 9,600/month.",
      "Arjun: Okay, personal loan better lagta hai.",
    ],
    summary:
      "Advised Arjun on borrowing ₹2 lakhs. Compared personal loan (13-14% p.a.) vs credit card (36-42% p.a.). With CIBIL score of 720, personal loan EMI of ~₹9,600/month for 2 years recommended.",
    entities: [
      { text: "personal loan", type: "loan", amount: "₹2 lakhs" },
      { text: "EMI", type: "emi", amount: "₹9,600/month" },
      { text: "credit card interest", type: "interest", amount: "36-42% p.a." },
      { text: "loan interest", type: "interest", amount: "13-14% p.a." },
    ],
    tags: ["personal-loan", "credit-card", "interest"],
  },
  {
    id: "session-005",
    title: "Retirement Planning",
    date: "2026-03-15",
    duration: "20 min",
    participants: ["Dad", "Uncle Suresh"],
    transcript: [
      "Dad: Suresh bhai, retirement ke baad kitna corpus chahiye hota hai?",
      "Uncle: Depends on your monthly expense. If 50,000/month, you need around 1.5 crore at retirement.",
      "Dad: NPS mein kuch invest karu kya?",
      "Uncle: Haan, NPS is good. Tier 1 account mein 50,000 extra deduction milti hai under 80CCD.",
      "Dad: PPF mein bhi dalun kya? 1.5 lakh per year?",
      "Uncle: PPF is very safe, guaranteed 7.1% return. Good for debt component.",
      "Dad: So mix rakho — NPS for equity exposure, PPF for safety.",
      "Uncle: Bilkul. And don't forget to review every year.",
    ],
    summary:
      "Retirement corpus planning discussion. Need ~₹1.5 crore for ₹50,000/month expense post-retirement. Recommended mix: NPS (Tier 1) for equity exposure with ₹50,000 additional deduction under 80CCD, and PPF at ₹1.5 lakh/year (7.1% guaranteed return) for safety.",
    entities: [
      { text: "retirement corpus", type: "investment", amount: "₹1.5 crore" },
      { text: "NPS", type: "investment", amount: "₹50,000 (80CCD)" },
      { text: "PPF", type: "investment", amount: "₹1.5 lakh/year" },
      { text: "monthly expense", type: "expense", amount: "₹50,000" },
    ],
    tags: ["retirement", "nps", "ppf", "long-term"],
  },
]

export const insightsData = {
  monthlyEMI: [
    { month: "Oct", amount: 35000 },
    { month: "Nov", amount: 35000 },
    { month: "Dec", amount: 53000 },
    { month: "Jan", amount: 53000 },
    { month: "Feb", amount: 53000 },
    { month: "Mar", amount: 53000 },
  ],
  sipContributions: [
    { month: "Oct", amount: 10000 },
    { month: "Nov", amount: 10000 },
    { month: "Dec", amount: 10000 },
    { month: "Jan", amount: 12000 },
    { month: "Feb", amount: 12000 },
    { month: "Mar", amount: 15000 },
  ],
  loanBreakdown: [
    { name: "Home Loan", value: 4000000 },
    { name: "Car Loan", value: 500000 },
    { name: "Personal Loan", value: 200000 },
  ],
  entityFrequency: [
    { name: "EMI", count: 12 },
    { name: "SIP", count: 9 },
    { name: "Loan", count: 7 },
    { name: "Investment", count: 5 },
    { name: "Insurance", count: 3 },
    { name: "Tax Saving", count: 4 },
  ],
}
