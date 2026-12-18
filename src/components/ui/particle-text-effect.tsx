"use client"

import { useEffect, useRef } from "react"

interface Vector2D {
    x: number
    y: number
}

class Particle {
    pos: Vector2D = { x: 0, y: 0 }
    vel: Vector2D = { x: 0, y: 0 }
    acc: Vector2D = { x: 0, y: 0 }
    target: Vector2D = { x: 0, y: 0 }

    closeEnoughTarget = 100
    maxSpeed = 1.0
    maxForce = 0.1
    particleSize = 10
    isKilled = false

    startColor = { r: 0, g: 0, b: 0 }
    targetColor = { r: 0, g: 0, b: 0 }
    colorWeight = 0
    colorBlendRate = 0.01

    move() {
        let proximityMult = 1
        const distance = Math.sqrt(Math.pow(this.pos.x - this.target.x, 2) + Math.pow(this.pos.y - this.target.y, 2))

        if (distance < this.closeEnoughTarget) {
            proximityMult = distance / this.closeEnoughTarget
        }

        const towardsTarget = {
            x: this.target.x - this.pos.x,
            y: this.target.y - this.pos.y,
        }

        const magnitude = Math.sqrt(towardsTarget.x * towardsTarget.x + towardsTarget.y * towardsTarget.y)
        if (magnitude > 0) {
            towardsTarget.x = (towardsTarget.x / magnitude) * this.maxSpeed * proximityMult
            towardsTarget.y = (towardsTarget.y / magnitude) * this.maxSpeed * proximityMult
        }

        const steer = {
            x: towardsTarget.x - this.vel.x,
            y: towardsTarget.y - this.vel.y,
        }

        const steerMagnitude = Math.sqrt(steer.x * steer.x + steer.y * steer.y)
        if (steerMagnitude > 0) {
            steer.x = (steer.x / steerMagnitude) * this.maxForce
            steer.y = (steer.y / steerMagnitude) * this.maxForce
        }

        this.acc.x += steer.x
        this.acc.y += steer.y

        this.vel.x += this.acc.x
        this.vel.y += this.acc.y
        this.pos.x += this.vel.x
        this.pos.y += this.vel.y
        this.acc.x = 0
        this.acc.y = 0
    }

    draw(ctx: CanvasRenderingContext2D, drawAsPoints: boolean, dotSize: number) {
        if (this.colorWeight < 1.0) {
            this.colorWeight = Math.min(this.colorWeight + this.colorBlendRate, 1.0)
        }

        const currentColor = {
            r: Math.round(this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight),
            g: Math.round(this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight),
            b: Math.round(this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight),
        }

        if (drawAsPoints) {
            ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`
            ctx.fillRect(this.pos.x, this.pos.y, dotSize, dotSize)
        } else {
            ctx.fillStyle = `rgb(${currentColor.r}, ${currentColor.g}, ${currentColor.b})`
            ctx.beginPath()
            ctx.arc(this.pos.x, this.pos.y, this.particleSize / 2, 0, Math.PI * 2)
            ctx.fill()
        }
    }

    kill(width: number, height: number) {
        if (!this.isKilled) {
            const randomPos = this.generateRandomPos(width / 2, height / 2, (width + height) / 2)
            this.target.x = randomPos.x
            this.target.y = randomPos.y

            this.startColor = {
                r: this.startColor.r + (this.targetColor.r - this.startColor.r) * this.colorWeight,
                g: this.startColor.g + (this.targetColor.g - this.startColor.g) * this.colorWeight,
                b: this.startColor.b + (this.targetColor.b - this.startColor.b) * this.colorWeight,
            }
            this.targetColor = { r: 0, g: 0, b: 0 }
            this.colorWeight = 0

            this.isKilled = true
        }
    }

    private generateRandomPos(x: number, y: number, mag: number): Vector2D {
        const randomX = Math.random() * 1000
        const randomY = Math.random() * 500

        const direction = {
            x: randomX - x,
            y: randomY - y,
        }

        const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
        if (magnitude > 0) {
            direction.x = (direction.x / magnitude) * mag
            direction.y = (direction.y / magnitude) * mag
        }

        return {
            x: x + direction.x,
            y: y + direction.y,
        }
    }
}

interface TextElement {
    text: string
    x: number
    y: number
    fontSize: number
    align?: "left" | "center" | "right"
}

interface ParticleTextEffectProps {
    textElements: TextElement[]
    className?: string
    color?: { r: number; g: number; b: number }
}

export function ParticleTextEffect({
    textElements,
    className = "",
    color = { r: 255, g: 255, b: 255 },
}: ParticleTextEffectProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null)
    const containerRef = useRef<HTMLDivElement>(null)
    const animationRef = useRef<number>()
    const particlesRef = useRef<Particle[]>([])
    const mouseRef = useRef({ x: 0, y: 0, isPressed: false, isRightClick: false })

    useEffect(() => {
        const canvas = canvasRef.current
        const container = containerRef.current
        if (!canvas || !container) return

        const drawAsPoints = true

        const generateRandomPos = (x: number, y: number, mag: number): Vector2D => {
            const randomX = Math.random() * canvas.width
            const randomY = Math.random() * canvas.height

            const direction = {
                x: randomX - x,
                y: randomY - y,
            }

            const magnitude = Math.sqrt(direction.x * direction.x + direction.y * direction.y)
            if (magnitude > 0) {
                direction.x = (direction.x / magnitude) * mag
                direction.y = (direction.y / magnitude) * mag
            }

            return {
                x: x + direction.x,
                y: y + direction.y,
            }
        }

        const renderTexts = (targetCanvas: HTMLCanvasElement, targetColor: { r: number; g: number; b: number }) => {
            if (targetCanvas.width <= 0 || targetCanvas.height <= 0) return

            const pixelSteps = targetCanvas.width < 650 ? 3 : targetCanvas.width < 1100 ? 4 : 6

            const offscreenCanvas = document.createElement("canvas")
            offscreenCanvas.width = targetCanvas.width
            offscreenCanvas.height = targetCanvas.height
            const offscreenCtx = offscreenCanvas.getContext("2d")
            if (!offscreenCtx) return

            textElements.forEach((element) => {
                const x = element.x <= 1 ? element.x * targetCanvas.width : element.x
                const y = element.y <= 1 ? element.y * targetCanvas.height : element.y

                offscreenCtx.fillStyle = "white"
                offscreenCtx.font = `bold ${element.fontSize}px Arial`
                offscreenCtx.textAlign = element.align || "left"
                offscreenCtx.textBaseline = "top"
                offscreenCtx.fillText(element.text, x, y)
            })

            const imageData = offscreenCtx.getImageData(0, 0, targetCanvas.width, targetCanvas.height)
            const pixels = imageData.data

            const particles = particlesRef.current
            let particleIndex = 0

            const coordsIndexes: number[] = []
            for (let i = 0; i < pixels.length; i += pixelSteps * 4) {
                coordsIndexes.push(i)
            }

            for (let i = coordsIndexes.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1))
                ;[coordsIndexes[i], coordsIndexes[j]] = [coordsIndexes[j], coordsIndexes[i]]
            }

            for (const coordIndex of coordsIndexes) {
                const alpha = pixels[coordIndex + 3]

                if (alpha > 0) {
                    const x = (coordIndex / 4) % targetCanvas.width
                    const y = Math.floor(coordIndex / 4 / targetCanvas.width)

                    let particle: Particle

                    if (particleIndex < particles.length) {
                        particle = particles[particleIndex]
                        particle.isKilled = false
                        particleIndex++
                    } else {
                        particle = new Particle()

                        const randomPos = generateRandomPos(
                            targetCanvas.width / 2,
                            targetCanvas.height / 2,
                            (targetCanvas.width + targetCanvas.height) / 2,
                        )
                        particle.pos.x = randomPos.x
                        particle.pos.y = randomPos.y

                        particle.maxSpeed = Math.random() * 6 + 4
                        particle.maxForce = particle.maxSpeed * 0.05
                        particle.particleSize = Math.random() * 6 + 6
                        particle.colorBlendRate = Math.random() * 0.0275 + 0.0025

                        particles.push(particle)
                    }

                    particle.startColor = {
                        r: particle.startColor.r + (particle.targetColor.r - particle.startColor.r) * particle.colorWeight,
                        g: particle.startColor.g + (particle.targetColor.g - particle.startColor.g) * particle.colorWeight,
                        b: particle.startColor.b + (particle.targetColor.b - particle.startColor.b) * particle.colorWeight,
                    }
                    particle.targetColor = targetColor
                    particle.colorWeight = 0

                    particle.target.x = x
                    particle.target.y = y
                }
            }

            for (let i = particleIndex; i < particles.length; i++) {
                particles[i].kill(targetCanvas.width, targetCanvas.height)
            }
        }

        const handleResize = () => {
            canvas.width = container.offsetWidth
            canvas.height = container.offsetHeight
            renderTexts(canvas, color)
        }

        const animate = () => {
            const ctx = canvas.getContext("2d")
            if (!ctx) return

            const particles = particlesRef.current
            const dotSize = canvas.width < 650 ? 1.75 : 2

            ctx.clearRect(0, 0, canvas.width, canvas.height)

            for (let i = particles.length - 1; i >= 0; i--) {
                const particle = particles[i]
                particle.move()
                particle.draw(ctx, drawAsPoints, dotSize)

                if (particle.isKilled) {
                    if (
                        particle.pos.x < 0 ||
                        particle.pos.x > canvas.width ||
                        particle.pos.y < 0 ||
                        particle.pos.y > canvas.height
                    ) {
                        particles.splice(i, 1)
                    }
                }
            }

            if (mouseRef.current.isPressed && mouseRef.current.isRightClick) {
                particles.forEach((particle) => {
                    const distance = Math.sqrt(
                        Math.pow(particle.pos.x - mouseRef.current.x, 2) + Math.pow(particle.pos.y - mouseRef.current.y, 2),
                    )
                    if (distance < 50) {
                        particle.kill(canvas.width, canvas.height)
                    }
                })
            }

            animationRef.current = requestAnimationFrame(animate)
        }

        handleResize()
        const resizeObserver = new ResizeObserver(handleResize)
        resizeObserver.observe(container)
        window.addEventListener("resize", handleResize)

        animate()

        const handleMouseDown = (e: MouseEvent) => {
            mouseRef.current.isPressed = true
            mouseRef.current.isRightClick = e.button === 2
            const rect = canvas.getBoundingClientRect()
            mouseRef.current.x = e.clientX - rect.left
            mouseRef.current.y = e.clientY - rect.top
        }

        const handleMouseUp = () => {
            mouseRef.current.isPressed = false
            mouseRef.current.isRightClick = false
        }

        const handleMouseMove = (e: MouseEvent) => {
            const rect = canvas.getBoundingClientRect()
            mouseRef.current.x = e.clientX - rect.left
            mouseRef.current.y = e.clientY - rect.top
        }

        const handleContextMenu = (e: MouseEvent) => {
            e.preventDefault()
        }

        canvas.addEventListener("mousedown", handleMouseDown)
        canvas.addEventListener("mouseup", handleMouseUp)
        canvas.addEventListener("mousemove", handleMouseMove)
        canvas.addEventListener("contextmenu", handleContextMenu)

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current)
            }
            resizeObserver.disconnect()
            window.removeEventListener("resize", handleResize)
            canvas.removeEventListener("mousedown", handleMouseDown)
            canvas.removeEventListener("mouseup", handleMouseUp)
            canvas.removeEventListener("mousemove", handleMouseMove)
            canvas.removeEventListener("contextmenu", handleContextMenu)
        }
    }, [textElements, color])

    return (
        <div ref={containerRef} className={className}>
            <canvas ref={canvasRef} className="w-full h-full" />
        </div>
    )
}
