export const projects = [
  {
    number: '01',
    title: 'Mesh Alignment Engine',
    category: 'Computational geometry',
    stack: 'Python / Open3D / NumPy / trimesh',
    description:
      'Finding a common frame for two dense 3D surfaces. An ICP registration pipeline with rigid transforms estimated from first principles.',
    detail:
      'Each rigid transform comes from the SVD of the cross-covariance matrix. A coarse-to-fine strategy handles high-density meshes, while per-point deviation heatmaps make local alignment errors visible instead of hiding them behind a single score.',
    repo: 'mesh-alignment-engine',
    kind: 'mesh',
  },
  {
    number: '02',
    title: 'Robot Arm Supervisor',
    category: 'Robotics & runtime safety',
    stack: 'C++17 / Eigen / SFML / Catch2',
    description:
      'A safety boundary between a faulty controller and a planar robot arm. Commands are checked before they reach the simulator.',
    detail:
      'Analytic and damped least-squares inverse kinematics adapt near singularities. Across 2,000 faulty commands, the supervisor reduced joint-limit, velocity, and collision violations from 176, 423, and 418 respectively to zero, with a median check of 4.6 microseconds. Built with AI-assisted development and Catch2 tests; these are simulator benchmark results, not hardware safety certification.',
    repo: 'arm-kinematics',
    kind: 'arm',
  },
  {
    number: '03',
    title: 'Hiring Agent',
    category: 'Applied AI & backend engineering',
    stack: 'Python / FastAPI / React / Pydantic / Docker',
    description:
      'Resume matching with a reason behind every score. Keyword matching, semantic evaluation, and skill normalization share one validated pipeline.',
    detail:
      'Ontology-based normalization resolves equivalent skills to a shared representation. Pydantic validates model output at the API boundary. Docker and GitHub Actions provide repeatable builds and CI smoke tests.',
    repo: 'hiring-agent',
    kind: 'pipeline',
  },
] as const

export const roles = [
  {
    org: 'GAEC Lab, NC State',
    role: 'Undergraduate Research Assistant',
    date: 'Aug 2026 — Present',
    summary: 'Evaluating what flood-mapping models actually learn.',
    text: 'Fine-tuned TerraMind, a 103M-parameter multimodal foundation model, on radar and optical satellite imagery. Identified flood-event leakage in published example splits and rebuilt event-disjoint partitions across 26 flood events.',
    details:
      'Prepared a roughly 37,000-tile training corpus. Staging 100+ GB locally reduced GPU epochs from about six hours to minutes. Processing spans 1,000+ GB on the Hazel HPC cluster, with pipeline stages visually validated in QGIS. Selected for the funded I-GROUP appointment from roughly 120 applicants.',
    note: 'Co-author · manuscript submitted to Remote Sensing of Environment, December 2026. Not yet published.',
  },
  {
    org: 'Align Technology (Invisalign)',
    role: 'Software Engineering Intern · Product R&D',
    date: 'May — Aug 2026',
    summary: 'Geometry that makes it into a physical medical device.',
    text: 'Redesigned support generation in a production C++ pipeline for directly 3D-printed medical devices. Derived valid placement regions from part geometry to improve surface quality and reduce finishing and material use.',
    details:
      'Used Eigen and Open3D for mesh processing and OpenCV for contact footprints in rasterized geometry. Validated changes with GoogleTest, regression comparisons, and QA review under a regulated medical-device development process.',
  },
  {
    org: 'DevDynamics.ai',
    role: 'Software Engineering Intern',
    date: 'May — Aug 2025',
    summary: 'Deterministic first. Model inference when it helps.',
    text: 'Built InboxFlow’s Flask backend with a two-stage email classifier: regex matching on the fast path and a Gemini fallback, both normalized into one label schema.',
    details:
      'Tracked order, return, and refund state across email threads. Migrated persistence to Supabase PostgreSQL and deployed to AWS Elastic Beanstalk as a stable endpoint for a Gmail Add-on.',
  },
  {
    org: 'Liquid Rocketry Lab',
    role: 'Data Engineer · NC State student propulsion lab',
    date: 'Sep 2024 — May 2025',
    summary: 'Telemetry for the seconds that matter.',
    text: 'Built Python and MongoDB telemetry microservices for live rocket engine hot-fire tests, capturing abort and breach events at sub-second latency.',
    details:
      'Separated threshold checks from ingestion using an Observer-based fault-detection mechanism. New detectors subscribe without modifying the data pipeline; containerized services make test-campaign setup reproducible.',
  },
]

export const additional = [
  {
    title: 'Crowd Label Quality Control',
    meta: 'Research · Fall 2025',
    text: 'A tested Python library and CLI that combines agreement metrics, tagging-speed analysis, and pattern detection into annotation reliability reports. Advised by Dr. Edward Gehringer.',
  },
  {
    title: 'MerryQuery, Game2Learn Lab',
    meta: 'Research · Summer 2024',
    text: 'Built retrieval and integration for a team-developed course assistant using MongoDB Atlas Vector Search and OpenAI embeddings. Piloted by the team in a live classroom. Advised by Dr. Tiffany Barnes.',
  },
  {
    title: 'Engineering in the 21st Century',
    meta: 'Teaching assistant · Aug — Dec 2026',
    text: 'Mentored first-year engineers through research-poster capstones on the NAE Grand Challenges, alongside grading, office hours, and section operations.',
  },
]
