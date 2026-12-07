import { useEffect, useRef, useState } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Skills from './components/Skills'
import Contact from './components/Contact'
import { startField, type Field } from './scene/field'
import { ScrollTrigger, reducedMotion, scrollToHash, setupReveals, startSmoothScroll } from './motion/motion'

export default function App() {
  const fieldRef = useRef<HTMLCanvasElement>(null)
  const [field, setField] = useState<Field | null>(null)

  // The page-wide point field behind everything
  useEffect(() => {
    const canvas = fieldRef.current
    if (!canvas) return
    const f = startField(canvas, reducedMotion())
    setField(f)
    return () => {
      f.destroy()
      setField(null)
    }
  }, [])

  // Smooth scroll, in-page links through it, and line reveals once
  // the fonts are in (lines are measured from the real glyphs)
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true })
    const stopScroll = startSmoothScroll()

    const onClick = (e: MouseEvent): void => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]')
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return
      e.preventDefault()
      scrollToHash(a.getAttribute('href')!)
    }
    document.addEventListener('click', onClick)

    let cancelled = false
    let stopReveals = (): void => undefined
    document.fonts.ready.then(() => {
      if (cancelled) return
      stopReveals = setupReveals()
      ScrollTrigger.refresh()
    })

    return () => {
      cancelled = true
      stopReveals()
      document.removeEventListener('click', onClick)
      stopScroll()
    }
  }, [])

  return (
    <>
      <canvas ref={fieldRef} className="field" aria-hidden="true" />
      <Nav />
      <div className="page">
        <main>
          <Hero field={field} />
          <About />
          <Projects />
          <Experience />
          <Skills />
        </main>
        <Contact />
      </div>
    </>
  )
}
