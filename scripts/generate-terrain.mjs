import { writeFile } from 'node:fs/promises'

// A synthetic height field, not satellite observations or a project result.
function river(v) {
  return 0.18 * Math.sin(v * 3.6) - 0.06
}
function project(u, v, water = false) {
  const channel = Math.abs(u - river(v))
  const hills =
    65 * Math.exp(-((u + 0.55) ** 2 * 5 + (v - 0.2) ** 2 * 3)) +
    85 * Math.exp(-((u - 0.55) ** 2 * 7 + (v + 0.35) ** 2 * 4))
  const z = water ? 5 : 5 + hills * (1 - Math.exp(-channel * channel * 65))
  return `${(220 + u * 128 + v * 65).toFixed(2)},${(198 + v * 52 - u * 23 - z).toFixed(2)}`
}
const lines = []
for (let i = 0; i <= 28; i++) {
  const fixed = i / 14 - 1
  for (const axis of [0, 1]) {
    const points = Array.from({ length: 101 }, (_, j) => {
      const variable = j / 50 - 1
      return axis ? project(fixed, variable) : project(variable, fixed)
    }).join(' ')
    lines.push(`<polyline points="${points}"/>`)
  }
}
const water = []
for (let i = 0; i < 64; i++) {
  const a = i / 32 - 1,
    b = (i + 1) / 32 - 1
  water.push(
    `<polygon points="${project(river(a) - 0.055, a, true)} ${project(river(a) + 0.055, a, true)} ${project(river(b) + 0.055, b, true)} ${project(river(b) - 0.055, b, true)}"/>`,
  )
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 320"><title>Synthetic terrain and a river channel in an oblique coordinate frame</title>
<g fill="none" stroke="#65685e" stroke-width=".6" opacity=".28"><path d="M27 263L283 217L413 269 M27 263V233 M413 269V239"/><path d="M27 277L283 231L413 283" stroke-dasharray="2 5"/></g>
<g fill="none" stroke="#65685e" stroke-width=".65" opacity=".52">${lines.join('')}</g>
<g fill="#a34625" fill-opacity=".75" stroke="#a34625" stroke-width=".4">${water.join('')}</g>
<g fill="#65685e" font-family="monospace" font-size="9" letter-spacing=".5"><text x="28" y="36">SURFACE / OBSERVATION / STRUCTURE</text><text x="28" y="306">SYNTHETIC HEIGHT FIELD</text></g>
<path d="M377 48h24m-12-12v24" stroke="#a34625" stroke-width=".8"/><circle cx="389" cy="48" r="2" fill="#a34625"/>
</svg>`
await writeFile('static/terrain.svg', svg)
