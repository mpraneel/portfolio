import { useEffect, useRef, useState } from 'react'
import { GitHubIcon, LinkedInIcon, ResumeIcon } from './Icons'
import './nav.css'

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'Contact', href: '#contact' },
]

export default function Nav() {
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)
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

      setSolid(window.scrollY > 8)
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

  // On mobile the sheet temporarily owns focus. Restore both focus and
  // page scrolling when it closes, including Escape and desktop resizing.
  useEffect(() => {
    if (!open) return
    const page = document.querySelector<HTMLElement>('.page')
    const previousInert = page?.inert ?? false
    const overflow = document.body.style.overflow
    if (page) page.inert = true
    document.body.style.overflow = 'hidden'
    headerRef.current?.querySelector<HTMLAnchorElement>('.nav__link')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        toggleRef.current?.focus()
      }
      if (event.key === 'Tab') {
        const items = Array.from(headerRef.current?.querySelectorAll<HTMLElement>('a[href], button') ?? [])
          .filter((el) => el.getClientRects().length > 0)
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    const breakpoint = window.matchMedia('(max-width: 760px)')
    const onResize = () => { if (!breakpoint.matches) setOpen(false) }
    window.addEventListener('keydown', onKey)
    breakpoint.addEventListener('change', onResize)
    return () => {
      if (page) page.inert = previousInert
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', onKey)
      breakpoint.removeEventListener('change', onResize)
    }
  }, [open])

  return (
    <header ref={headerRef} className={`nav ${solid || open ? 'is-solid' : ''}`}>
      <div className="nav__inner wrap">
        <a className="nav__brand" href="#top" aria-label="Praneel Magapu, back to top" onClick={() => setOpen(false)}>
          pm
        </a>

        <nav id="site-nav" className={`nav__links ${open ? 'is-open' : ''}`} aria-label="Site sections">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="nav__link"
              aria-current={active === l.href ? 'location' : undefined}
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
            href="/Praneel_Magapu_Resume.pdf" target="_blank" rel="noreferrer"
            onClick={() => setOpen(false)}
            aria-label="Résumé (PDF)"
            title="Résumé"
          >
            <ResumeIcon size={18} />
          </a>
          <button
            ref={toggleRef}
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
