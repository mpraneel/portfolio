import type { SceneName } from '../scene/scenes'
import { hrefFor, type SectionId } from '../router'
import './explore.css'

/*
  The carousel view. The field draws the rotating point-cloud scenes in
  the middle of the screen; this overlay holds the caption for the scene
  on show and five floating blocks around it, one per section.
*/

type Key = 'accent' | 'gray'

/* What each scene is, how to read it, and why it is here */
const CAPTIONS: Record<SceneName, { title: string; legend: [Key, string][]; note: string }> = {
  satellite: {
    title: 'a radar imaging satellite, the kind behind the flood imagery in my research',
    legend: [
      ['accent', 'satellite'],
      ['gray', 'orbit'],
    ],
    note: 'radar sees through clouds, day or night',
  },
  flood: {
    title: "flood mapping from satellite radar, the focus of my research in NC State's GAEC Lab",
    legend: [
      ['accent', 'floodwater'],
      ['gray', 'dry land'],
    ],
    note: 'an illustrative tile drawn as points, one per pixel',
  },
  robot: {
    title: 'a 5-dof robot arm, like the ROS 2 manipulator from my robotics coursework',
    legend: [
      ['accent', 'arm'],
      ['gray', 'reach and planned path'],
    ],
    note: 'forward kinematics, link by link',
  },
  rocket: {
    title: 'a liquid rocket on a hot-fire test stand, like the engine tests I built telemetry for',
    legend: [
      ['accent', 'vehicle'],
      ['gray', 'test stand and exhaust'],
    ],
    note: "NC State's Liquid Rocketry Lab",
  },
  aligner: {
    title: 'a clear aligner, like the 3D-printed devices I built mesh processing for at Align Technology',
    legend: [['accent', 'aligner shell, one pocket per tooth']],
    note: "molded over the teeth, shaped to where they're moving",
  },
}

/* The blocks: where each floats on a wide screen, and a line on what's inside */
const BLOCKS: { id: SectionId; name: string; line: string; x: string; y: string; delay: string }[] = [
  { id: 'about', name: 'About', line: 'who I am and what I work on', x: '15%', y: '32%', delay: '0s' },
  { id: 'projects', name: 'Projects', line: 'six projects, each a figure', x: '85%', y: '30%', delay: '-1.3s' },
  { id: 'experience', name: 'Experience', line: 'six roles, research and industry', x: '12%', y: '64%', delay: '-2.6s' },
  { id: 'skills', name: 'Skills', line: 'languages, systems, geospatial, ml', x: '88%', y: '62%', delay: '-0.7s' },
  { id: 'contact', name: 'Contact', line: 'email, github, linkedin', x: '50%', y: '87%', delay: '-2s' },
]

interface Props {
  scene: SceneName | null
  visible: boolean
}

export default function Explore({ scene, visible }: Props) {
  const caption = scene ? CAPTIONS[scene] : null
  return (
    <section className={`explore ${visible ? 'is-visible' : ''}`} aria-label="Sections" aria-hidden={!visible}>
      <div className="explore__caption" key={scene ?? 'none'}>
        {caption && (
          <>
            <p className="mono">{caption.title}</p>
            <p className="explore__legend mono">
              {caption.legend.map(([key, label]) => (
                <span key={label} className="explore__legend-item">
                  <span className={`explore__key explore__key--${key}`} aria-hidden="true" />
                  {label}
                </span>
              ))}
              <span className="explore__note">· {caption.note}</span>
            </p>
          </>
        )}
      </div>

      <nav className="explore__blocks" aria-label="Site sections">
        {BLOCKS.map((b, i) => (
          <a
            key={b.id}
            href={hrefFor(b.id)}
            className="explore__block"
            tabIndex={visible ? 0 : -1}
            style={
              {
                '--x': b.x,
                '--y': b.y,
                '--bob-delay': b.delay,
                '--enter-delay': `${0.25 + i * 0.08}s`,
              } as React.CSSProperties
            }
          >
            <span className="explore__block-name">{b.name}</span>
            <span className="explore__block-line mono">{b.line}</span>
            <svg className="explore__block-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </a>
        ))}
      </nav>
    </section>
  )
}
