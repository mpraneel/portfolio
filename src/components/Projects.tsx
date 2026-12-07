import ProjectCard, { type Project } from './ProjectCard'
import './projects.css'

const PROJECTS: Project[] = [
  {
    title: 'Mesh Alignment Engine',
    blurb:
      'Registers dense 3D surface meshes with ICP built from first principles, estimating each rigid transform from an SVD of the cross-covariance matrix. A coarse-to-fine schedule speeds convergence to sub-millimeter RMSE, and per-point deviation heatmaps show where the alignment holds up instead of trusting a single error number.',
    tech: ['Python', 'Open3D', 'NumPy', 'trimesh'],
    repos: [{ label: 'mesh-alignment-engine', url: 'https://github.com/mpraneel/mesh-alignment-engine' }],
    featured: true,
    media: 'heatmap',
    span: 'wide',
  },
  {
    title: 'arm-kinematics',
    blurb:
      'A planar robot arm simulator with a runtime safety supervisor between a deliberately faulty controller and the arm. Each command is checked for reachability, joint and velocity limits, singularities, and swept-path collision. Across 2,000 seeded commands, violations drop to zero at a median supervisor latency of 4.6 microseconds.',
    tech: ['C++17', 'Eigen', 'SFML', 'CMake', 'Catch2'],
    repos: [{ label: 'arm-kinematics', url: 'https://github.com/mpraneel/arm-kinematics' }],
    media: 'arm',
    span: 'narrow',
  },
  {
    title: 'Robotic Manipulation',
    blurb:
      'Programmed a 5-DOF ROBOTIS OMX-F arm through ros2_control, with containerized ROS 2 nodes driving physical Dynamixel servos. Built Denavit-Hartenberg forward kinematics validated in RViz, Jacobian pseudoinverse IK converging within 1 mm, and cubic joint trajectories checked against a velocity limit before running on hardware.',
    tech: ['Python', 'ROS 2', 'ros2_control', 'Dynamixel', 'RViz'],
    media: 'manipulator',
    note: 'CSC 291 course project, Fall 2026',
    span: 'narrow',
  },
  {
    title: 'Distributed Job Runner',
    blurb:
      'A C++17 coordinator and worker system that keeps jobs moving when machines fail. Workers hold time-limited task leases renewed by heartbeats over TCP; when a worker goes quiet, its tasks are reassigned, and idempotent retries keep reruns from applying work twice. Coordinator state is persisted so it recovers cleanly after a crash.',
    tech: ['C++17', 'TCP sockets', 'CMake'],
    media: 'cluster',
    span: 'wide',
  },
  {
    title: 'Hiring Agent',
    blurb:
      'Matches resumes to job descriptions by combining keyword scoring, LLM semantic evaluation, and ontology-based skill normalization, with a written rationale for every score. LLM output is enforced through Pydantic schemas, the backend is tested with the LLM unavailable, and GitHub Actions runs tests, deterministic evaluation, and Docker smoke tests.',
    tech: ['Python', 'FastAPI', 'Pydantic', 'React', 'Docker', 'GitHub Actions'],
    repos: [{ label: 'hiring-agent', url: 'https://github.com/mpraneel/hiring-agent' }],
    media: 'pipeline',
    span: 'wide',
  },
  {
    title: 'Mendacia',
    blurb:
      'A full-stack media forensics platform that turns raw video into a structured report, flagging where LLM-extracted claims contradict what TwelveLabs scene analysis shows on screen. A TypeScript adapter normalizes inconsistent Flask responses, including null fields, mixed confidence scales, and legacy field names, into one stable UI schema.',
    tech: ['Python', 'Flask', 'React', 'TypeScript', 'TwelveLabs'],
    repos: [{ label: 'mendacia', url: 'https://github.com/mpraneel/mendacia' }],
    media: 'forensics',
    note: 'HackNCState 2026',
    span: 'narrow',
  },
]

export default function Projects() {
  return (
    <section className="projects" id="projects">
      <div className="container">
        <p className="mono-label">02 &middot; Selected work</p>
        <h2 className="projects__heading">Projects</h2>
        <div className="projects__grid">
          {PROJECTS.map((p) => (
            <ProjectCard key={p.title} project={p} />
          ))}
        </div>
      </div>
    </section>
  )
}
