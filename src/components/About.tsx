import './about.css'

const FACTS = [
  { value: 'GAEC Lab', label: 'Undergraduate Research Assistant, NC State, current' },
  { value: 'Align Technology (Invisalign)', label: 'Software Engineering Intern, Product R&D, Summer 2026' },
  { value: 'May 2027', label: 'B.S. Computer Science, NC State' },
]

export default function About() {
  return (
    <section className="about" id="about">
      <div className="container">
        <p className="mono-label">01 &middot; About</p>
        <h2 className="about__heading">
          About me
        </h2>

        <div className="about__grid">
          <div className="about__text">
            <p>
              I'm Praneel, a computer science student at North Carolina State University graduating in May 2027.
              I work mostly in C++, Python, and Java, and I'm drawn to the parts of a problem where
              the math and the systems design actually matter.
            </p>
            <p>
              This past summer I was on the Product R&amp;D team at Align Technology (Invisalign), writing production C++
              for mesh processing in a pipeline for 3D-printed medical devices. Now I'm a research assistant
              in NC State's GAEC Lab, fine-tuning a geospatial foundation model to map floods from satellite
              imagery, while taking robotics courses that put kinematics and control on real hardware.
            </p>
            <p>
              Along the way I've built real-time telemetry pipelines, cloud-deployed backends, and AI systems
              using RAG and LLM classification. What stays constant is how I work: understand the problem
              first, then get the fundamentals right, from the data model to the algorithm to the performance.
            </p>
          </div>

          <ul className="about__facts">
            {FACTS.map((f) => (
              <li key={f.label} className="about__fact">
                <span className="about__fact-value accent-text">{f.value}</span>
                <span className="about__fact-label">{f.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
