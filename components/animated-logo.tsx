"use client"

import { useEffect, useRef } from "react"
import Image from "next/image"

export function AnimatedLogo({ size = 80 }: { size?: number }) {
  const logoRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const logo = logoRef.current
    if (!logo) return

    let mouseX = 0
    let mouseY = 0
    let logoX = 0
    let logoY = 0

    const handleMouseMove = (e: MouseEvent) => {
      const rect = logo.getBoundingClientRect()
      const centerX = rect.left + rect.width / 2
      const centerY = rect.top + rect.height / 2

      mouseX = (e.clientX - centerX) / 20
      mouseY = (e.clientY - centerY) / 20
    }

    const animate = () => {
      logoX += (mouseX - logoX) * 0.1
      logoY += (mouseY - logoY) * 0.1

      if (logo) {
        logo.style.transform = `perspective(1000px) rotateX(${-logoY}deg) rotateY(${logoX}deg) translateZ(20px)`
      }

      requestAnimationFrame(animate)
    }

    window.addEventListener("mousemove", handleMouseMove)
    animate()

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [])

  return (
    <div className="relative flex items-center justify-center" style={{ perspective: "1000px" }}>
      <div
        ref={logoRef}
        className="relative transition-transform duration-200 ease-out"
        style={{
          transformStyle: "preserve-3d",
          animation: "float 6s ease-in-out infinite, rotate3d 20s linear infinite",
        }}
      >
        <div className="relative" style={{ width: size, height: size }}>
          {/* Glow effect */}
          <div className="absolute inset-0 animate-pulse-glow rounded-full bg-gradient-to-br from-blue-400/40 via-purple-400/40 to-orange-400/40 blur-xl" />

          {/* Logo */}
          <div className="relative z-10">
            <Image
              src="/images/tunisie-telecom-logo.png"
              alt="Tunisie Telecom"
              width={size}
              height={size}
              className="drop-shadow-2xl"
              style={{
                filter: "drop-shadow(0 10px 30px rgba(30, 58, 138, 0.3))",
              }}
            />
          </div>

          {/* Reflection */}
          <div
            className="absolute inset-0 z-0 opacity-20"
            style={{
              transform: "translateZ(-10px) scaleY(-1)",
              filter: "blur(2px)",
            }}
          >
            <Image src="/images/tunisie-telecom-logo.png" alt="" width={size} height={size} className="opacity-30" />
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) translateZ(20px);
          }
          50% {
            transform: translateY(-20px) translateZ(40px);
          }
        }

        @keyframes rotate3d {
          0% {
            transform: rotateZ(0deg);
          }
          100% {
            transform: rotateZ(360deg);
          }
        }
      `}</style>
    </div>
  )
}
