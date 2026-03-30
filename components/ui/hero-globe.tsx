"use client"

import { useRef, useEffect } from "react"
import * as THREE from "three"

export function HeroGlobe() {
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const W = mount.clientWidth || 600
    const H = mount.clientHeight || 600

    // Scene
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, W / H, 0.1, 1000)
    camera.position.z = 2.8

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(W, H)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    // Main sphere wireframe
    const sphereGeo = new THREE.IcosahedronGeometry(1, 4)
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x00d4ff,
      wireframe: true,
      transparent: true,
      opacity: 0.15,
    })
    const sphere = new THREE.Mesh(sphereGeo, sphereMat)
    scene.add(sphere)

    // Inner glowing sphere
    const innerGeo = new THREE.SphereGeometry(0.88, 32, 32)
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0x0a1628,
      transparent: true,
      opacity: 0.95,
    })
    const inner = new THREE.Mesh(innerGeo, innerMat)
    scene.add(inner)

    // Floating particles
    const particleCount = 300
    const positions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const r = 1.1 + Math.random() * 0.8
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: 0x00d4ff,
      size: 0.015,
      transparent: true,
      opacity: 0.7,
    })
    const particles = new THREE.Points(particleGeo, particleMat)
    scene.add(particles)

    // Orbiting ring
    const ringGeo = new THREE.TorusGeometry(1.35, 0.008, 8, 80)
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.5 })
    const ring = new THREE.Mesh(ringGeo, ringMat)
    ring.rotation.x = Math.PI / 3
    scene.add(ring)

    const ring2 = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.004, 8, 80),
      new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.3 })
    )
    ring2.rotation.x = Math.PI / 6
    ring2.rotation.y = Math.PI / 4
    scene.add(ring2)

    // Floating dots on surface (financial nodes)
    const nodePositions = [
      [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
      [0.7, 0.7, 0], [-0.7, 0.7, 0], [0.7, -0.7, 0],
      [0, 0.7, 0.7], [0.5, 0.5, 0.7],
    ]
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x00d4ff })
    nodePositions.forEach(([x, y, z]) => {
      const nodeMesh = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), nodeMat)
      nodeMesh.position.set(x as number, y as number, z as number)
      scene.add(nodeMesh)
    })

    // Mouse interaction
    let mouseX = 0, mouseY = 0
    const onMouseMove = (e: MouseEvent) => {
      const rect = mount.getBoundingClientRect()
      mouseX = ((e.clientX - rect.left) / W - 0.5) * 2
      mouseY = -((e.clientY - rect.top) / H - 0.5) * 2
    }
    mount.addEventListener("mousemove", onMouseMove)

    // Animate
    let frame: number
    let t = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      t += 0.005

      sphere.rotation.y += 0.003
      sphere.rotation.x += 0.001
      particles.rotation.y -= 0.001
      ring.rotation.z += 0.004
      ring2.rotation.z -= 0.003

      // Smooth mouse follow
      sphere.rotation.y += (mouseX * 0.5 - sphere.rotation.y) * 0.02
      sphere.rotation.x += (-mouseY * 0.3 - sphere.rotation.x) * 0.02

      // Pulsing opacity
      sphereMat.opacity = 0.12 + Math.sin(t * 2) * 0.05
      particleMat.opacity = 0.5 + Math.sin(t) * 0.2

      renderer.render(scene, camera)
    }
    animate()

    const handleResize = () => {
      const nW = mount.clientWidth
      const nH = mount.clientHeight
      camera.aspect = nW / nH
      camera.updateProjectionMatrix()
      renderer.setSize(nW, nH)
    }
    window.addEventListener("resize", handleResize)

    return () => {
      cancelAnimationFrame(frame)
      mount.removeEventListener("mousemove", onMouseMove)
      window.removeEventListener("resize", handleResize)
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [])

  return <div ref={mountRef} className="w-full h-full" />
}
