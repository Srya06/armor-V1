"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Mic, Square, Brain, CheckCircle, ArrowRight, Zap,
  Clock, BrainCircuit, Sparkles, AlertTriangle, Loader2,
  ShieldAlert, TrendingUp, Wallet, PiggyBank
} from "lucide-react"
import { useArmorStore } from "@/lib/store"
import { TiltCard } from "@/components/ui/tilt-card"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { ShiningText } from "@/components/ui/shining-text"
import Link from "next/link"
import { highlightEntities, localAnalyzeTranscript, LocalAnalysis } from "@/lib/financial-entities"

type EntityItem = { text: string; type: string; amount: string; timeline?: string | null; decisionStatus?: string }
type Analysis = LocalAnalysis & { parties?: string[]; entities: EntityItem[] }

declare global {
  interface Window {
    SpeechRecognition: any
    webkitSpeechRecognition: any
  }
}

const ENTITY_COLORS: Record<string, string> = {
  loan: "#f97316", emi: "#ef4444", sip: "#10b981",
  interest: "#f59e0b", investment: "#3b82f6",
  expense: "#a855f7", income: "#00d4ff", insurance: "#ec4899",
}

/* ── Risk Score Calculator ── */
function calcRiskScore(entities: EntityItem[]): number {
  let score = 30
  entities.forEach(e => {
    if (e.type === "loan") score += 18
    if (e.type === "emi") score += 12
    if (e.type === "expense") score += 8
    if (e.type === "sip") score -= 12
    if (e.type === "investment") score -= 10
    if (e.type === "insurance") score -= 6
    if (e.type === "income") score -= 8
    if (e.decisionStatus === "pending") score += 5
    if (e.decisionStatus === "decided") score -= 3
  })
  return Math.max(0, Math.min(100, score))
}

/* ── Language Detection ── */
function detectLanguage(transcript: string[]): { label: string; confidence: number } {
  const text = transcript.join(" ").toLowerCase()
  const hindiWords = ["hai", "hain", "karna", "mera", "meri", "yaar", "aur", "se", "ka", "ki", "ke", "nahi", "toh", "bhi", "kya", "main", "acha", "sahi", "bol", "kar", "lena", "dena", "hoon", "raha", "rahi"]
  const engWords = ["the", "is", "my", "i", "have", "will", "salary", "emi", "loan", "sip", "want", "need", "plan", "invest"]
  const hw = hindiWords.filter(w => text.includes(w)).length
  const ew = engWords.filter(w => text.includes(w)).length
  const confidence = Math.min(94, 70 + hw * 2 + ew * 1.5)
  if (hw > 5 && ew > 3) return { label: "Hindi + English (Hinglish)", confidence: Math.round(confidence) }
  if (hw > 5) return { label: "Hindi", confidence: Math.round(confidence) }
  return { label: "English", confidence: Math.round(Math.min(94, 75 + ew * 2)) }
}

/* ── Volume Meter ── */
function VolumeMeter({ volume }: { volume: number }) {
  return (
    <div className="flex items-end justify-center gap-1 h-14">
      {[...Array(20)].map((_, i) => {
        const threshold = (i / 20) * 100
        const active = volume > threshold
        return (
          <motion.div key={i} className="w-1.5 rounded-full transition-all duration-75"
            style={{
              height: `${8 + (i / 20) * 40}px`,
              background: active ? (i < 12 ? "#00d4ff" : i < 16 ? "#f59e0b" : "#ef4444") : "rgba(255,255,255,0.08)",
              boxShadow: active ? `0 0 4px ${i < 12 ? "#00d4ff" : "#ef4444"}` : "none",
            }} />
        )
      })}
    </div>
  )
}

/* ── Record Button ── */
function RecordButton({ isRecording, onToggle, disabled }: { isRecording: boolean; onToggle: () => void; disabled?: boolean }) {
  return (
    <div className="relative flex items-center justify-center">
      {isRecording && (
        <>
          <motion.div className="absolute rounded-full border border-red-500/50" style={{ width: 160, height: 160 }}
            animate={{ scale: [1, 1.5], opacity: [0.7, 0] }} transition={{ duration: 1.4, repeat: Infinity }} />
          <motion.div className="absolute rounded-full border border-red-400/25" style={{ width: 160, height: 160 }}
            animate={{ scale: [1, 1.9], opacity: [0.5, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: 0.7 }} />
        </>
      )}
      <MagneticButton>
        <motion.button onClick={onToggle} disabled={disabled}
          whileTap={{ scale: 0.92 }} whileHover={{ scale: 1.06 }}
          className="relative w-24 h-24 rounded-full flex items-center justify-center disabled:opacity-40"
          style={{
            background: isRecording ? "linear-gradient(135deg,#ef4444,#dc2626)" : "linear-gradient(135deg,#00d4ff,#3b82f6)",
            boxShadow: isRecording ? "0 0 60px rgba(239,68,68,0.7)" : "0 0 60px rgba(0,212,255,0.6)",
          }}>
          {isRecording ? <Square className="w-9 h-9 text-white fill-white" /> : <Mic className="w-9 h-9 text-white" />}
        </motion.button>
      </MagneticButton>
    </div>
  )
}

/* ── Risk Gauge ── */
function RiskGauge({ score }: { score: number }) {
  const level = score < 34 ? { label: "Low Risk", color: "#10b981" } : score < 67 ? { label: "Moderate Risk", color: "#f59e0b" } : { label: "High Risk", color: "#ef4444" }
  return (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs text-gray-500 uppercase tracking-widest font-mono">Financial Risk Score</p>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full" style={{ background: level.color + "20", color: level.color }}>{level.label}</span>
      </div>
      <div className="relative h-3 rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.06)" }}>
        {/* gradient track */}
        <div className="absolute inset-0 rounded-full" style={{ background: "linear-gradient(90deg,#10b981,#f59e0b 50%,#ef4444)" }} />
        {/* mask */}
        <motion.div className="absolute inset-y-0 right-0 rounded-full"
          style={{ background: "#0a0f1a" }}
          initial={{ width: "100%" }}
          animate={{ width: `${100 - score}%` }}
          transition={{ duration: 1.2, ease: "easeOut" }} />
        {/* thumb */}
        <motion.div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full border-2 border-white shadow-lg"
          style={{ background: level.color }}
          initial={{ left: "0%" }}
          animate={{ left: `calc(${score}% - 8px)` }}
          transition={{ duration: 1.2, ease: "easeOut" }} />
      </div>
      <div className="flex justify-between text-xs text-gray-600 mt-1">
        <span>Low</span><span>Medium</span><span>High</span>
      </div>
    </div>
  )
}

/* ── Financial Snapshot ── */
function FinancialSnapshot({ entities }: { entities: EntityItem[] }) {
  const emi = entities.find(e => e.type === "emi")
  const income = entities.find(e => e.type === "income")
  const sip = entities.find(e => e.type === "sip")
  const loan = entities.find(e => e.type === "loan")

  const cards = [
    emi && { icon: Wallet, label: "Active EMI", value: emi.amount, sub: emi.timeline ?? "monthly", color: "#ef4444" },
    income && { icon: TrendingUp, label: "Monthly Income", value: income.amount, sub: income.timeline ?? "recurring", color: "#00d4ff" },
    sip && { icon: PiggyBank, label: "Planned SIP", value: sip.amount, sub: sip.timeline ?? "monthly", color: "#10b981" },
    loan && { icon: ShieldAlert, label: "Active Loan", value: loan.amount, sub: loan.timeline ?? "Outstanding", color: "#f97316" },
  ].filter(Boolean) as { icon: React.ElementType; label: string; value: string; sub: string; color: string }[]

  if (cards.length === 0) return null

  return (
    <div className="mb-5">
      <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-3">Financial Snapshot</p>
      <div className="grid grid-cols-2 gap-2">
        {cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
            className="flex items-start gap-2.5 p-3 rounded-xl" style={{ background: c.color + "0f", border: `1px solid ${c.color}30` }}>
            <c.icon className="w-4 h-4 mt-0.5 flex-shrink-0" style={{ color: c.color }} />
            <div>
              <div className="text-xs text-gray-500 mb-0.5">{c.label}</div>
              <div className="text-sm font-bold" style={{ color: c.color }}>{c.value}</div>
              <div className="text-xs text-gray-600">{c.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* ── MAIN PAGE ── */
export default function DashboardPage() {
  const { addSession } = useArmorStore()

  const [phase, setPhase] = useState<"idle" | "recording" | "processing" | "done">("idle")
  const [transcript, setTranscript] = useState<{ text: string; ts: string }[]>([])
  const [interimText, setInterimText] = useState("")
  const [timer, setTimer] = useState(0)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [volume, setVolume] = useState(0)
  const [processingMsg, setProcessingMsg] = useState("Analyzing…")

  const recognitionRef = useRef<SpeechRecognition | null>(null)
  const isActiveRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const transcriptRef = useRef<{ text: string; ts: string }[]>([])
  const timerValueRef = useRef(0)
  const streamRef = useRef<MediaStream | null>(null)
  const animFrameRef = useRef<number>(0)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => { transcriptRef.current = transcript }, [transcript])
  useEffect(() => { timerValueRef.current = timer }, [timer])
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [transcript, interimText])

  const formatTime = (s: number) =>
    `${Math.floor(s / 60).toString().padStart(2, "0")}:${(s % 60).toString().padStart(2, "0")}`

  /* Volume Monitor */
  const startVolumeMonitor = (stream: MediaStream) => {
    const ctx = new AudioContext()
    const src = ctx.createMediaStreamSource(stream)
    const analyser = ctx.createAnalyser()
    analyser.fftSize = 256
    src.connect(analyser)
    const data = new Uint8Array(analyser.frequencyBinCount)
    const tick = () => {
      analyser.getByteFrequencyData(data)
      setVolume(Math.min(100, (data.reduce((a, b) => a + b, 0) / data.length) * 2.5))
      animFrameRef.current = requestAnimationFrame(tick)
    }
    animFrameRef.current = requestAnimationFrame(tick)
  }

  /* Start Recording */
  const startRecording = useCallback(async () => {
    setError(null); setTranscript([]); setInterimText(""); setAnalysis(null)
    setSessionId(null); setVolume(0); transcriptRef.current = []

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false })
      streamRef.current = stream
      startVolumeMonitor(stream)
    } catch {
      setError("🔒 Microphone blocked. Click the lock icon in Chrome → Allow microphone → Reload.")
      return
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { setError("Please use Google Chrome for speech recognition."); return }

    const rec = new SR()
    rec.continuous = true
    rec.interimResults = true
    rec.maxAlternatives = 1
    rec.lang = "en-IN"

    rec.onstart = () => {
      setPhase("recording"); setTimer(0); timerValueRef.current = 0
      if (timerRef.current) clearInterval(timerRef.current)
      timerRef.current = setInterval(() => setTimer(t => { timerValueRef.current = t + 1; return t + 1 }), 1000)
    }

    rec.onresult = (event: SpeechRecognitionEvent) => {
      let interim = ""
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const r = event.results[i]
        if (r.isFinal) {
          const text = r[0].transcript.trim()
          if (text) {
            const entry = { text, ts: formatTime(timerValueRef.current) }
            transcriptRef.current = [...transcriptRef.current, entry]
            setTranscript([...transcriptRef.current])
            setInterimText("")
          }
        } else { interim += r[0].transcript }
      }
      setInterimText(interim)
    }

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (["no-speech", "aborted"].includes(event.error)) return
      if (event.error === "not-allowed") {
        setError("Microphone blocked — allow mic in Chrome."); isActiveRef.current = false
      }
    }

    rec.onend = () => { if (isActiveRef.current) { try { rec.start() } catch { } } }

    isActiveRef.current = true
    recognitionRef.current = rec
    try { rec.start() } catch { setError("Could not start microphone."); isActiveRef.current = false }
  }, [])

  /* Stop + Analyze */
  const stopRecording = useCallback(async () => {
    isActiveRef.current = false
    if (timerRef.current) clearInterval(timerRef.current)
    cancelAnimationFrame(animFrameRef.current)
    setVolume(0)

    if (recognitionRef.current) {
      recognitionRef.current.onend = null
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    streamRef.current?.getTracks().forEach(t => t.stop())
    streamRef.current = null

    const finalLines = [
      ...transcriptRef.current.map(l => l.text),
      ...(interimText.trim() ? [interimText.trim()] : [])
    ]
    setInterimText("")

    if (finalLines.length === 0) {
      setError("No speech detected. Use Chrome and ensure your mic is the default device in Windows Sound Settings.")
      setPhase("idle"); return
    }

    setPhase("processing"); setProcessingMsg("Extracting financial insights with Gemini AI…")

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript: finalLines }),
      })
      const data = await res.json()
      if (res.ok && data.success) {
        setAnalysis(data.analysis)
        const id = `session-${Date.now()}`; setSessionId(id)
        addSession({
          id, title: data.analysis.title,
          date: new Date().toISOString().slice(0, 10),
          duration: formatTime(timerValueRef.current),
          participants: data.analysis.parties || ["You"],
          transcript: finalLines, summary: data.analysis.summary,
          entities: (data.analysis.entities || []).map((e: EntityItem) => ({
            text: e.text, type: e.type as "loan" | "emi" | "sip" | "interest" | "investment" | "expense" | "income" | "insurance", amount: e.amount,
          })),
          tags: data.analysis.tags || [],
        })
      } else throw new Error(data.error || "failed")
    } catch {
      setProcessingMsg("Using local analysis…")
      const local = localAnalyzeTranscript(finalLines)
      setAnalysis(local)
      const id = `session-${Date.now()}`; setSessionId(id)
      addSession({
        id, title: local.title, date: new Date().toISOString().slice(0, 10),
        duration: formatTime(timerValueRef.current), participants: local.parties || ["You"],
        transcript: finalLines, summary: local.summary,
        entities: local.entities.map(e => ({
          text: e.text, type: e.type as "loan" | "emi" | "sip" | "interest" | "investment" | "expense" | "income" | "insurance", amount: e.amount,
        })),
        tags: local.tags,
      })
    }
    setPhase("done")
  }, [interimText, addSession])

  const handleToggle = () => { if (phase === "idle") startRecording(); else if (phase === "recording") stopRecording() }
  const handleReset = () => {
    setPhase("idle"); setTranscript([]); setInterimText("")
    setAnalysis(null); setError(null); setTimer(0); setSessionId(null)
    transcriptRef.current = []
  }

  // Derived
  const textLines = transcript.map(l => l.text)
  const langInfo = phase === "done" ? detectLanguage(textLines) : null
  const riskScore = analysis ? calcRiskScore(analysis.entities) : 0
  const committed = analysis?.entities.filter(e => e.decisionStatus === "decided") ?? []
  const pending = analysis?.entities.filter(e => e.decisionStatus === "pending") ?? []
  const mentioned = analysis?.entities.filter(e => !e.decisionStatus || e.decisionStatus === "mentioned") ?? []

  return (
    <div className="min-h-screen bg-[#020408] pt-24 pb-20 px-6 overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-[600px] bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(0,212,255,0.06),transparent)]" />
        <div className="absolute inset-0 grid-bg opacity-40" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">

          {/* ── LEFT COLUMN ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
              <p className="text-xs text-cyan-400 font-mono uppercase tracking-widest mb-1">Live Microphone</p>
              <h1 className="text-3xl font-black text-white">
                {phase === "idle" && "Ready to Listen"}
                {phase === "recording" && <span className="text-red-400">Recording…</span>}
                {phase === "processing" && <ShiningText text="AI Analyzing…" className="text-3xl font-black" />}
                {phase === "done" && <span className="gradient-text">Analysis Done!</span>}
              </h1>
            </motion.div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="flex gap-3 px-4 py-3 rounded-2xl bg-red-500/10 border border-red-500/30">
                  <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                  <p className="text-sm text-red-300">{error}</p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Record Card */}
            <TiltCard className="glass-bright rounded-3xl p-8 glow-border-cyan" glowColor="rgba(0,212,255,0.1)" intensity={8}>
              <div className="flex flex-col items-center gap-5 min-h-[300px] justify-center">
                <RecordButton isRecording={phase === "recording"} onToggle={handleToggle} disabled={phase === "processing"} />
                <VolumeMeter volume={volume} />

                {phase === "recording" && (
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-2 h-2 rounded-full ${volume > 5 ? "bg-green-400 animate-pulse" : "bg-gray-500"}`} />
                    <span className={volume > 5 ? "text-green-400" : "text-gray-500"}>{volume > 5 ? `Mic active — ${Math.round(volume)}%` : "Speak now…"}</span>
                  </div>
                )}

                <div className="text-center">
                  <p className="text-sm font-semibold text-white">
                    {phase === "idle" && "Press to start recording"}
                    {phase === "recording" && `🎤 Listening — ${formatTime(timer)}`}
                    {phase === "processing" && processingMsg}
                    {phase === "done" && "✅ Analysis complete!"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    {phase === "idle" && "Web Speech API · Hindi + English + Hinglish"}
                    {phase === "recording" && "Words appear live → press ■ when done"}
                    {phase === "done" && "See insights on the right →"}
                  </p>
                </div>

                {phase === "processing" && (
                  <div className="flex items-center gap-2 text-xs text-cyan-400 px-4 py-2 glass rounded-full">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />{processingMsg}
                  </div>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/5 grid grid-cols-3 gap-4 text-center">
                {[
                  { icon: Clock, label: "Duration", v: formatTime(timer) },
                  { icon: Brain, label: "Lines", v: transcript.length },
                  { icon: Sparkles, label: "Entities", v: analysis?.entities.length ?? 0 },
                ].map(({ icon: Icon, label, v }) => (
                  <div key={label}>
                    <Icon className="w-3.5 h-3.5 text-gray-500 mx-auto mb-1" />
                    <div className="text-lg font-bold text-white">{v}</div>
                    <div className="text-xs text-gray-600">{label}</div>
                  </div>
                ))}
              </div>
            </TiltCard>

            <div className="grid grid-cols-2 gap-3">
              {[
                { href: "/planner", icon: BrainCircuit, label: "Financial Planner", color: "purple" },
                { href: "/insights", icon: Zap, label: "View Insights", color: "cyan" },
              ].map(({ href, icon: Icon, label, color }) => (
                <TiltCard key={href} className="glass rounded-2xl p-3" intensity={10}>
                  <Link href={href} className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 text-${color}-400`} />
                    <span className="text-xs font-semibold text-gray-300">{label}</span>
                    <ArrowRight className="w-3 h-3 text-gray-600 ml-auto" />
                  </Link>
                </TiltCard>
              ))}
            </div>

            {phase === "done" && (
              <button onClick={handleReset} className="w-full py-3 rounded-2xl glass text-sm text-gray-400 hover:text-white border border-white/10 transition-all">
                🔄 Record Another
              </button>
            )}
          </div>

          {/* ── RIGHT COLUMN ── */}
          <div className="lg:col-span-3 flex flex-col gap-5">

            {/* Live Transcript */}
            <TiltCard className="glass rounded-3xl p-6" intensity={5}>
              <div className="flex items-center gap-2 mb-4">
                <div className={`w-2 h-2 rounded-full ${phase === "recording" ? "bg-red-400 animate-pulse" : "bg-gray-600"}`} />
                <h3 className="text-sm font-semibold text-white">Live Transcript</h3>
                {phase === "recording" && (
                  <span className="ml-auto text-xs text-red-400 font-mono animate-pulse flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" /> LIVE
                  </span>
                )}
                {/* Language badge */}
                {langInfo && (
                  <div className="ml-auto flex items-center gap-3">
                    <span className="text-xs px-2.5 py-1 rounded-full bg-blue-500/15 text-blue-300 border border-blue-500/20">
                      🌐 {langInfo.label}
                    </span>
                    <span className="text-xs text-gray-500">{langInfo.confidence}% confident</span>
                  </div>
                )}
              </div>

              <div ref={scrollRef} className="space-y-2 min-h-[200px] max-h-[340px] overflow-y-auto pr-2">
                {transcript.length === 0 && !interimText ? (
                  <div className="flex flex-col items-center justify-center h-40 gap-3 text-gray-600 text-sm">
                    <Mic className="w-8 h-8 opacity-30" />
                    <p className="text-center">
                      {phase === "idle" && "Press mic → speak → words appear here live"}
                      {phase === "recording" && "Listening… speak now 🎤"}
                      {phase === "processing" && "Processing…"}
                    </p>
                  </div>
                ) : (
                  <>
                    {transcript.map((line, i) => (
                      <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }} className="flex gap-3">
                        {/* Timestamp */}
                        <span className="text-xs text-gray-600 font-mono mt-3 flex-shrink-0 w-10">[{line.ts}]</span>
                        <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center bg-cyan-500/20 text-cyan-400 mt-0.5">
                          <Mic className="w-3 h-3" />
                        </div>
                        <div className="flex-1 text-sm text-gray-200 leading-relaxed py-2 px-3 rounded-xl bg-white/3"
                          dangerouslySetInnerHTML={{ __html: highlightEntities(line.text) }} />
                      </motion.div>
                    ))}
                    {interimText && (
                      <div className="flex gap-3 opacity-50">
                        <span className="text-xs text-gray-700 font-mono mt-3 w-10">[--]</span>
                        <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center border border-cyan-500/30 mt-0.5">
                          <Loader2 className="w-3 h-3 text-cyan-400 animate-spin" />
                        </div>
                        <div className="flex-1 text-sm text-gray-400 italic leading-relaxed py-2 px-3 rounded-xl bg-white/2 border border-dashed border-white/10">
                          {interimText}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            </TiltCard>

            {/* ── ANALYSIS PANEL ── */}
            <AnimatePresence>
              {phase === "done" && analysis && (
                <motion.div initial={{ opacity: 0, y: 40, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.5, type: "spring", stiffness: 100 }}>
                  <TiltCard className="glass-bright glow-border-cyan rounded-3xl p-6" glowColor="rgba(0,212,255,0.08)" intensity={7}>

                    {/* Header */}
                    <div className="flex items-start gap-3 mb-5">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center flex-shrink-0"
                        style={{ boxShadow: "0 0 20px rgba(0,212,255,0.4)" }}>
                        <Brain className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-bold text-white">{analysis.title}</h3>
                          <CheckCircle className="w-4 h-4 text-emerald-400" />
                        </div>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          <p className="text-xs text-gray-400">Gemini AI · {formatTime(timer)}</p>
                          {langInfo && <span className="text-xs text-blue-400">🌐 {langInfo.label} · {langInfo.confidence}%</span>}
                        </div>
                      </div>
                    </div>

                    {/* Summary */}
                    <p className="text-sm text-gray-300 leading-relaxed mb-5 bg-white/3 rounded-xl px-4 py-3">{analysis.summary}</p>

                    {/* ── Risk Score Gauge ── */}
                    <RiskGauge score={riskScore} />

                    {/* ── Financial Snapshot ── */}
                    <FinancialSnapshot entities={analysis.entities} />

                    {/* ── Commitments (decided) ── */}
                    {committed.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-emerald-400 uppercase tracking-widest font-mono mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" /> Commitments Made
                        </p>
                        <div className="space-y-2">
                          {committed.map((e, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                              <span className="text-xs text-emerald-300 font-medium">{e.text}</span>
                              <span className="text-xs text-emerald-400 font-bold ml-auto">{e.amount}</span>
                              {e.timeline && <span className="text-xs text-gray-500 ml-2">⏱ {e.timeline}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Pending Decisions ── */}
                    {pending.length > 0 && (
                      <div className="mb-4">
                        <p className="text-xs font-semibold text-yellow-400 uppercase tracking-widest font-mono mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" /> Pending Decisions
                        </p>
                        <div className="space-y-2">
                          {pending.map((e, i) => (
                            <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20">
                              <Loader2 className="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" />
                              <span className="text-xs text-yellow-300 font-medium">{e.text}</span>
                              <span className="text-xs text-yellow-400 font-bold ml-auto">{e.amount}</span>
                              {e.timeline && <span className="text-xs text-gray-500 ml-2">⏱ {e.timeline}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── Mentioned ── */}
                    {mentioned.length > 0 && (
                      <div className="mb-5">
                        <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-gray-500 inline-block" /> Also Mentioned
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {mentioned.map((e, i) => {
                            const color = ENTITY_COLORS[e.type] ?? "#94a3b8"
                            return (
                              <span key={i} className="text-xs px-3 py-1.5 rounded-full font-medium"
                                style={{ background: color + "18", color, border: `1px solid ${color}30` }}>
                                {e.text}: {e.amount}
                              </span>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* ── Parties ── */}
                    {analysis.parties && analysis.parties.length > 0 && (
                      <div className="mb-5">
                        <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-2">Parties Involved</p>
                        <div className="flex flex-wrap gap-2">
                          {analysis.parties.map((p, i) => (
                            <span key={i} className="text-xs px-3 py-1 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/20">👤 {p}</span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* ── AI Insights ── */}
                    {analysis.insights.length > 0 && (
                      <div className="mb-5 space-y-2">
                        <p className="text-xs text-gray-500 uppercase tracking-widest font-mono mb-3">AI Insights</p>
                        {analysis.insights.map((insight, i) => (
                          <motion.div key={i} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 + i * 0.1 }}
                            className="flex gap-2.5 text-sm text-gray-300 bg-white/3 rounded-xl px-4 py-3">
                            <ArrowRight className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />{insight}
                          </motion.div>
                        ))}
                      </div>
                    )}

                    {/* Tags */}
                    {analysis.tags?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {analysis.tags.map((tag, i) => (
                          <span key={i} className="text-xs text-gray-500 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">{tag}</span>
                        ))}
                      </div>
                    )}

                    {/* Risk Note */}
                    {analysis.riskNote && (
                      <div className="flex gap-2 px-4 py-3 rounded-xl bg-orange-500/8 border border-orange-500/20 mb-4">
                        <AlertTriangle className="w-4 h-4 text-orange-400 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-orange-200">{analysis.riskNote}</p>
                      </div>
                    )}

                    <p className="text-xs text-gray-600 italic mb-5">{analysis.disclaimer}</p>

                    <div className="flex gap-3">
                      {sessionId && (
                        <Link href={`/session/${sessionId}`}
                          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-sm font-bold text-white hover:shadow-[0_0_30px_rgba(0,212,255,0.4)] transition-all">
                          <BrainCircuit className="w-4 h-4" /> Full Session
                        </Link>
                      )}
                      <Link href="/planner"
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl glass border border-purple-500/20 text-sm font-semibold text-purple-300 hover:border-purple-500/40 transition-all">
                        <Zap className="w-4 h-4" /> Plan Finances
                      </Link>
                    </div>
                  </TiltCard>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
