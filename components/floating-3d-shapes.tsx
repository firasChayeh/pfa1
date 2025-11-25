"use client"

import { useEffect, useRef } from "react"

export function Floating3DShapes() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Shape class for 3D-like floating shapes
    class Shape {
      x: number
      y: number
      size: number
      speedX: number
      speedY: number
      rotation: number
      rotationSpeed: number
      color: string
      type: "circle" | "square" | "triangle"

      constructor() {
        this.x = Math.random() * canvas.width
        this.y = Math.random() * canvas.height
        this.size = Math.random() * 60 + 30
        this.speedX = (Math.random() - 0.5) * 0.5
        this.speedY = (Math.random() - 0.5) * 0.5
        this.rotation = Math.random() * Math.PI * 2
        this.rotationSpeed = (Math.random() - 0.5) * 0.02
        const colors = [
          "rgba(30, 58, 138, 0.1)",
          "rgba(245, 158, 11, 0.1)",
          "rgba(147, 197, 253, 0.15)",
          "rgba(253, 224, 71, 0.1)",
        ]
        this.color = colors[Math.floor(Math.random() * colors.length)]
        const types: ("circle" | "square" | "triangle")[] = ["circle", "square", "triangle"]
        this.type = types[Math.floor(Math.random() * types.length)]
      }

      update() {
        this.x += this.speedX
        this.y += this.speedY
        this.rotation += this.rotationSpeed

        // Wrap around screen
        if (this.x > canvas.width + this.size) this.x = -this.size
        if (this.x < -this.size) this.x = canvas.width + this.size
        if (this.y > canvas.height + this.size) this.y = -this.size
        if (this.y < -this.size) this.y = canvas.height + this.size
      }

      draw() {
        if (!ctx) return

        ctx.save()
        ctx.translate(this.x, this.y)
        ctx.rotate(this.rotation)
        ctx.fillStyle = this.color
        ctx.strokeStyle = this.color.replace("0.1", "0.3")
        ctx.lineWidth = 2

        if (this.type === "circle") {
          ctx.beginPath()
          ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        } else if (this.type === "square") {
          ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size)
          ctx.strokeRect(-this.size / 2, -this.size / 2, this.size, this.size)
        } else if (this.type === "triangle") {
          ctx.beginPath()
          ctx.moveTo(0, -this.size / 2)
          ctx.lineTo(this.size / 2, this.size / 2)
          ctx.lineTo(-this.size / 2, this.size / 2)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
        }

        ctx.restore()
      }
    }

    // Create shapes
    const shapes: Shape[] = []
    for (let i = 0; i < 15; i++) {
      shapes.push(new Shape())
    }

    // Animation loop
    function animate() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      shapes.forEach((shape) => {
        shape.update()
        shape.draw()
      })

      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" />
}
