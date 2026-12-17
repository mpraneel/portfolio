import { GitHubIcon, LinkedInIcon, ResumeIcon } from './Icons'
import './nav.css'

/*
  The top bar: the monogram back to the landing page, and the outside
  links. Sections are reached from the carousel, so they are not listed
  here. Transparent over the home stage, solid over a section page.
*/
export default function Nav({ solid }: { solid: boolean }) {
  return (
    <header className={`nav ${solid ? 'is-solid' : ''}`}>
      <div className="nav__inner wrap">
        <a className="nav__brand" href="#/" aria-label="Praneel Magapu, home">
          pm
        </a>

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
        </div>
      </div>
    </header>
  )
}
