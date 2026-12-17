import { useId, useState } from 'react'

// Deterministic illustrative geometry; not a plot of project benchmark data.
export default function TechnicalFigure({
  kind,
  interactive = false,
}: {
  kind: 'arm' | 'pipeline'
  interactive?: boolean
}) {
  const [angle, setAngle] = useState(38)
  const gridId = `grid-${useId().replace(/:/g, '')}`
  const rad = (angle * Math.PI) / 180
  const joint = { x: 190 + 110 * Math.cos(rad), y: 240 - 110 * Math.sin(rad) }
  const end = {
    x: joint.x + 100 * Math.cos(rad + 1.3),
    y: joint.y - 100 * Math.sin(rad + 1.3),
  }
  return (
    <div className={`technical-figure technical-figure--${kind}`}>
      <svg
        viewBox="0 0 440 320"
        role="img"
        aria-label={
          kind === 'arm'
            ? 'Planar robot arm illustrating forward kinematics'
            : 'Diagram showing inputs passing through scoring and validation to a ranked result'
        }
      >
        <defs>
          <pattern
            id={gridId}
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="currentColor"
              strokeWidth=".5"
              opacity=".12"
            />
          </pattern>
        </defs>
        <rect width="440" height="320" fill={`url(#${gridId})`} />
        {kind === 'arm' ? (
          <g>
            <path d="M40 240H400 M190 275V38" className="axis" />
            <path
              d="M50 240A180 180 0 0 1 330 90"
              fill="none"
              stroke="currentColor"
              strokeDasharray="4 6"
              opacity=".3"
            />
            <path
              d={`M190 240L${joint.x} ${joint.y}L${end.x} ${end.y}`}
              stroke="currentColor"
              strokeWidth="8"
              fill="none"
            />
            {[{ x: 190, y: 240 }, joint, end].map((p, i) => (
              <circle
                key={i}
                cx={p.x}
                cy={p.y}
                r={i === 2 ? 5 : 9}
                className="joint"
              />
            ))}
            <path d="M165 256H215L205 240H175Z" fill="currentColor" />
            <text x="32" y="294">
              q₁ = {angle}°
            </text>
            <text x="290" y="294">
              q₂ = 74.5°
            </text>
          </g>
        ) : (
          <g>
            {[56, 136, 216].map((y) => (
              <g key={y}>
                <rect
                  x="32"
                  y={y}
                  width="72"
                  height="40"
                  className="diagram-box"
                />
                <path d={`M104 ${y + 20}H152V156H176`} className="axis" />
              </g>
            ))}
            <rect
              x="176"
              y="112"
              width="100"
              height="88"
              className="diagram-box"
            />
            <text x="190" y="151">
              score +
            </text>
            <text x="190" y="173">
              validate
            </text>
            <path d="M276 156H324" className="axis" />
            <rect
              x="324"
              y="112"
              width="80"
              height="88"
              className="diagram-box"
            />
            <text x="340" y="151">
              ranked
            </text>
            <text x="340" y="173">
              output
            </text>
            <text x="45" y="82">
              skills
            </text>
            <text x="45" y="162">
              text
            </text>
            <text x="45" y="242">
              roles
            </text>
          </g>
        )}
      </svg>
      {interactive && (
        <label className="figure-control">
          <span>
            Explore the joint angle <span className="mono">{angle}°</span>
          </span>
          <input
            type="range"
            min="10"
            max="140"
            value={angle}
            onChange={(e) => setAngle(Number(e.target.value))}
            aria-label="Robot arm first joint angle"
          />
        </label>
      )}
    </div>
  )
}
