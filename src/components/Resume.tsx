import { additional, projects, roles } from '../data'

/** A public, text-first print view. The private source CVs are never shipped. */
export default function Resume() {
  return (
    <article className="resume" aria-label="Printable résumé">
      <header>
        <h1>Praneel Magapu</h1>
        <p>Software engineer & researcher · Raleigh, NC · U.S. Citizen</p>
        <p>pmagapu5@gmail.com · praneelmagapu.me · github.com/mpraneel</p>
      </header>
      <section>
        <h2>Education</h2>
        <p>
          <strong>North Carolina State University</strong> · B.S. Computer
          Science · May 2027 (expected)
        </p>
        <p>GPA 3.54 / 4.0 · Robotics Track certificate in progress</p>
      </section>
      <section>
        <h2>Engineering & research experience</h2>
        {roles.map((role) => (
          <div className="resume-entry" key={role.org}>
            <h3>
              {role.org} <span>{role.date}</span>
            </h3>
            <p>
              <strong>{role.role}</strong>
            </p>
            <p>{role.text}</p>
            {role.note && <p>{role.note}</p>}
          </div>
        ))}
      </section>
      <section>
        <h2>Selected projects</h2>
        {projects.map((project) => (
          <div className="resume-entry" key={project.title}>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
            <p className="resume-small">
              {project.stack} · github.com/mpraneel/{project.repo}
            </p>
          </div>
        ))}
      </section>
      <section>
        <h2>Additional research & teaching</h2>
        {additional.map((item) => (
          <div className="resume-entry" key={item.title}>
            <h3>
              {item.title} <span>{item.meta}</span>
            </h3>
            <p>{item.text}</p>
          </div>
        ))}
      </section>
      <section>
        <h2>Technical skills</h2>
        <p>
          C++17, Python, C, Java, TypeScript, SQL · Eigen, Open3D, OpenCV, NumPy
          · PyTorch, TerraTorch, ROS 2 · FastAPI, Flask, React · PostgreSQL,
          MongoDB, Docker, AWS, Slurm, GitHub Actions
        </p>
      </section>
    </article>
  )
}
