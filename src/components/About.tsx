export default function About() {
  return (
    <section
      id="about"
      className="about section wrap"
      aria-labelledby="about-title"
    >
      <p className="eyebrow">03 / A little context</p>
      <div className="about-grid">
        <h2 id="about-title">
          Curiosity, grounded
          <br />
          in <em>engineering.</em>
        </h2>
        <div className="about-copy">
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
          <dl className="education">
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
      <div className="toolkit">
        <h3>Tools, with a purpose.</h3>
        <dl>
          <div>
            <dt>Systems & geometry</dt>
            <dd>C++17, Python, C, Java, Eigen, Open3D, OpenCV, NumPy, CMake</dd>
          </div>
          <div>
            <dt>Perception & research</dt>
            <dd>
              PyTorch, TerraTorch, ROS 2, QGIS, rasterio, Slurm, Sentinel-1 &
              Sentinel-2
            </dd>
          </div>
          <div>
            <dt>Services & delivery</dt>
            <dd>
              TypeScript, React, FastAPI, Flask, PostgreSQL, MongoDB, Docker,
              AWS, GitHub Actions
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
