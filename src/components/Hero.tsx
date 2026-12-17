import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import { startHero, type HeroSnapshot, type HeroTap } from '../hero/render'
import './hero.css'

/*
  The landing view. The ICP scene itself lives in src/hero and is
  untouched; this component hosts it, the copy, and the enter button.
  Its parent can read the scene's points (for the hyperspeed exit) and
  pause or resume the loop while the landing is out of view.
*/

export interface HeroHandle {
  snapshot(): HeroSnapshot | null
  pause(): void
  resume(): void
}

interface Props {
  onEnter: () => void
}

const Hero = forwardRef<HeroHandle, Props>(function Hero({ onEnter }, ref) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const tap = useRef<HeroTap>({})
  const loop = useRef<{ pause: () => void; resume: () => void } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let stop: (() => void) | null = startHero(canvas, tap.current)
    loop.current = {
      pause: () => {
        stop?.()
        stop = null
      },
      resume: () => {
        if (!stop) stop = startHero(canvas, tap.current)
      },
    }
    return () => {
      stop?.()
      loop.current = null
    }
  }, [])

  useImperativeHandle(ref, () => ({
    snapshot: () => tap.current.snapshot?.() ?? null,
    pause: () => loop.current?.pause(),
    resume: () => loop.current?.resume(),
  }))

  return (
    <section className="hero" id="top" data-hero-tilt>
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      <div className="hero__inner wrap">
        <div className="hero__copy">
          <p className="mono">Software Engineer</p>
          <h1 className="hero__name">
            Praneel
            <br />
            Magapu
          </h1>
          <p className="hero__tagline">Building software across systems and intelligence.</p>
          <p className="hero__stack mono">C++ / Python / Java / AI &amp; ML</p>
        </div>
      </div>

      <a
        className="hero__enter"
        href="#/explore"
        aria-label="Enter the site"
        onClick={(e) => {
          e.preventDefault()
          onEnter()
        }}
      >
        <span className="hero__enter-label mono">enter</span>
        <span className="hero__enter-button" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14" />
            <path d="m6 13 6 6 6-6" />
          </svg>
        </span>
      </a>
    </section>
  )
})

export default Hero
