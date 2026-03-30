"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Search, Filter, Calendar, Clock, User, ChevronRight, Mic } from "lucide-react"
import Link from "next/link"
import { useArmorStore } from "@/lib/store"
import { ENTITY_COLORS } from "@/lib/financial-entities"

const TAG_OPTIONS = ["All", "home-loan", "sip", "emi", "budget", "retirement", "personal-loan", "mutual-fund"]

export default function HistoryPage() {
  const [search, setSearch] = useState("")
  const [activeTag, setActiveTag] = useState("All")
  const { sessions } = useArmorStore()

  const filtered = sessions.filter((s) => {
    const matchSearch =
      !search ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.summary.toLowerCase().includes(search.toLowerCase()) ||
      s.transcript.some((t) => t.toLowerCase().includes(search.toLowerCase()))
    const matchTag = activeTag === "All" || s.tags.includes(activeTag)
    return matchSearch && matchTag
  })

  return (
    <div className="min-h-screen bg-[#050508] pt-24 pb-16 px-6">
      <div className="orb absolute top-20 right-0 w-[400px] h-[400px] bg-blue-500/8" />
      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
            Financial <span className="gradient-text">Memory</span>
          </h1>
          <p className="text-gray-400">Your complete history of financial conversations.</p>
        </motion.div>

        {/* Search + Filter */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="space-y-4 mb-8">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search conversations, topics, amounts..."
              className="w-full bg-white/5 border border-white/10 rounded-2xl pl-11 pr-4 py-4 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:bg-white/8 transition-all"
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Filter className="w-4 h-4 text-gray-500 mt-0.5" />
            {TAG_OPTIONS.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  activeTag === tag
                    ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
                    : "bg-white/5 text-gray-400 border border-white/10 hover:border-white/20 hover:text-gray-200"
                }`}
              >
                {tag === "All" ? "All Sessions" : `#${tag}`}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Stats Bar */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="glass rounded-2xl px-6 py-4 mb-8 flex flex-wrap gap-6">
          <div>
            <div className="text-2xl font-bold gradient-text">{sessions.length}</div>
            <div className="text-xs text-gray-400">Total Sessions</div>
          </div>
          <div>
            <div className="text-2xl font-bold gradient-text">61 min</div>
            <div className="text-xs text-gray-400">Total Duration</div>
          </div>
          <div>
            <div className="text-2xl font-bold gradient-text">22</div>
            <div className="text-xs text-gray-400">Entities Tracked</div>
          </div>
          <div className="ml-auto">
            <Link href="/dashboard" className="flex items-center gap-2 text-xs text-cyan-300 hover:text-cyan-200 transition-colors">
              <Mic className="w-3.5 h-3.5" />
              New Recording
            </Link>
          </div>
        </motion.div>

        {/* Sessions List */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="text-center py-20 text-gray-600">
              <Search className="w-10 h-10 mx-auto mb-3 opacity-40" />
              <p>No sessions found</p>
            </div>
          ) : (
            filtered.map((session, i) => (
              <motion.div
                key={session.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Link href={`/session/${session.id}`} className="block glass rounded-3xl p-6 hover:border-cyan-500/20 hover:-translate-y-0.5 transition-all duration-300 group">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="flex-1">
                      <div className="flex flex-wrap gap-1.5 mb-2">
                        {session.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-gray-400 border border-white/10">
                            #{tag}
                          </span>
                        ))}
                      </div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">{session.title}</h3>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-600 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all flex-shrink-0 mt-1" />
                  </div>

                  <p className="text-sm text-gray-400 leading-relaxed mb-4 line-clamp-2">{session.summary}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3 h-3" />
                        {session.date}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {session.duration}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <User className="w-3 h-3" />
                        {session.participants.join(", ")}
                      </span>
                    </div>
                    <div className="flex gap-1.5">
                      {session.entities.slice(0, 3).map((entity, j) => {
                        const colors = ENTITY_COLORS[entity.type as keyof typeof ENTITY_COLORS]
                        return (
                          <span key={j} className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors.bg} ${colors.text} ${colors.border} border`}>
                            {entity.type}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
