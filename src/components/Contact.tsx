import { useEffect, useState } from 'react'
import { Arrow } from './Arrow'

export default function Contact() {
  const [copied, setCopied] = useState('')
  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(''), 4000)
    return () => window.clearTimeout(timer)
  }, [copied])
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText('pmagapu5@gmail.com')
      setCopied('Email copied')
    } catch {
      setCopied('Copy unavailable. Use the email link.')
    }
  }
  return (
    <section
      id="contact"
      className="contact section"
      aria-labelledby="contact-title"
    >
      <div className="wrap">
        <div className="contact-heading">
          <p className="eyebrow">04 / What’s next</p>
          <h2 id="contact-title">
            Tell me what
            <br />
            your team is <em>building.</em>
          </h2>
        </div>
        <div className="contact-body">
          <p>
            If your team works on systems, applied ML, or robotics, I’d like to
            hear what you’re building.
          </p>
          <a className="email" href="mailto:pmagapu5@gmail.com">
            pmagapu5@gmail.com <Arrow />
          </a>
          <div className="contact-actions">
            <button className="text-link" onClick={copyEmail}>
              Copy email <span aria-hidden="true">↗</span>
            </button>
            <a
              className="text-link"
              href="https://linkedin.com/in/praneel-magapu"
              target="_blank"
              rel="noreferrer"
            >
              LinkedIn <Arrow />
            </a>
            <button className="text-link" onClick={() => window.print()}>
              Print résumé <span aria-hidden="true">↗</span>
            </button>
          </div>
          <p className="copy-status" role="status">
            {copied}
          </p>
          <p className="contact-meta mono">
            Raleigh, North Carolina · U.S. Citizen
            <br />
            Expected graduation: May 2027
          </p>
        </div>
      </div>
    </section>
  )
}
