import { useEffect, useState } from 'react'
import Hero from './components/Hero'
import Work from './components/Work'
import Experience from './components/Experience'
import About from './components/About'
import Contact from './components/Contact'
import Resume from './components/Resume'
import { Arrow } from './components/Arrow'

const links = ['Work', 'Experience', 'About', 'Contact']

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.enhanced = 'true'
    // Keep links from the previous hash router useful after the redesign.
    const migrateHash = () => {
      if (window.location.hash.startsWith('#/')) {
        const previous = window.location.hash.slice(2)
        const target =
          previous === 'projects'
            ? 'work'
            : previous === 'skills'
              ? 'about'
              : previous
        if (target) {
          window.history.replaceState(null, '', `#${target}`)
          document.getElementById(target)?.scrollIntoView()
        }
      }
    }
    migrateHash()
    window.addEventListener('hashchange', migrateHash)
    return () => window.removeEventListener('hashchange', migrateHash)
  }, [])
  useEffect(() => {
    if (!menuOpen) return
    const close = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        document.getElementById('menu-toggle')?.focus()
      }
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="header wrap">
        <a href="#" className="wordmark" aria-label="Praneel Magapu, home">
          pm<span className="wordmark-dot">.</span>
        </a>
        <span className="header-note mono">
          Praneel Magapu / Software engineer
        </span>
        <button
          id="menu-toggle"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="navigation"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <nav
          id="navigation"
          aria-label="Main navigation"
          className={menuOpen ? 'navigation is-open' : 'navigation'}
        >
          {links.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              onClick={() => setMenuOpen(false)}
            >
              {link}
            </a>
          ))}
        </nav>
      </header>
      <main id="main">
        <Hero />
        <Work />
        <Experience />
        <About />
        <Contact />
      </main>
      <Resume />
      <footer className="footer wrap">
        <a className="wordmark" href="#" aria-label="Back to top">
          pm<span className="wordmark-dot">.</span>
        </a>
        <p>© {new Date().getFullYear()} Praneel Magapu</p>
        <a
          href="https://github.com/mpraneel/portfolio"
          target="_blank"
          rel="noreferrer"
        >
          View source <Arrow />
        </a>
        <a href="#">Back to top ↑</a>
      </footer>
    </>
  )
}
