import FigureCanvas from '../figures/FigureCanvas'
import type { ShapeName } from '../figures/shapes'
import { ArrowIcon } from './Icons'
import './projects.css'

interface RepoLink {
  label: string
  url: string
}

interface Project {
  title: string
  blurb: string
  tech: string[]
  repos?: RepoLink[]
  featured?: boolean
  media: ShapeName
  /* One line in mono under the figure */
  caption: string
  note?: string
}

const PROJECTS: Project[] = [
  {
    title: 'Mesh Alignment Engine',
    blurb:
      'Registers dense 3D surface meshes with ICP built from first principles, estimating each rigid transform from an SVD of the cross-covariance matrix. A coarse-to-fine schedule speeds convergence to sub-millimeter RMSE, and per-point deviation heatmaps show where the alignment holds up instead of trusting a single error number.',
    tech: ['Python', 'Open3D', 'NumPy', 'trimesh'],
    repos: [{ label: 'mesh-alignment-engine', url: 'https://github.com/mpraneel/mesh-alignment-engine' }],
    featured: true,
    media: 'mesh',
    caption: 'surface mesh after registration; gray marks the highest residual',
  },
  {
    title: 'arm-kinematics',
    blurb:
      'A planar robot arm simulator with a runtime safety supervisor between a deliberately faulty controller and the arm. Each command is checked for reachability, joint and velocity limits, singularities, and swept-path collision. Across 2,000 seeded commands, violations drop to zero at a median supervisor latency of 4.6 microseconds.',
    tech: ['C++17', 'Eigen', 'SFML', 'CMake', 'Catch2'],
    repos: [{ label: 'arm-kinematics', url: 'https://github.com/mpraneel/arm-kinematics' }],
    media: 'arm',
    caption: 'three-link arm inside its reach limit, clear of a keep-out box',
  },
  {
    title: 'Robotic Manipulation',
    blurb:
      'Programmed a 5-DOF ROBOTIS OMX-F arm through ros2_control, with containerized ROS 2 nodes driving physical Dynamixel servos. Built Denavit-Hartenberg forward kinematics validated in RViz, Jacobian pseudoinverse IK converging within 1 mm, and cubic joint trajectories checked against a velocity limit before running on hardware.',
    tech: ['Python', 'ROS 2', 'ros2_control', 'Dynamixel', 'RViz'],
    media: 'manipulator',
    caption: '5-dof arm with its cubic joint trajectory and waypoints',
    note: 'CSC 291 course project, Fall 2026',
  },
  {
    title: 'Distributed Job Runner',
    blurb:
      'A C++17 coordinator and worker system that keeps jobs moving when machines fail. Workers hold time-limited task leases renewed by heartbeats over TCP; when a worker goes quiet, its tasks are reassigned, and idempotent retries keep reruns from applying work twice. Coordinator state is persisted so it recovers cleanly after a crash.',
    tech: ['C++17', 'TCP sockets', 'CMake'],
    media: 'network',
    caption: 'coordinator and workers; one has gone quiet and its task moves on',
  },
  {
    title: 'Hiring Agent',
    blurb:
      'Matches resumes to job descriptions by combining keyword scoring, LLM semantic evaluation, and ontology-based skill normalization, with a written rationale for every score. LLM output is enforced through Pydantic schemas, the backend is tested with the LLM unavailable, and GitHub Actions runs tests, deterministic evaluation, and Docker smoke tests.',
    tech: ['Python', 'FastAPI', 'Pydantic', 'React', 'Docker', 'GitHub Actions'],
    repos: [{ label: 'hiring-agent', url: 'https://github.com/mpraneel/hiring-agent' }],
    media: 'pipeline',
    caption: 'resumes in, ranked matches out',
  },
  {
    title: 'Mendacia',
    blurb:
      'A full-stack media forensics platform that turns raw video into a structured report, flagging where LLM-extracted claims contradict what TwelveLabs scene analysis shows on screen. A TypeScript adapter normalizes inconsistent Flask responses, including null fields, mixed confidence scales, and legacy field names, into one stable UI schema.',
    tech: ['Python', 'Flask', 'React', 'TypeScript', 'TwelveLabs'],
    repos: [{ label: 'mendacia', url: 'https://github.com/mpraneel/mendacia' }],
    media: 'forensics',
    caption: 'video frames against extracted claims; the contradiction resolves',
    note: 'HackNCState 2026',
  },
]

export default function Projects() {
  return (
    <section className="section projects" id="projects">
      <div className="wrap">
        <div className="grid">
          <div className="section__head">
            <h2 className="section__title" data-reveal>
              Projects
              <span className="section__title-sub">Selected work</span>
            </h2>
          </div>

          <ol className="projects__list">
            {PROJECTS.map((p, i) => (
              <li key={p.title} className="figure">
                <figure className="figure__media">
                  <FigureCanvas shape={p.media} label={`Figure ${i + 1}: ${p.caption}`} />
                  <figcaption className="figure__caption mono">
                    fig. {i + 1} — {p.caption}
                  </figcaption>
                </figure>

                <div className="figure__text">
                  {(p.featured || p.note) && (
                    <p className="figure__meta mono" data-reveal>
                      {p.featured && 'Featured'}
                      {p.featured && p.note && ' · '}
                      {p.note}
                    </p>
                  )}
                  <h3 className="figure__title" data-reveal>
                    {p.title}
                  </h3>
                  <p className="figure__blurb" data-reveal>
                    {p.blurb}
                  </p>
                  <p className="figure__tech mono" data-reveal>
                    <span className="sr-only">Technologies: </span>
                    {p.tech.join(', ')}
                  </p>
                  {p.repos && p.repos.length > 0 && (
                    <ul className="figure__repos" aria-label="Repositories">
                      {p.repos.map((r) => (
                        <li key={r.url}>
                          <a
                            className="link-arrow"
                            href={r.url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${r.label} on GitHub`}
                          >
                            {r.label}
                            <ArrowIcon size={14} />
                          </a>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
