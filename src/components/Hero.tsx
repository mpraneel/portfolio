import { Arrow } from './Arrow'

export default function Hero() {
  return (
    <section className="hero wrap" aria-labelledby="intro-title">
      <div className="hero-top mono">
        <span>Praneel Magapu / Raleigh, NC</span>
        <span>NC State · CS ’27</span>
      </div>
      <div className="hero-grid">
        <div className="hero-copy">
          <h1 id="intro-title">
            Software.
            <br />
            With a sense
            <br />
            of the <em>physical.</em>
          </h1>
          <p className="hero-description">
            I build across systems, geometry, and machine learning. From
            3D-printed medical devices to satellite flood maps, I care about
            what happens when software meets the real world.
          </p>
          <div className="hero-actions">
            <a className="button" href="#work">
              Explore my work <span aria-hidden="true">↓</span>
            </a>
            <a
              className="text-link"
              href="https://github.com/mpraneel"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <Arrow />
            </a>
          </div>
        </div>
        <figure className="hero-figure">
          <div className="figure-heading mono">
            <span>01 / Terrain study</span>
            <span>Geometry · Perception</span>
          </div>
          <img
            className="hero-terrain"
            src="/terrain.svg"
            width="440"
            height="320"
            alt="An oblique wireframe landscape with two hills and a river channel, illustrating terrain geometry and perception."
          />
          <figcaption>
            <span className="figure-cross" aria-hidden="true">
              +
            </span>
            <div>
              Reading the shape of the world.
              <br />
              <span className="muted">
                Synthetic terrain and a river channel, not satellite data.
              </span>
            </div>
          </figcaption>
        </figure>
      </div>
      <div className="hero-foot">
        <p>
          Currently researching flood mapping
          <br />
          <strong>GAEC Lab, NC State</strong>
        </p>
        <p>
          Previously building medical-device software
          <br />
          <strong>Align Technology · Product R&D</strong>
        </p>
        <a className="text-link" href="#about">
          B.S. Computer Science
          <br />
          <strong>
            Graduating May 2027 <span aria-hidden="true">↘</span>
          </strong>
        </a>
      </div>
    </section>
  )
}
