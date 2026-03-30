"use client"

import { use } from "react"
import { motion } from "framer-motion"
import { ArrowLeft, User, Clock, Tag, Edit3, FileText, Mic, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { useArmorStore } from "@/lib/store"
import { ENTITY_COLORS } from "@/lib/financial-entities"

const FINANCIAL_WORDS = ["loan", "emi", "sip", "interest", "investment", "invest", "insurance",
  "tax", "nps", "ppf", "elss", "fd", "credit", "salary", "income", "expense", "budget", "savings"]

function highlightText(text: string, entities: { text: string; type: string }[]) {
  const words = text.split(/(\s+)/)
  return words.map((word, i) => {
    const lower = word.toLowerCase().replace(/[.,!?]/g, "")
    const entity = entities.find(e => lower.includes(e.text.toLowerCase()))
    const isFinancial = FINANCIAL_WORDS.some(fw => lower === fw)

    if (entity) {
      const colors = ENTITY_COLORS[entity.type as keyof typeof ENTITY_COLORS]
      return colors ? (
        <span key={i} className={`px-1 py-0.5 rounded text-xs font-semibold ${colors.bg} ${colors.text}`}>{word}</span>
      ) : <span key={i} className="text-cyan-300 font-medium">{word}</span>
    }
    if (isFinancial) return <span key={i} className="text-cyan-300 font-medium">{word}</span>
    return <span key={i}>{word}</span>
  })
}

export default function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const { sessions } = useArmorStore()

  // Read from live store — never fallback to mock data
  const session = sessions.find(s => s.id === id)

  if (!session) {
    return (
      <div className="min-h-screen bg-[#050508] pt-24 pb-16 px-6 flex items-center justify-center">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-12 h-12 text-yellow-400 mx-auto" />
          <h2 className="text-xl font-bold text-white">Session not found</h2>
          <p className="text-gray-400 text-sm">This session may have been cleared. Sessions are stored in memory and reset on page reload.</p>
          <Link href="/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-semibold text-white">
            Record a New Session
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#050508] pt-24 pb-16 px-6">
      <div className="orb absolute top-20 left-0 w-[300px] h-[300px] bg-purple-500/8" />
      <div className="max-w-5xl mx-auto relative z-10">

        <Link href="/history" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to History
        </Link>

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex flex-wrap gap-2 mb-3">
            {session.tags.map(tag => (
              <span key={tag} className="px-3 py-1 rounded-full text-xs font-medium bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                {tag.startsWith("#") ? tag : `#${tag}`}
              </span>
            ))}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">{session.title}</h1>
          <div className="flex flex-wrap gap-6 text-sm text-gray-400">
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              {session.date} · {session.duration}
            </span>
            <span className="flex items-center gap-2">
              <User className="w-4 h-4 text-blue-400" />
              {session.participants.join(", ")}
            </span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Transcript */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }} className="glass rounded-3xl p-6">
              <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
                <FileText className="w-4 h-4 text-cyan-400" />
                Full Transcript ({session.transcript.length} lines)
              </h2>
              <div className="space-y-3">
                {session.transcript.map((line, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-3">
                    <div className="w-7 h-7 rounded-full flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-cyan-500 to-blue-600 mt-0.5">
                      <Mic className="w-3 h-3 text-white" />
                    </div>
                    <div className="flex-1 text-sm leading-relaxed px-4 py-3 rounded-2xl bg-white/5 text-gray-200">
                      {highlightText(line, session.entities)}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Summary */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }} className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-semibold text-white">AI Summary</h2>
                <Edit3 className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">{session.summary}</p>
            </motion.div>

            {/* Entities */}
            {session.entities.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }} className="glass rounded-3xl p-6">
                <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                  <Tag className="w-4 h-4 text-cyan-400" />
                  Financial Entities
                </h2>
                <div className="space-y-3">
                  {session.entities.map((entity, i) => {
                    const colors = ENTITY_COLORS[entity.type as keyof typeof ENTITY_COLORS]
                    if (!colors) return null
                    return (
                      <div key={i} className={`flex items-center justify-between px-3 py-2.5 rounded-xl border ${colors.bg} ${colors.border}`}>
                        <div>
                          <div className={`text-xs font-bold uppercase tracking-wider ${colors.text} mb-0.5`}>{entity.type}</div>
                          <div className="text-xs text-gray-300 capitalize">{entity.text}</div>
                        </div>
                        {entity.amount && <div className={`text-sm font-bold ${colors.text}`}>{entity.amount}</div>}
                      </div>
                    )
                  })}
                </div>
              </motion.div>
            )}

            {/* Record another */}
            <Link href="/dashboard"
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-bold text-white hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all">
              <Mic className="w-4 h-4" /> Record Another Conversation
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
