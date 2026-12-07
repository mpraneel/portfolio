/*
  A project figure: a small canvas whose points start scattered and
  converge into the figure's shape as it scrolls into view. Progress
  is scrubbed to scroll position. The draw loop runs only while the
  canvas is on screen; with reduced motion it draws the final frame.
*/

import { useEffect, useRef } from 'react'
import { ACCENT, Builder, DIM, SHAPES, type ShapeName } from './shapes'
import { easeOut, gsap, reducedMotion } from '../motion/motion'

const MAX_DPR = 2
const MAX_DELAY = 0.4

function mulberry(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

interface Props {
  shape: ShapeName
  label: string
  className?: string
}

export default function FigureCanvas({ shape, label, className = 'figure__canvas' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const css = getComputedStyle(document.documentElement)
    const accent = css.getPropertyValue('--accent').trim()
    const gray = css.getPropertyValue('--text-2').trim()
    const build = SHAPES[shape]
    const b = new Builder()
    const reduced = reducedMotion()

    let width = 0
    let height = 0
    let dpr = 1
    let progress = reduced ? 1 : 0
    let time = 0
    let last = 0
    let raf = 0
    let running = false
    let visible = false

    // Per-point scatter seeds and delays, sized on first build
    let n = 0
    let sx = new Float32Array(0)
    let sy = new Float32Array(0)
    let delay = new Float32Array(0)

    function seed(count: number): void {
      n = count
      const r = mulberry(shape.length * 977 + count)
      sx = new Float32Array(n)
      sy = new Float32Array(n)
      delay = new Float32Array(n)
      for (let i = 0; i < n; i++) {
        sx[i] = r()
        sy[i] = r()
        delay[i] = r() * MAX_DELAY
      }
    }

    function resize(): void {
      dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      width = canvas!.clientWidth
      height = canvas!.clientHeight
      canvas!.width = Math.round(width * dpr)
      canvas!.height = Math.round(height * dpr)
    }

    function draw(): void {
      b.reset()
      build(b, time, width, height)
      if (b.x.length !== n) seed(b.x.length)

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.clearRect(0, 0, width, height)
      const size = 1.6

      for (let pass = 0; pass < 2; pass++) {
        ctx!.fillStyle = pass === 0 ? gray : accent
        for (let i = 0; i < n; i++) {
          const u = easeOut(Math.min(1, Math.max(0, (progress - delay[i]) / (1 - MAX_DELAY))))
          // Scattered points drift a little, so the noise reads as live
          const nx = sx[i] * width + Math.sin(time * 0.6 + i) * 3
          const ny = sy[i] * height + Math.cos(time * 0.5 + i * 1.3) * 3
          const x = nx + (b.x[i] - nx) * u
          const y = ny + (b.y[i] - ny) * u
          const isAccent = b.kind[i] === ACCENT
          // Accent is earned: points take their color as they arrive
          const share = pass === 0 ? (isAccent ? 1 - u : 1) : isAccent ? u : 0
          const strength = b.kind[i] === DIM ? 0.4 : 1
          const a = share * (0.3 + 0.6 * u) * strength
          if (a < 0.02) continue
          ctx!.globalAlpha = a
          ctx!.fillRect(x - size / 2, y - size / 2, size, size)
        }
      }
      ctx!.globalAlpha = 1
    }

    function frame(now: number): void {
      if (!running) return
      time += Math.min(now - last, 50) / 1000
      last = now
      draw()
      raf = requestAnimationFrame(frame)
    }

    function sync(): void {
      const should = visible && !reduced && !document.hidden
      if (should && !running) {
        running = true
        last = performance.now()
        raf = requestAnimationFrame(frame)
      } else if (!should && running) {
        running = false
        cancelAnimationFrame(raf)
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        sync()
      },
      { rootMargin: '80px 0px' },
    )
    io.observe(canvas)

    const ro = new ResizeObserver(() => {
      resize()
      draw()
    })
    ro.observe(canvas)

    const onVisibility = (): void => sync()
    document.addEventListener('visibilitychange', onVisibility)

    // Convergence scrubbed to scroll: scattered as it enters, resolved
    // by the time it reaches the upper half of the viewport
    const state = { p: 0 }
    const tween = reduced
      ? null
      : gsap.to(state, {
          p: 1,
          ease: 'none',
          scrollTrigger: { trigger: canvas, start: 'top 95%', end: 'top 40%', scrub: 0.6 },
          onUpdate: () => {
            progress = state.p
            if (!running) draw()
          },
        })

    resize()
    draw()

    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      tween?.scrollTrigger?.kill()
      tween?.kill()
    }
  }, [shape])

  return <canvas ref={canvasRef} className={className} role="img" aria-label={label} />
}
