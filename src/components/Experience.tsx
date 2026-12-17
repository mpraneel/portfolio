import { additional, roles } from '../data'

export default function Experience() {
  return (
    <section
      id="experience"
      className="experience section"
      aria-labelledby="experience-title"
    >
      <div className="wrap">
        <div className="section-heading">
          <p className="eyebrow">02 / In practice</p>
          <h2 id="experience-title">
            Different domains.
            <br />
            <em>The same rigor.</em>
          </h2>
          <p>
            Production engineering, research, and live test environments. Each
            has taught me a different way software can fail, and how to catch
            it.
          </p>
        </div>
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
