import './skills.css'

const GROUPS = [
  { name: 'Systems & geometry', items: ['C++17', 'Python', 'C', 'Java', 'Eigen', 'Open3D', 'OpenCV', 'NumPy', 'CMake'] },
  { name: 'Perception & research', items: ['PyTorch', 'TerraTorch', 'ROS 2', 'QGIS', 'rasterio', 'Slurm', 'Sentinel-1 & Sentinel-2'] },
  { name: 'Services & delivery', items: ['TypeScript', 'React', 'FastAPI', 'Flask', 'PostgreSQL', 'MongoDB', 'Docker', 'AWS', 'GitHub Actions'] },
]

export default function Skills() {
  return (
    <div className="skills" id="skills" aria-labelledby="skills-title">
      <h3 id="skills-title">Skills</h3>
      <dl className="skills__groups">
        {GROUPS.map((g) => (
          <div key={g.name} className="skills__group">
            <dt className="skills__name">{g.name}</dt>
            <dd className="skills__items">
              <ul className="skills__list">
                {g.items.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
