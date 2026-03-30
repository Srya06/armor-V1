"use client"

import { useEffect, useRef } from "react"

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const dot = dotRef.current
    const ring = ringRef.current
    if (!dot || !ring) return

    let mx = -100, my = -100
    let rx = -100, ry = -100
    let raf: number

    const onMove = (e: MouseEvent) => {
      mx = e.clientX
      my = e.clientY
    }

    const animate = () => {
      dot.style.left = `${mx}px`
      dot.style.top = `${my}px`
      rx += (mx - rx) * 0.15
      ry += (my - ry) * 0.15
      ring.style.left = `${rx}px`
      ring.style.top = `${ry}px`
      raf = requestAnimationFrame(animate)
    }

    document.addEventListener("mousemove", onMove)
    animate()

    // Hover effect on interactive elements
    const onHoverIn = () => {
      if (dot) { dot.style.width = "12px"; dot.style.height = "12px"; dot.style.opacity = "0.7" }
      if (ring) { ring.style.width = "60px"; ring.style.height = "60px"; ring.style.borderColor = "rgba(0,212,255,0.8)" }
    }
    const onHoverOut = () => {
      if (dot) { dot.style.width = "8px"; dot.style.height = "8px"; dot.style.opacity = "1" }
      if (ring) { ring.style.width = "36px"; ring.style.height = "36px"; ring.style.borderColor = "rgba(0,212,255,0.5)" }
    }

    const interactables = document.querySelectorAll("a, button, [role='button'], input, select, textarea")
    interactables.forEach(el => {
      el.addEventListener("mouseenter", onHoverIn)
      el.addEventListener("mouseleave", onHoverOut)
    })

    return () => {
      document.removeEventListener("mousemove", onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <>
      <div ref={dotRef} className="cursor-dot" />
      <div ref={ringRef} className="cursor-ring" />
    </>
  )
}
