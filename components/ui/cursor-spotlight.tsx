"use client"

import { useEffect, useRef } from "react"

export function CursorSpotlight() {
  const spotlightRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = spotlightRef.current
    if (!el) return

    let raf: number
    let tx = -300, ty = -300
    let cx = -300, cy = -300

    const onMove = (e: MouseEvent) => {
      tx = e.clientX
      ty = e.clientY
    }

    const animate = () => {
      cx += (tx - cx) * 0.12
      cy += (ty - cy) * 0.12
      el.style.transform = `translate(${cx - 200}px, ${cy - 200}px)`
      raf = requestAnimationFrame(animate)
    }

    window.addEventListener("mousemove", onMove)
    animate()

    return () => {
      window.removeEventListener("mousemove", onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div
      ref={spotlightRef}
      className="fixed top-0 left-0 w-[400px] h-[400px] pointer-events-none z-0"
      style={{
        background: "radial-gradient(circle, rgba(0,212,255,0.07) 0%, rgba(59,130,246,0.04) 40%, transparent 70%)",
        borderRadius: "50%",
        filter: "blur(40px)",
      }}
    />
  )
}
