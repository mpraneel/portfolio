import { useState } from 'react'

// A fixed synthetic surface demonstrates rigid registration, not project results.
const COLUMNS = 19
const ROWS = 13
const vertices = Array.from({ length: COLUMNS * ROWS }, (_, index) => {
  const u = ((index % COLUMNS) / (COLUMNS - 1)) * 2 - 1
  const v = (Math.floor(index / COLUMNS) / (ROWS - 1)) * 2 - 1
  const x = u * 132
  const y = v * (80 - 16 * Math.cos(u * 2))
  const z = 46 * Math.sin(u * 2.4) + 26 * v * v + 24 * u * v
  return { x: x + y * 0.55, y: y * 0.62 - z }
})
const faces = Array.from({ length: (COLUMNS - 1) * (ROWS - 1) }, (_, index) => {
  const a =
    Math.floor(index / (COLUMNS - 1)) * COLUMNS + (index % (COLUMNS - 1))
  return [
    [a, a + 1, a + COLUMNS],
    [a + 1, a + COLUMNS + 1, a + COLUMNS],
  ]
}).flat()
const pairs = [4, 23, 42, 65, 91, 117, 144, 166, 189, 211, 234]

function sourcePoint(point: { x: number; y: number }, aligned: boolean) {
  const angle = aligned ? 0 : -0.28
  return {
    x:
      point.x * Math.cos(angle) -
      point.y * Math.sin(angle) +
      (aligned ? 0 : 30),
    y:
      point.x * Math.sin(angle) +
      point.y * Math.cos(angle) +
      (aligned ? 0 : -30),
  }
}

export default function MeshAlignmentFigure() {
  const [aligned, setAligned] = useState(false)
  const source = vertices.map((point) => sourcePoint(point, aligned))
  return (
    <div className="mesh-study">
      <div
        className="mesh-study__controls"
        role="group"
        aria-label="Compare mesh registration states"
      >
        <button
          type="button"
          aria-pressed={!aligned}
          onClick={() => setAligned(false)}
        >
          01 / Initial pose
        </button>
        <button
          type="button"
          aria-pressed={aligned}
          onClick={() => setAligned(true)}
        >
          02 / Aligned
        </button>
      </div>
      <svg
        viewBox="0 0 480 320"
        role="img"
        aria-label={
          aligned
            ? 'Aligned synthetic surface meshes overlap in a shared coordinate frame'
            : 'Two triangulated copies of a curved surface, offset and rotated, with lines connecting corresponding points'
        }
      >
        <path d="M32 260H448 M48 276V48" className="mesh-study__axes" />
        <g transform="translate(222 182)">
          <g className="mesh-study__target">
            {faces.map((face, i) => (
              <polygon
                key={i}
                points={face
                  .map((index) => `${vertices[index].x},${vertices[index].y}`)
                  .join(' ')}
              />
            ))}
          </g>
          {!aligned && (
            <g className="mesh-study__correspondences">
              {pairs.map((index) => (
                <line
                  key={index}
                  x1={vertices[index].x}
                  y1={vertices[index].y}
                  x2={source[index].x}
                  y2={source[index].y}
                />
              ))}
            </g>
          )}
          <g className="mesh-study__source">
            {faces.map((face, i) => (
              <polygon
                key={i}
                points={face
                  .map((index) => `${source[index].x},${source[index].y}`)
                  .join(' ')}
                fillOpacity={0.045 + (i % 7) * 0.012}
              />
            ))}
            {pairs.map((index) => (
              <circle
                key={index}
                cx={source[index].x}
                cy={source[index].y}
                r="2"
              />
            ))}
          </g>
        </g>
        <text x="48" y="36" className="mesh-study__annotation">
          RIGID SURFACE REGISTRATION
        </text>
        <text x="48" y="298" className="mesh-study__annotation">
          {aligned
            ? 'Shared coordinates · overlapping surfaces'
            : 'Rotation + translation · corresponding points'}
        </text>
        <path d="M420 60v24m-12-12h24" className="mesh-study__axes" />
      </svg>
      <div className="mesh-study__legend">
        <span>
          <i className="mesh-study__key mesh-study__key--target" />
          Reference mesh
        </span>
        <span>
          <i className="mesh-study__key" />
          Source mesh
        </span>
      </div>
    </div>
  )
}
