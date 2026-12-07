import './skills.css'

const GROUPS = [
  {
    name: 'Languages',
    items: ['C++', 'Python', 'Java', 'C', 'TypeScript', 'JavaScript', 'SQL', 'Bash'],
  },
  {
    name: 'Systems',
    items: [
      'Multithreading and synchronization (pthreads)',
      'Real-time data pipelines',
      'Linux',
      'Make',
      'CMake',
      'gdb',
      'Valgrind',
      'Git',
      'HPC cluster computing',
    ],
  },
  {
    name: 'Geometry and scientific computing',
    items: ['Eigen', 'Open3D', 'OpenCV', 'NumPy', 'trimesh'],
  },
  {
    name: 'Geospatial and remote sensing',
    items: ['rasterio', 'geopandas', 'xarray', 'Google Earth Engine', 'Sentinel-1 SAR', 'Sentinel-2'],
  },
  {
    name: 'AI and ML',
    items: ['RAG systems', 'LLM integration and structured output', 'Pydantic', 'semantic segmentation'],
  },
  {
    name: 'Backend and infrastructure',
    items: [
      'Spring Boot',
      'Flask',
      'FastAPI',
      'React',
      'Docker',
      'AWS',
      'GitHub Actions',
      'PostgreSQL',
      'Supabase',
      'MongoDB',
    ],
  },
  {
    name: 'Testing and process',
    items: ['JUnit', 'pytest', 'Agile team development'],
  },
]

export default function Skills() {
  return (
    <section className="section skills" id="skills">
      <div className="wrap">
        <div className="grid">
          <div className="section__head">
            <h2 className="section__title" data-reveal>
              Skills
              <span className="section__title-sub">What I work with</span>
            </h2>
          </div>

          <dl className="skills__groups">
            {GROUPS.map((g) => (
              <div key={g.name} className="skills__group">
                <dt className="skills__name" data-reveal>
                  {g.name}
                </dt>
                <dd className="skills__items">
                  <ul className="skills__list" data-reveal-block>
                    {g.items.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
