"use client"

import { useEffect, useRef } from "react"
import Link from "next/link"
import { motion, useScroll, useTransform } from "framer-motion"
import { Mic, ArrowRight, ChevronDown, Shield, Brain, TrendingUp, Lock, Globe, BarChart, Zap } from "lucide-react"
import { HeroGlobe } from "@/components/ui/hero-globe"
import { TiltCard } from "@/components/ui/tilt-card"
import { MagneticButton } from "@/components/ui/magnetic-button"
import { AnimatedCounter } from "@/components/ui/animated-counter"
import { ZoomParallax } from "@/components/ui/zoom-parallax"
import Lenis from "@studio-freight/lenis"

const parallaxImages = [
  { src: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=1280&h=720&fit=crop&auto=format&q=80", alt: "Financial charts" },
  { src: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=1280&h=720&fit=crop&auto=format&q=80", alt: "Money" },
  { src: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=800&fit=crop&auto=format&q=80", alt: "Savings" },
  { src: "https://images.unsplash.com/photo-1518186285589-2f7649de83e0?w=1280&h=720&fit=crop&auto=format&q=80", alt: "Finance" },
  { src: "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=800&h=800&fit=crop&auto=format&q=80", alt: "Planning" },
  { src: "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?w=1280&h=720&fit=crop&auto=format&q=80", alt: "Investment" },
  { src: "https://images.unsplash.com/photo-1535320903710-d993d3d77d29?w=1280&h=720&fit=crop&auto=format&q=80", alt: "Family" },
]

const features = [
  { icon: Mic, title: "Voice-First", desc: "No typing. Just speak naturally in Hindi, English, or Hinglish.", color: "from-cyan-500 to-blue-600", glow: "#00d4ff" },
  { icon: Brain, title: "Financial NLP", desc: "Detects EMI, SIP, loans, interest — context-aware, not just keywords.", color: "from-purple-500 to-pink-600", glow: "#a855f7" },
  { icon: TrendingUp, title: "Smart Insights", desc: "Tracks spending patterns, loan trends and EMI commitments over time.", color: "from-emerald-500 to-teal-600", glow: "#10b981" },
  { icon: Lock, title: "Privacy First", desc: "Your financial conversations never leave your device without consent.", color: "from-orange-500 to-red-600", glow: "#f97316" },
  { icon: Globe, title: "Built for India", desc: "Understands Hinglish, regional mix, and Indian financial terms.", color: "from-blue-500 to-indigo-600", glow: "#3b82f6" },
  { icon: BarChart, title: "Decision Memory", desc: "Every discussion is stored, searchable, and revisitable.", color: "from-rose-500 to-orange-600", glow: "#f43f5e" },
]

// Floating geometric shapes that animate in 3D space
function FloatingShapes() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large spinning ring */}
      <div className="absolute top-1/4 right-10 w-40 h-40 opacity-20 animate-spin-slow"
        style={{ border: "1px solid #00d4ff", borderRadius: "50%", boxShadow: "0 0 30px rgba(0,212,255,0.3)" }} />
      {/* Floating cube */}
      <motion.div
        animate={{ y: [-10, 10, -10], rotateY: [0, 180, 360], rotateX: [0, 20, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/3 left-10 w-12 h-12 opacity-30"
        style={{ border: "1px solid #a855f7", transform: "rotate3d(1,1,0,45deg)", boxShadow: "0 0 20px rgba(168,85,247,0.4)" }}
      />
      {/* Floating triangle */}
      <motion.div
        animate={{ y: [0, -15, 0], rotate: [0, 360] }}
        transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-1/3 right-1/4 opacity-20"
        style={{ width: 0, height: 0, borderLeft: "20px solid transparent", borderRight: "20px solid transparent", borderBottom: "35px solid #3b82f6", filter: "drop-shadow(0 0 10px rgba(59,130,246,0.6))" }}
      />
      {/* Small orbs */}
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{
            width: 6 + i * 2,
            height: 6 + i * 2,
            background: ["#00d4ff","#a855f7","#3b82f6","#10b981","#f59e0b","#f43f5e"][i],
            left: `${10 + i * 14}%`,
            top: `${20 + (i % 3) * 25}%`,
            filter: "blur(1px)",
            boxShadow: `0 0 10px ${["#00d4ff","#a855f7","#3b82f6","#10b981","#f59e0b","#f43f5e"][i]}`,
          }}
          animate={{ y: [-8, 8, -8], x: [-4, 4, -4] }}
          transition={{ duration: 4 + i, repeat: Infinity, ease: "easeInOut", delay: i * 0.5 }}
        />
      ))}
    </div>
  )
}

// Scrolling ticker of financial terms
function FinancialTicker() {
  const terms = ["EMI", "SIP", "CAGR", "NIFTY", "FIRE", "ELSS", "NAV", "MF", "PPF", "NPS", "FD", "SENSEX", "GOLD", "BONDS", "EQUITY"]
  return (
    <div className="relative overflow-hidden py-3 border-y border-white/5">
      <div className="flex gap-0 animate-none">
        {[...terms, ...terms].map((t, i) => (
          <span key={i} className="flex items-center gap-6 px-6 text-xs font-mono text-gray-600 whitespace-nowrap">
            <span className="w-1 h-1 rounded-full bg-cyan-500/40 inline-block" />
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  const lenisRef = useRef<InstanceType<typeof Lenis> | null>(null)
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0])
  const heroY = useTransform(scrollY, [0, 400], [0, 80])

  useEffect(() => {
    lenisRef.current = new Lenis({ lerp: 0.1, duration: 1.4 })
    const raf = (time: number) => { lenisRef.current?.raf(time); requestAnimationFrame(raf) }
    requestAnimationFrame(raf)
    return () => { lenisRef.current?.destroy() }
  }, [])

  return (
    <div className="bg-[#020408] text-white overflow-x-hidden grid-bg noise">
      {/* ── HERO ───────────────────────────── */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20">
        {/* Dark radial background */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(0,212,255,0.07),transparent)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_40%_60%_at_80%_50%,rgba(168,85,247,0.06),transparent)]" />

        <FloatingShapes />

        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
          {/* Left: Text */}
          <motion.div style={{ opacity: heroOpacity, y: heroY }}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-cyan-500/20 bg-cyan-500/5 text-cyan-300 text-sm"
            >
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Financial Intelligence Platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="text-5xl md:text-7xl font-black leading-[0.95] tracking-tight mb-6"
            >
              Turn
              <br />
              <span className="gradient-text">Conversations</span>
              <br />
              Into{" "}
              <span className="relative inline-block">
                <span className="gradient-text">Intelligence</span>
                <motion.div
                  className="absolute -bottom-2 left-0 h-[2px] bg-gradient-to-r from-cyan-400 to-blue-500"
                  initial={{ width: 0 }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 0.8, delay: 0.8 }}
                />
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-gray-400 text-lg leading-relaxed mb-8 max-w-lg"
            >
              Every financial discussion you have — EMI, SIP, loans — automatically captured, understood, and turned into actionable insights. In Hindi, English, or Hinglish.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <MagneticButton>
                <Link href="/dashboard" className="gradient-border beam-sweep flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-bold text-white bg-gradient-to-r from-cyan-500 to-blue-600 shadow-[0_0_30px_rgba(0,212,255,0.4)] hover:shadow-[0_0_60px_rgba(0,212,255,0.7)] transition-all duration-300">
                  <Mic className="w-5 h-5" />
                  Start Recording
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </MagneticButton>

              <MagneticButton>
                <Link href="/planner" className="flex items-center justify-center gap-2 px-8 py-4 rounded-full text-base font-semibold text-white glass glow-border-cyan hover:bg-white/5 transition-all duration-300">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Plan My Finances
                </Link>
              </MagneticButton>
            </motion.div>

            {/* Live stats row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="flex gap-8 mt-10 pt-8 border-t border-white/5"
            >
              {[
                { n: 80, suf: "%", label: "Decisions start verbally" },
                { n: 5, suf: " pages", label: "Powered dashboards" },
                { n: 100, suf: "%", label: "Captured automatically" },
              ].map((s, i) => (
                <div key={i}>
                  <div className="text-2xl font-black gradient-text">
                    <AnimatedCounter value={s.n} suffix={s.suf} duration={2} />
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: 3D Globe */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotateY: 20 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="hidden lg:block"
            style={{ perspective: 1000 }}
          >
            <div className="relative w-full aspect-square max-w-[560px] mx-auto">
              {/* Glow rings */}
              <div className="absolute inset-[10%] rounded-full" style={{ background: "radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)" }} />
              <div className="absolute inset-0 animate-spin-slow rounded-full opacity-20"
                style={{ background: "conic-gradient(from 0deg, transparent 0%, transparent 70%, #00d4ff 100%)" }} />

              {/* Globe */}
              <div className="absolute inset-0 animate-float-slow">
                <HeroGlobe />
              </div>

              {/* Floating info cards around the globe */}
              {[
                { label: "EMI Detected", value: "₹35,000", color: "#ef4444", pos: "top-[10%] left-[-10%]" },
                { label: "SIP Running", value: "₹15,000/mo", color: "#10b981", pos: "top-[25%] right-[-12%]" },
                { label: "FIRE Target", value: "₹1.8 Cr", color: "#00d4ff", pos: "bottom-[25%] left-[-15%]" },
                { label: "Risk Score", value: "32/100", color: "#a855f7", pos: "bottom-[10%] right-[-8%]" },
              ].map(({ label, value, color, pos }, i) => (
                <motion.div
                  key={i}
                  className={`absolute ${pos} glass px-3 py-2 rounded-xl text-xs border border-white/10 animate-float`}
                  style={{ animationDelay: `${i * 1.5}s`, boxShadow: `0 0 20px ${color}30` }}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 1 + i * 0.2 }}
                >
                  <div className="text-gray-400 mb-0.5">{label}</div>
                  <div className="font-bold" style={{ color }}>{value}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-gray-600"
        >
          <span className="text-xs uppercase tracking-widest font-mono">Scroll</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
            <ChevronDown className="w-4 h-4" />
          </motion.div>
        </motion.div>
      </section>

      {/* ── TICKER ──────────────────────────── */}
      <FinancialTicker />

      {/* ── FEATURES ────────────────────────── */}
      <section className="py-32 px-6 relative">
        <div className="orb top-0 left-1/4 w-[600px] h-[400px] bg-blue-600/6" />
        <div className="max-w-6xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <p className="text-xs text-cyan-400 font-mono uppercase tracking-widest mb-3">Why Armor</p>
            <h2 className="text-5xl font-black mb-4">
              Built for <span className="gradient-text">Bharat</span>
            </h2>
            <p className="text-gray-500 text-lg max-w-xl mx-auto">
              The only financial intelligence system that speaks your language.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((f, i) => (
              <TiltCard
                key={i}
                className="glass card-3d beam-sweep rounded-2xl p-6"
                glowColor={`${f.glow}20`}
                intensity={12}
              >
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                >
                  <div
                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg`}
                    style={{ boxShadow: `0 0 20px ${f.glow}40` }}
                  >
                    <f.icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              </TiltCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── ZOOM PARALLAX ───────────────────── */}
      <section className="relative">
        <div className="sticky top-0 flex items-center justify-center pointer-events-none h-0 overflow-visible" style={{ zIndex: 10 }}>
          <div className="text-center mt-64">
            <h2 className="text-4xl font-black text-white drop-shadow-2xl">
              Every <span className="gradient-text">Conversation</span>, Every <span className="gradient-text-gold">Insight</span>
            </h2>
          </div>
        </div>
        <ZoomParallax images={parallaxImages} />
      </section>

      {/* ── HOW IT WORKS ────────────────────── */}
      <section className="py-32 px-6 border-t border-white/5 relative">
        <div className="orb bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/6" />
        <div className="max-w-4xl mx-auto relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <p className="text-xs text-purple-400 font-mono uppercase tracking-widest mb-3">Pipeline</p>
            <h2 className="text-5xl font-black">How It <span className="gradient-text">Works</span></h2>
          </motion.div>

          <div className="relative">
            <div className="absolute left-[28px] top-0 bottom-0 w-[1px]" style={{ background: "linear-gradient(to bottom, transparent, #00d4ff60, transparent)" }} />
            {[
              { icon: "🎤", step: "01", title: "Speak Naturally", desc: "Hindi · English · Hinglish — anything works, zero friction." },
              { icon: "🧠", step: "02", title: "AI Understands", desc: "Financial entities extracted: amounts, terms, commitments." },
              { icon: "📊", step: "03", title: "Structured Summary", desc: "Clean, actionable summary generated in seconds." },
              { icon: "🗂️", step: "04", title: "Memory Built", desc: "Every conversation stored, indexed, searchable forever." },
              { icon: "🚀", step: "05", title: "Insights Surface", desc: "Patterns discovered: spending trends, loan load, FIRE progress." },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12 }} className="flex gap-6 mb-8 relative pl-16">
                <div className="absolute left-0 w-14 h-14 rounded-2xl flex flex-col items-center justify-center text-2xl glass border border-white/10" style={{ boxShadow: "0 0 20px rgba(0,212,255,0.1)" }}>
                  {item.icon}
                </div>
                <TiltCard className="glass rounded-2xl p-5 flex-1 border border-white/5" intensity={8}>
                  <div className="text-xs text-cyan-400 font-mono mb-1">STEP {item.step}</div>
                  <h3 className="text-base font-bold text-white mb-1">{item.title}</h3>
                  <p className="text-gray-400 text-sm">{item.desc}</p>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ─────────────────────────────── */}
      <section className="py-32 px-6 text-center relative overflow-hidden border-t border-white/5">
        <div className="orb top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-cyan-500/8" />
        <div className="relative z-10 max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <motion.div
              animate={{ rotateY: [0, 5, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="w-20 h-20 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center"
              style={{ boxShadow: "0 0 60px rgba(0,212,255,0.5)" }}
            >
              <Shield className="w-10 h-10 text-white" />
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
              Your Financial Memory<br />
              <span className="gradient-text">Starts Now</span>
            </h2>
            <p className="text-gray-400 text-lg mb-10 max-w-xl mx-auto">
              We're not building a speech-to-text tool. We're building a system that transforms everyday financial conversations into structured, actionable intelligence.
            </p>
            <MagneticButton className="inline-block">
              <Link href="/dashboard" className="flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full text-lg font-bold text-white" style={{ boxShadow: "0 0 50px rgba(0,212,255,0.5)" }}>
                <Mic className="w-6 h-6" />
                Begin Your First Recording
                <ArrowRight className="w-5 h-5" />
              </Link>
            </MagneticButton>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="w-4 h-4 text-cyan-400" />
          <span className="font-bold text-white">Armor<span className="text-cyan-400">.</span></span>
        </div>
        <p className="text-gray-700 text-xs font-mono">Financial Conversation Intelligence · Built for Bharat</p>
      </footer>
    </div>
  )
}
