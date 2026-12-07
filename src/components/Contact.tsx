import { ArrowIcon } from './Icons'
import './contact.css'

export default function Contact() {
  return (
    <footer className="section contact" id="contact">
      <div className="wrap">
        <div className="grid">
          <div className="section__head">
            <h2 className="section__title" data-reveal>
              Get in touch.
            </h2>
          </div>

          <div className="contact__body">
            <p className="contact__sub" data-reveal>
              If you're hiring, or want to talk about anything on this page, email is the fastest way to reach me.
            </p>

            <a className="contact__email" href="mailto:pmagapu5@gmail.com">
              pmagapu5@gmail.com
            </a>

            <ul className="contact__links">
              <li>
                <a
                  className="link-arrow"
                  href="https://github.com/mpraneel"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub profile"
                >
                  GitHub
                  <ArrowIcon size={14} />
                </a>
              </li>
              <li>
                <a
                  className="link-arrow"
                  href="https://linkedin.com/in/praneel-magapu"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn profile"
                >
                  LinkedIn
                  <ArrowIcon size={14} />
                </a>
              </li>
              <li>
                <a
                  className="link-arrow"
                  href="/Praneel_Magapu_Resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Resume PDF"
                >
                  Resume
                  <ArrowIcon size={14} />
                </a>
              </li>
            </ul>
          </div>

          <p className="contact__fine mono">&copy; 2026 Praneel Magapu &middot; praneelmagapu.me</p>
        </div>
      </div>
    </footer>
  )
}
