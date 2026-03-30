"use client"

import { useRef, useEffect, ReactNode } from "react"

interface MagneticButtonProps {
  children: ReactNode
  className?: string
  strength?: number
  onClick?: () => void
}

export function MagneticButton({ children, className = "", strength = 0.4, onClick }: MagneticButtonProps) {
  const btnRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = btnRef.current
    if (!el) return

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      el.style.transform = `translate(${x * strength}px, ${y * strength}px) scale(1.05)`
      el.style.transition = "transform 0.15s ease"
    }

    const onLeave = () => {
      el.style.transform = "translate(0,0) scale(1)"
      el.style.transition = "transform 0.5s cubic-bezier(0.23,1,0.32,1)"
    }

    el.addEventListener("mousemove", onMove)
    el.addEventListener("mouseleave", onLeave)
    return () => {
      el.removeEventListener("mousemove", onMove)
      el.removeEventListener("mouseleave", onLeave)
    }
  }, [strength])

  return (
    <div ref={btnRef} className={`cursor-pointer ${className}`} onClick={onClick}>
      {children}
    </div>
  )
}
