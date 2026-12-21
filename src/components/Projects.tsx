import SectionHeading from './SectionHeading'
import './projects.css'
import TechnicalFigure from './TechnicalFigure'
import MeshAlignmentFigure from './MeshAlignmentFigure'
import { projects } from '../data'
import { Arrow } from './Arrow'

export default function Projects() {
  return (
    <section
      id="projects"
      className="work section wrap"
      aria-labelledby="projects-title"
    >
      <SectionHeading
        number="02"
        label="Projects"
        id="projects-title"
        intro="Selected work in computational geometry, robotics, and applied AI. Each project includes implementation details and a closer look at the engineering."
      >
        Selected projects
      </SectionHeading>
      {projects.map((project) => (
        <article key={project.number} className="project">
          <div className="project-art">
            <div className="figure-heading mono">
              <span>
                Project {project.number} / {project.category}
              </span>
            </div>
            {project.kind === 'mesh' ? (
              <MeshAlignmentFigure />
            ) : (
              <TechnicalFigure
                kind={project.kind}
                interactive={project.kind === 'arm'}
              />
            )}
            <p className="figure-caption mono">
              {project.kind === 'mesh'
                ? 'Illustrated ICP registration · schematic geometry'
                : project.kind === 'arm'
                  ? 'Interactive kinematic illustration · not the project simulator'
                  : 'Schematic illustration · not benchmark data'}
            </p>
          </div>
          <div className="project-copy">
            <p className="eyebrow">{project.category}</p>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className="project-stack mono">{project.stack}</p>
            <details>
              <summary>
                Engineering notes <span aria-hidden="true">+</span>
              </summary>
              <p>{project.detail}</p>
            </details>
            <a
              className="text-link"
              href={`https://github.com/mpraneel/${project.repo}`}
              target="_blank"
              rel="noreferrer"
            >
              Explore repository <Arrow />
            </a>
          </div>
        </article>
      ))}
      <div className="more-work">
        <span className="eyebrow">Also built</span>
        <div>
          <h3>
            <a
              href="https://github.com/mpraneel/mendacia"
              target="_blank"
              rel="noreferrer"
            >
              Mendacia <Arrow />
            </a>
          </h3>
          <p>
            A multimodal media-forensics platform comparing video claims with
            detected scene content. A defensive TypeScript adapter normalizes
            inconsistent model responses before they reach the UI.
          </p>
          <span className="mono">
            HackNCState 2026 / Flask · React · TwelveLabs
          </span>
        </div>
        <div>
          <h3>Robotic Manipulation & Control</h3>
          <p>
            ROS 2 pick-and-place on a physical 5-DOF ROBOTIS arm, using my own
            transform library. Forward and inverse kinematics, validated in
            RViz, with velocity checks before hardware execution.
          </p>
          <span className="mono">CSC 291 / Python · ROS 2 · Dynamixel</span>
        </div>
      </div>
    </section>
  )
}
