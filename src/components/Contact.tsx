import SectionHeading from './SectionHeading'
import { useEffect, useState } from 'react'
import { Arrow } from './Arrow'
import './contact.css'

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
        <SectionHeading number="04" label="Contact" id="contact-title" className="contact-heading">
          Tell me what
          <br />
          your team is <em>building.</em>
        </SectionHeading>
        <div className="contact-body">
          <p>
            If your team works on systems, applied ML, or robotics, I’d like to
            hear what you’re building.
          </p>
          <a className="email" href="mailto:pmagapu5@gmail.com">
            pmagapu5@gmail.com <Arrow />
          </a>
          <div className="contact-actions">
            <button className="text-link js-action" onClick={copyEmail}>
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
            <a className="text-link resume-link" href="/Praneel_Magapu_Resume.pdf" target="_blank" rel="noreferrer">
              Résumé (PDF) <Arrow />
            </a>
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
