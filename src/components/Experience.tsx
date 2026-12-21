import SectionHeading from './SectionHeading'
import './experience.css'
import { additional, roles } from '../data'

export default function Experience() {
  return (
    <section
      id="experience"
      className="experience section"
      aria-labelledby="experience-title"
    >
      <div className="wrap">
        <SectionHeading
          number="03"
          label="Experience"
          id="experience-title"
          intro="Software development at Align Technology and DevDynamics, flood-mapping research at NC State, and telemetry systems for live engine tests."
        >
          Industry &amp; research
        </SectionHeading>
        <div className="roles">
          {roles.map((role) => (
            <article className="role" key={role.org}>
              <div className="role-meta">
                <p className="mono">{role.date}</p>
                <h3>{role.org}</h3>
                <p>{role.role}</p>
              </div>
              <div className="role-body">
                <h4>{role.summary}</h4>
                <p>{role.text}</p>
                <details>
                  <summary>
                    More about the work <span aria-hidden="true">+</span>
                  </summary>
                  <p>{role.details}</p>
                </details>
                {role.note && <p className="manuscript">{role.note}</p>}
              </div>
            </article>
          ))}
        </div>
        <div className="additional">
          {additional.map((item) => (
            <article key={item.title}>
              <p className="eyebrow">{item.meta}</p>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
