"use client"

import { useRef, useEffect, ReactNode } from "react"

interface TiltCardProps {
  children: ReactNode
  className?: string
  intensity?: number
  glowColor?: string
}

export function TiltCard({ children, className = "", intensity = 15, glowColor = "rgba(0,212,255,0.15)" }: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const card = cardRef.current
    const glow = glowRef.current
    if (!card) return

    const onMove = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect()
      const cx = rect.left + rect.width / 2
      const cy = rect.top + rect.height / 2
      const dx = e.clientX - cx
      const dy = e.clientY - cy
      const rotX = -(dy / (rect.height / 2)) * intensity
      const rotY = (dx / (rect.width / 2)) * intensity

      card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.03, 1.03, 1.03)`
      card.style.transition = "transform 0.1s ease"

      if (glow) {
        const glowX = ((e.clientX - rect.left) / rect.width) * 100
        const glowY = ((e.clientY - rect.top) / rect.height) * 100
        glow.style.background = `radial-gradient(circle at ${glowX}% ${glowY}%, ${glowColor}, transparent 70%)`
        glow.style.opacity = "1"
      }
    }

    const onLeave = () => {
      card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)"
      card.style.transition = "transform 0.5s ease"
      if (glow) glow.style.opacity = "0"
    }

    card.addEventListener("mousemove", onMove)
    card.addEventListener("mouseleave", onLeave)
    return () => {
      card.removeEventListener("mousemove", onMove)
      card.removeEventListener("mouseleave", onLeave)
    }
  }, [intensity, glowColor])

  return (
    <div
      ref={cardRef}
      className={`relative overflow-hidden ${className}`}
      style={{ transformStyle: "preserve-3d", willChange: "transform" }}
    >
      {/* Glow overlay */}
      <div
        ref={glowRef}
        className="absolute inset-0 pointer-events-none z-10 rounded-[inherit] transition-opacity duration-300"
        style={{ opacity: 0 }}
      />
      {/* Shine strip */}
      <div className="absolute inset-0 pointer-events-none z-10 rounded-[inherit] overflow-hidden">
        <div
          className="absolute -inset-1 opacity-0 hover:opacity-100 transition-opacity duration-500"
          style={{
            background: "linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.04) 50%, transparent 60%)",
          }}
        />
      </div>
      <div style={{ transform: "translateZ(20px)" }}>
        {children}
      </div>
    </div>
  )
}
