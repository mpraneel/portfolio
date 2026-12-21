import { useEffect } from 'react'
import Nav from './components/Nav'
import Hero from './components/Hero'
import About from './components/About'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Contact from './components/Contact'
import Resume from './components/Resume'
import { scrollToHash } from './motion/motion'

export default function App() {
  useEffect(() => {
    document.documentElement.dataset.enhanced = 'true'
    // Preserve links from both previously deployed versions.
    const migrateHash = () => {
      const old = window.location.hash
      const name = old.replace(/^#\/?/, '')
      const hash = name === 'work' ? '#projects' : name ? `#${name}` : ''
      if (hash && hash !== old) history.replaceState(null, '', hash)
      if (hash) scrollToHash(hash)
    }
    migrateHash()
    window.addEventListener('hashchange', migrateHash)
    return () => window.removeEventListener('hashchange', migrateHash)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <Nav />
      <div className="page">
        <main id="main" tabIndex={-1}>
          <Hero />
          <About />
          <Projects />
          <Experience />
          <Contact />
        </main>
        <footer className="site-footer wrap">
          <p>© {new Date().getFullYear()} Praneel Magapu</p>
          <a href="https://github.com/mpraneel/portfolio" target="_blank" rel="noreferrer">View source ↗</a>
          <a href="#top">Back to top ↑</a>
        </footer>
      </div>
      <Resume />
    </>
  )
}
