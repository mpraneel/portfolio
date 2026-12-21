import type { ReactNode } from 'react'
import './section-heading.css'

interface Props {
  number: string
  label: string
  id: string
  children: ReactNode
  intro?: string
  className?: string
}

export default function SectionHeading({ number, label, id, children, intro, className = '' }: Props) {
  return (
    <header className={`section-heading ${intro ? 'section-heading--with-intro' : ''} ${className}`}>
      <div>
        <p className="section-heading__label">{number} / {label}</p>
        <h2 className="section-heading__title" id={id}>{children}</h2>
      </div>
      {intro && <p className="section-heading__intro">{intro}</p>}
    </header>
  )
}
