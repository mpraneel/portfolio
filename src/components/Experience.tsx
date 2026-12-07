import FigureCanvas from '../figures/FigureCanvas'
import type { ShapeName } from '../figures/shapes'
import './experience.css'

interface Role {
  org: string
  title: string
  dates: string
  points: string[]
  /* Optional small figure under the points, with a mono caption */
  figure?: { shape: ShapeName; caption: string }
}

const ROLES: Role[] = [
  {
    org: 'GAEC Lab, NC State Center for Geospatial Analytics',
    title: 'Undergraduate Research Assistant',
    dates: 'Aug 2026 to May 2027',
    figure: { shape: 'flood', caption: 'sentinel-1 flood extent, points settling into water' },
    points: [
      'Selected for I-GROUP, a competitive, funded, year-long undergraduate research appointment (about 120 applicants), advised by Dr. Mirela Tulbure.',
      "Co-authored a TerraMind flood-mapping paper submitted to a Remote Sensing of Environment special issue, fine-tuning IBM/ESA's 103M-parameter foundation model across radar, optical, and multimodal inputs and evaluating it against U-Net and Otsu baselines on event-disjoint splits rebuilt after finding flood-event leakage in the published Sen1Floods11 splits.",
      "Integrated five published flood benchmarks into the lab's segmentation training pipeline, reconciling projections, resolutions, and sensor modalities across 1,000+ GB of Sentinel-1 SAR and Sentinel-2 imagery processed with Slurm on NC State's HPC cluster.",
    ],
  },
  {
    org: 'Align Technology (Invisalign)',
    title: 'Software Engineering Intern, R&D',
    dates: 'May 2026 to Aug 2026',
    figure: { shape: 'supports', caption: "supports placed from the part's own geometry, holding it to the build plate" },
    points: [
      'Redesigned support-structure generation in a large production C++ pipeline for 3D-printed medical devices, improving surface quality and reducing manual finishing.',
      'Implemented mesh-processing algorithms that derive support placement from part geometry, generalizing across device shapes without per-case tuning.',
      'Applied OpenCV processing to rasterized geometry to tune how supports detach from the finished part.',
    ],
  },
  {
    org: 'Game2Learn Lab, NC State',
    title: 'Research Assistant',
    dates: 'Summer 2024',
    figure: { shape: 'retrieval', caption: 'a question finds its nearest course passages, and the answer is written only from them' },
    points: [
      "Built the retrieval pipeline for MerryQuery, an AI teaching assistant that answers student questions from a course's actual materials rather than a model's general knowledge.",
      'Drove full-stack integration across retrieval, model interface, and student-facing app, taking it from prototype to a live classroom pilot.',
      'Iterated the design against feedback from real students in the pilot. Completed as an independent study under Dr. Tiffany Barnes.',
    ],
  },
  {
    org: 'Crowd Label Quality Control, NC State',
    title: 'Research Assistant',
    dates: 'Fall 2025',
    figure: { shape: 'annotators', caption: 'annotators by tagging speed and agreement; outliers flagged before training' },
    points: [
      'Designed a modular quality-control framework for crowdsourced ML training labels, modeling taggers, prompts, and tag assignments as distinct domain objects.',
      "Implemented reliability metrics including tagging-speed analysis, Krippendorff's alpha for inter-rater agreement, and repeated-pattern detection.",
      'Flagged low-quality annotators from behavioral and agreement signals, filtering unreliable data before it reaches a training set. Advised by Dr. Edward Gehringer.',
    ],
  },
  {
    org: 'DevDynamics.ai',
    title: 'Software Engineering Intern',
    dates: 'May 2025 to Aug 2025',
    figure: { shape: 'triage', caption: 'most mail is labeled on the regex path; uncertain mail escalates to the llm' },
    points: [
      'Built a two-stage email classifier for InboxFlow: regex on the fast path, with only low-confidence messages escalated to a Gemini LLM to hold down cost and latency.',
      'Mapped structured LLM output into the existing label schema, and tracked order, return, and refund state across email threads arriving days apart.',
      'Migrated persistence from memory to Supabase (PostgreSQL) and deployed the Flask service to AWS Elastic Beanstalk as a stable endpoint for a Gmail Add-on.',
    ],
  },
  {
    org: 'Liquid Rocketry Lab, NC State',
    title: 'Data Engineer',
    dates: 'Sep 2024 to May 2025',
    figure: { shape: 'telemetry', caption: 'hot-fire telemetry streams, with an abort threshold catching an event' },
    points: [
      'Built the real-time telemetry pipeline for live rocket engine hot fire tests, using Python for processing and MongoDB for storage across containerized microservices.',
      'Captured abort and breach events at sub-second latency in a safety-critical environment where a missed abort has physical consequences.',
      'Decoupled fault detection from ingestion, so new abort conditions ship by subscribing a detector rather than editing the pipeline.',
    ],
  },
]

export default function Experience() {
  return (
    <section className="section experience" id="experience">
      <div className="wrap">
        <div className="grid">
          <div className="section__head">
            <h2 className="section__title" data-reveal>
              Experience
              <span className="section__title-sub">Where I have worked</span>
            </h2>
          </div>

          <ol className="timeline">
            {ROLES.map((r) => (
              <li key={r.org} className="timeline__item">
                {r.dates && (
                  <p className="timeline__dates mono" data-reveal>
                    {r.dates}
                  </p>
                )}
                <div className="timeline__body">
                  <h3 className="timeline__title" data-reveal>
                    {r.title}
                  </h3>
                  <p className="timeline__org" data-reveal>
                    {r.org}
                  </p>
                  <ul className="timeline__points">
                    {r.points.map((p) => (
                      <li key={p} data-reveal>
                        {p}
                      </li>
                    ))}
                  </ul>
                  {r.figure && (
                    <figure className="timeline__figure">
                      <FigureCanvas
                        shape={r.figure.shape}
                        label={r.figure.caption}
                        className="timeline__canvas"
                      />
                      <figcaption className="timeline__caption mono">{r.figure.caption}</figcaption>
                    </figure>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
