import { useEffect, useRef, useState } from 'react'
import Nav from './components/Nav'
import Home from './components/Home'
import SectionPage from './components/SectionPage'
import { startField, type Field } from './scene/field'
import { ScrollTrigger, getLenis, startSmoothScroll } from './motion/motion'
import { useRoute } from './router'

export default function App() {
  const fieldRef = useRef<HTMLCanvasElement>(null)
  const [field, setField] = useState<Field | null>(null)
  const route = useRoute()
  const onHome = route === 'landing' || route === 'explore'

  // The page-wide point field behind everything
  useEffect(() => {
    const canvas = fieldRef.current
    if (!canvas) return
    const f = startField(canvas)
    setField(f)
    return () => {
      f.destroy()
      setField(null)
    }
  }, [])

  // Smooth scrolling for the section pages
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true })
    return startSmoothScroll()
  }, [])

  // The home stage never scrolls; section pages do, over a quiet field
  useEffect(() => {
    document.documentElement.classList.toggle('is-home', onHome)
    const lenis = getLenis()
    if (onHome) lenis?.stop()
    else {
      lenis?.start()
      field?.background()
    }
  }, [onHome, field])

  return (
    <>
      <canvas ref={fieldRef} className="field" aria-hidden="true" />
      <Nav solid={!onHome} />
      {route === 'landing' || route === 'explore' ? (
        <Home field={field} view={route} />
      ) : (
        <SectionPage id={route} />
      )}
    </>
  )
}
