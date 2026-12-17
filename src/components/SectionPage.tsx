import { useEffect, useRef } from 'react'
import About from './About'
import Projects from './Projects'
import Experience from './Experience'
import Skills from './Skills'
import Contact from './Contact'
import { SECTIONS, hrefFor, type SectionId } from '../router'
import { ScrollTrigger, getLenis, setupReveals } from '../motion/motion'
import './section-page.css'

const NAMES: Record<SectionId, string> = {
  about: 'About',
  projects: 'Projects',
  experience: 'Experience',
  skills: 'Skills',
  contact: 'Contact',
}

const VIEWS: Record<SectionId, () => JSX.Element> = {
  about: About,
  projects: Projects,
  experience: Experience,
  skills: Skills,
  contact: Contact,
}

/*
  One section on its own page: a way back to the carousel at the top,
  the section itself, and the next section at the bottom. Line reveals
  are set up for whatever this page holds once its fonts are in.
*/
export default function SectionPage({ id }: { id: SectionId }) {
  const root = useRef<HTMLDivElement>(null)
  const View = VIEWS[id]
  const next = SECTIONS[(SECTIONS.indexOf(id) + 1) % SECTIONS.length]

  // Each page opens at its top
  useEffect(() => {
    const lenis = getLenis()
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true })
    else window.scrollTo(0, 0)
  }, [id])

  useEffect(() => {
    const el = root.current
    if (!el) return
    let cancelled = false
    let stop = (): void => undefined
    document.fonts.ready.then(() => {
      if (cancelled) return
      stop = setupReveals(el)
      ScrollTrigger.refresh()
    })
    return () => {
      cancelled = true
      stop()
    }
  }, [id])

  return (
    <div className="section-page" ref={root} key={id}>
      <div className="wrap section-page__top">
        <a className="section-page__back" href={hrefFor('explore')}>
          <span aria-hidden="true">←</span> All sections
        </a>
      </div>

      <View />

      <div className="wrap section-page__next">
        <span className="mono">next</span>
        <a href={hrefFor(next)}>
          {NAMES[next]} <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  )
}
