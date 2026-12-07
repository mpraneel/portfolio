import './about.css'

const FACTS = [
  { value: 'GAEC Lab', label: 'Undergraduate Research Assistant, NC State, current' },
  { value: 'Align Technology (Invisalign)', label: 'Software Engineering Intern, Product R&D, Summer 2026' },
  { value: 'May 2027', label: 'B.S. Computer Science, NC State' },
]

export default function About() {
  return (
    <section className="section about" id="about">
      <div className="wrap">
        <div className="grid">
          <div className="section__head">
            <h2 className="section__title" data-reveal>
              About me
            </h2>
          </div>

          <div className="about__text">
            <p data-reveal>
              I'm Praneel, a computer science student at North Carolina State University graduating in May 2027.
              I work mostly in C++, Python, and Java, and I'm drawn to the parts of a problem where
              the math and the systems design actually matter.
            </p>
            <p data-reveal>
              This past summer I was on the Product R&amp;D team at Align Technology (Invisalign), writing production C++
              for mesh processing in a pipeline for 3D-printed medical devices. Now I'm a research assistant
              in NC State's GAEC Lab, fine-tuning a geospatial foundation model to map floods from satellite
              imagery, while taking robotics courses that put kinematics and control on real hardware.
            </p>
            <p data-reveal>
              Along the way I've built real-time telemetry pipelines, cloud-deployed backends, and AI systems
              using RAG and LLM classification. What stays constant is how I work: understand the problem
              first, then get the fundamentals right, from the data model to the algorithm to the performance.
            </p>
          </div>

          <dl className="about__facts">
            {FACTS.map((f) => (
              <div key={f.label} className="about__fact">
                <dt className="about__fact-value" data-reveal-block>
                  {f.value}
                </dt>
                <dd className="about__fact-label" data-reveal-block>
                  {f.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
