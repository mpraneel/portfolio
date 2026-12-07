import { useEffect, useState } from 'react'
import { GitHubIcon, LinkedInIcon, ResumeIcon } from './Icons'
import { getLenis, reducedMotion } from '../motion/motion'
import './nav.css'

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Skills', href: '#skills' },
  { label: 'Contact', href: '#contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const [solid, setSolid] = useState(false)

  // Active section and nav fill, from one scroll read per frame
  useEffect(() => {
    let raf = 0
    const ids = LINKS.map((l) => l.href)
    const update = (): void => {
      raf = 0
      const line = window.innerHeight * 0.4
      let current: string | null = null
      for (const id of ids) {
        const el = document.querySelector(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      const doc = document.documentElement
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) current = ids[ids.length - 1]
      setActive(current)

      // Transparent over the hero and its exit; solid once content arrives.
      // Without the exit (reduced motion) the hero copy scrolls under the
      // bar, so it turns solid as soon as the page moves.
      const about = document.querySelector('#about')
      const navH = parseFloat(getComputedStyle(doc).getPropertyValue('--nav-h')) || 56
      const reached = !!about && about.getBoundingClientRect().top <= navH
      setSolid(reached || (reducedMotion() && window.scrollY > 4))
    }
    const onScroll = (): void => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // The open menu holds the page still and closes on escape
  useEffect(() => {
    if (!open) return
    const lenis = getLenis()
    lenis?.stop()
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className={`nav ${solid || open ? 'is-solid' : ''}`}>
      <div className="nav__inner wrap">
        <a className="nav__brand" href="#top" aria-label="Praneel Magapu, back to top">
          pm
        </a>

        <nav id="site-nav" className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Site sections">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="nav__link"
              aria-current={active === l.href ? 'true' : undefined}
              onClick={() => setOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <a
            className="nav__icon"
            href="https://github.com/mpraneel"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            title="GitHub"
          >
            <GitHubIcon size={18} />
          </a>
          <a
            className="nav__icon"
            href="https://linkedin.com/in/praneel-magapu"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
            title="LinkedIn"
          >
            <LinkedInIcon size={18} />
          </a>
          <a
            className="nav__icon"
            href="/Praneel_Magapu_Resume.pdf"
            target="_blank"
            rel="noreferrer"
            aria-label="Resume PDF"
            title="Resume"
          >
            <ResumeIcon size={18} />
          </a>
          <button
            className="nav__burger"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            <span className={`nav__burger-bar ${open ? 'is-x1' : ''}`} />
            <span className={`nav__burger-bar ${open ? 'is-x2' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  )
}
