import { useEffect, useRef, useState } from 'react'
import { startHero, type HeroControls } from '../hero/render'
import './hero.css'

export default function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const controls = useRef<HeroControls | null>(null)
  const [paused, setPaused] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(preference.matches)
    update()
    preference.addEventListener('change', update)
    if (canvasRef.current) controls.current = startHero(canvasRef.current)
    return () => {
      controls.current?.destroy()
      controls.current = null
      preference.removeEventListener('change', update)
    }
  }, [])

  return (
    <section className="hero" id="top" aria-labelledby="hero-title" data-hero-tilt>
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />
      <div className="hero__inner wrap">
        <div className="hero__copy">
          <p className="mono">Software Engineer</p>
          <h1 className="hero__name" id="hero-title">Praneel<br />Magapu</h1>
          <p className="hero__tagline">Building software across systems and intelligence.</p>
          <p className="hero__links">
            <a href="#projects">View projects</a>
            <button className="print-action" onClick={() => window.print()}>Résumé</button>
          </p>
          <p className="hero__stack mono">C++ / Python / Java / AI &amp; ML</p>
        </div>
      </div>
      <div className="hero__foot wrap">
        <p className="mono">ICP point cloud registration · schematic</p>
        {!reduced && (
          <button
            className="hero__pause mono"
            onClick={() => {
              const next = !paused
              setPaused(next)
              controls.current?.setPaused(next)
            }}
          >
            {paused ? 'Resume animation' : 'Pause animation'}
          </button>
        )}
      </div>
    </section>
  )
}
