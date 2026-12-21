import SectionHeading from './SectionHeading'
import Skills from './Skills'
import './about.css'

export default function About() {
  return (
    <section
      id="about"
      className="about section"
      aria-labelledby="about-title"
    >
      <div className="wrap">
        <div className="about__layout">
          <SectionHeading number="01" label="About" id="about-title">
            About me
          </SectionHeading>
          <div className="about__copy">
            <p>
              I’m Praneel, a computer science senior at North Carolina State
              University. I’m interested in machine learning for perception and
              the systems that make it useful, especially where geometry, data,
              and physical constraints meet.
            </p>
            <p>
              My work has taken me from a production C++ codebase at Align
              Technology to flood-mapping research with Dr. Mirela Tulbure. I’ve
              also helped pilot an AI teaching assistant and mentored first-year
              engineering students through their first research posters.
            </p>
            <p>
              The common thread is learning enough about a domain to question its
              assumptions, then building something that can be tested.
            </p>
            <dl className="about__education">
              <div>
                <dt>Education</dt>
                <dd>
                  B.S. Computer Science · May 2027
                  <br />
                  North Carolina State University
                </dd>
              </div>
              <div>
                <dt>Academic record</dt>
                <dd>
                  3.54 / 4.0 GPA
                  <br />
                  Robotics Track certificate in progress
                </dd>
              </div>
              <div>
                <dt>Recognition</dt>
                <dd>
                  Dean’s List: Fall 2023, Fall 2024, Spring 2026
                  <br />
                  NAE Grand Challenges Scholars Program
                </dd>
              </div>
            </dl>
          </div>
        </div>
        <Skills />
      </div>
    </section>
  )
}
