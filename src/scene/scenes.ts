/*
  The scenes the hero cloud can resolve into: a radar satellite, a flood
  map, a robot arm, a rocket, and a clear aligner. One is picked at random each
  time a visitor scrolls out of the hero.

  Every scene lives in a unit square (x right, y down) that the field
  maps onto the screen. Each point has a kind, accent for the structure
  the hero's points settle into and gray for context, and a settle
  order from 0 to 1. Point counts never change, so the field can track
  every point from frame to frame, even in scenes that move.
*/

import { ACCENT, Builder, GRAY } from '../figures/shapes'

export type SceneName = 'satellite' | 'flood' | 'robot' | 'rocket' | 'aligner'
export const SCENE_NAMES: SceneName[] = ['satellite', 'flood', 'robot', 'rocket', 'aligner']

export interface Scene {
  name: SceneName
  /* Moves on its own (spin, sway, flicker), so it needs a draw loop */
  animated: boolean
  /* Drawn inside a hairline square, as an image tile */
  framed: boolean
  /* Strength of gray context points */
  contextAlpha: number
  n: number
  kind: Uint8Array
  order: Float32Array
  /* Unit-square positions and brightness (0 to 1) at time t, in seconds */
  place(t: number, x: Float32Array, y: Float32Array, b: Float32Array): void
}

const TAU = Math.PI * 2
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)

function mulberry(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---- Flood --------------------------------------------------------------

const FLOOD_CELLS = 56

function hash(i: number, j: number, s: number): number {
  let h = (i * 374761393 + j * 668265263 + s * 2147483647) | 0
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function vnoise(x: number, y: number, s: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  let fx = x - xi
  let fy = y - yi
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  const a = hash(xi, yi, s)
  const b = hash(xi + 1, yi, s)
  const c = hash(xi, yi + 1, s)
  const d = hash(xi + 1, yi + 1, s)
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy
}

function fbm(x: number, y: number, s: number): number {
  return 0.55 * vnoise(x * 4, y * 4, s) + 0.3 * vnoise(x * 9, y * 9, s + 1) + 0.15 * vnoise(x * 21, y * 21, s + 2)
}

/* Water at (u, v), and its distance from the channel (0) to the flood's edge (1) */
function water(u: number, v: number): { wet: boolean; depth: number } {
  const center = 0.2 + 0.58 * u + 0.08 * Math.sin(u * TAU * 1.5 + 0.6) + 0.025 * Math.sin(u * TAU * 4.2)
  const d = v - center
  const channel = 0.03
  // The flood spills mostly onto the south bank, widest on the outside of a bend
  const spread = 0.06 + 0.2 * Math.exp(-(((u - 0.6) / 0.18) ** 2)) + 0.1 * Math.exp(-(((u - 0.2) / 0.1) ** 2))
  const extent = spread * (d > 0 ? 1 : 0.5) + (fbm(u, v, 3) - 0.5) * 0.14
  if (Math.abs(d) < channel) return { wet: true, depth: 0 }
  if (Math.abs(d) < extent) return { wet: true, depth: Math.abs(d) / Math.max(extent, 0.01) }
  if (d < 0 && Math.abs(u - (0.74 - 0.1 * v + 0.025 * Math.sin(v * 11))) < 0.011) return { wet: true, depth: 0.15 }
  if (fbm(u, v, 9) > 0.68 && Math.abs(d) < 0.26) return { wet: true, depth: 1 }
  return { wet: false, depth: 1 }
}

function makeFlood(): Scene {
  const xs: number[] = []
  const ys: number[] = []
  const kinds: number[] = []
  const orders: number[] = []
  for (let r = 0; r < FLOOD_CELLS; r++) {
    for (let c = 0; c < FLOOD_CELLS; c++) {
      const u = (c + 0.5) / FLOOD_CELLS
      const v = (r + 0.5) / FLOOD_CELLS
      const w = water(u, v)
      xs.push(u)
      ys.push(v)
      kinds.push(w.wet ? ACCENT : GRAY)
      // Land scans in by row; water settles channel first, flood edge last
      orders.push(w.wet ? w.depth : v)
    }
  }
  const n = xs.length
  return {
    name: 'flood',
    animated: false,
    framed: true,
    contextAlpha: 0.3,
    n,
    kind: Uint8Array.from(kinds),
    order: Float32Array.from(orders),
    place(_t, x, y, b) {
      for (let i = 0; i < n; i++) {
        x[i] = xs[i]
        y[i] = ys[i]
        b[i] = 1
      }
    },
  }
}

// ---- Built scenes: robot and rocket ---------------------------------------

/* Fill a band along a segment: a link drawn as rows of points */
function band(b: Builder, ax: number, ay: number, bx: number, by: number, width: number, step: number, kind: number): void {
  const len = Math.hypot(bx - ax, by - ay)
  const nx = -(by - ay) / len
  const ny = (bx - ax) / len
  const along = Math.max(2, Math.round(len / step))
  for (const o of [-width, 0, width]) {
    b.line(ax + nx * o, ay + ny * o, bx + nx * o, by + ny * o, along, kind)
  }
}

/* A 5-DOF arm in side view, like the ROS 2 manipulator from coursework */
function buildRobot(b: Builder, t: number): void {
  const gy = 0.9
  const step = 0.0095
  b.line(0.04, gy, 0.96, gy, 72, GRAY)

  // Pedestal and column
  b.grid(0.25, 0.81, 0.18, 0.09, 0.014, ACCENT)
  const sx = 0.34
  const sy = 0.58
  band(b, sx, 0.81, sx, sy, 0.018, step, ACCENT)

  // Planned path for the gripper, with waypoints
  const P = [
    [0.86, 0.74],
    [0.9, 0.36],
    [0.7, 0.18],
    [0.52, 0.2],
  ]
  const cubic = (s: number, i: number): number => {
    const k = 1 - s
    return k * k * k * P[0][i] + 3 * k * k * s * P[1][i] + 3 * k * s * s * P[2][i] + s * s * s * P[3][i]
  }
  for (let i = 0; i < 44; i++) b.point(cubic(i / 43, 0), cubic(i / 43, 1), GRAY)
  for (const s of [0, 0.34, 0.67, 1]) b.ring(cubic(s, 0), cubic(s, 1), 0.014, 10, GRAY)

  // Reach envelope around the shoulder
  for (let i = 0; i < 56; i++) {
    const a = -2.2 + (i / 55) * 2.1
    b.point(sx + Math.cos(a) * 0.56, sy + Math.sin(a) * 0.56, GRAY)
  }

  // Links, swaying slowly
  const L = [0.27, 0.23, 0.1]
  const th = [-0.95 + Math.sin(t * 0.5) * 0.12, 0.95 + Math.sin(t * 0.4 + 1) * 0.15, 0.75 + Math.sin(t * 0.6 + 2) * 0.18]
  let x = sx
  let y = sy
  let a = 0
  for (let k = 0; k < 3; k++) {
    a += th[k]
    const nx = x + Math.cos(a) * L[k]
    const ny = y + Math.sin(a) * L[k]
    b.ring(x, y, 0.03 - k * 0.004, 24, ACCENT)
    band(b, x, y, nx, ny, 0.014 - k * 0.003, step, ACCENT)
    x = nx
    y = ny
  }
  // Gripper
  b.ring(x, y, 0.016, 14, ACCENT)
  const ga = a + 0.5
  const gb = a - 0.5
  b.line(x, y, x + Math.cos(ga) * 0.06, y + Math.sin(ga) * 0.06, 9, ACCENT)
  b.line(x, y, x + Math.cos(gb) * 0.06, y + Math.sin(gb) * 0.06, 9, ACCENT)
}

/* A liquid rocket on a test stand, with its exhaust plume */
function buildRocket(b: Builder, t: number): void {
  const cx = 0.42
  const step = 0.0125
  const half = 0.06
  const gy = 0.93

  // Nose cone, body, fins, engine bell: filled lattice
  for (let y = 0.08; y < 0.24; y += step) {
    const hw = half * ((y - 0.08) / 0.16)
    for (let x = cx - hw; x <= cx + hw + 1e-6; x += step) b.point(x, y, ACCENT)
  }
  // The body is a whole number of lattice columns, centered, so the
  // fins can sit flush against its real edges
  const bodyW = Math.floor((half * 2) / step) * step
  const left = cx - bodyW / 2
  const right = cx + bodyW / 2
  b.grid(left, 0.24, bodyW, 0.48, step, ACCENT)
  for (let y = 0.6; y < 0.77; y += step) {
    const reach = 0.085 * ((y - 0.6) / 0.17)
    for (let x = left - step; x >= left - reach - 1e-6; x -= step) b.point(x, y, ACCENT)
    for (let x = right + step; x <= right + reach + 1e-6; x += step) b.point(x, y, ACCENT)
  }
  for (let y = 0.73; y < 0.81; y += step) {
    const hw = 0.025 + 0.03 * ((y - 0.73) / 0.08)
    for (let x = cx - hw; x <= cx + hw + 1e-6; x += step) b.point(x, y, ACCENT)
  }

  // Test stand tower, braces, and arms holding the vehicle
  const t0 = 0.64
  const t1 = 0.72
  b.line(t0, 0.12, t0, gy, 66, GRAY)
  b.line(t1, 0.12, t1, gy, 66, GRAY)
  for (let k = 0; k < 8; k++) {
    const ya = 0.12 + (k * (gy - 0.12)) / 8
    const yb = 0.12 + ((k + 1) * (gy - 0.12)) / 8
    b.line(k % 2 ? t1 : t0, ya, k % 2 ? t0 : t1, yb, 8, GRAY)
  }
  b.line(cx + half + 0.01, 0.32, t0, 0.32, 12, GRAY)
  b.line(cx + half + 0.01, 0.56, t0, 0.56, 12, GRAY)
  b.line(0.05, gy, 0.95, gy, 72, GRAY)

  // Exhaust plume: spreads as it falls, flickers in place
  for (let i = 0; i < 170; i++) {
    const s = b.rand()
    const side = b.rand() - 0.5
    const spread = 0.025 + s * 0.11
    const flick = Math.sin(t * 11 + i * 1.7) * 0.006 * s
    b.point(cx + side * 2 * spread + flick, 0.82 + s * (gy - 0.83), GRAY)
  }
}

function makeBuilt(name: 'robot' | 'rocket', build: (b: Builder, t: number) => void, contextAlpha: number): Scene {
  const b = new Builder()
  build(b, 0)
  const n = b.x.length
  const kind = Uint8Array.from(b.kind)
  // Assembled from the ground up
  const order = Float32Array.from(b.y, (y) => clamp01((0.95 - y) / 0.9))
  return {
    name,
    animated: true,
    framed: false,
    contextAlpha,
    n,
    kind,
    order,
    place(t, x, y, br) {
      b.reset()
      build(b, t)
      for (let i = 0; i < n; i++) {
        x[i] = b.x[i]
        y[i] = b.y[i]
        br[i] = 1
      }
    },
  }
}

// ---- Aligner --------------------------------------------------------------

const ALIGNER_SPIN = 0.28
const ALIGNER_PITCH = -0.95
const ALIGNER_FOCAL = 3.6
const ALIGNER_SCALE = 0.4

/* Upper teeth from the midline back: central and lateral incisor,
   canine, two premolars, two molars. Sizes in mm: mesio-distal width,
   bucco-lingual depth, crown height. */
const TEETH = [
  { width: 8.5, depth: 7, height: 10.5, kind: 'incisor' },
  { width: 6.5, depth: 6, height: 9, kind: 'incisor' },
  { width: 7.5, depth: 8, height: 10, kind: 'canine' },
  { width: 7, depth: 9, height: 8, kind: 'premolar' },
  { width: 6.5, depth: 9, height: 7.5, kind: 'premolar' },
  { width: 10, depth: 11, height: 7, kind: 'molar' },
  { width: 9, depth: 11, height: 6.5, kind: 'molar' },
] as const

/* One side of the arch, midline to the last molar, as a smooth cubic:
   narrow and rounded at the front, flaring toward the molars */
function archSide(t: number, flare: number): [number, number] {
  const P = [
    [0, 0.6],
    [0.34, 0.6],
    [0.58 * flare, 0.22],
    [0.7 * flare, -0.78],
  ]
  const k = 1 - t
  const a = k * k * k
  const b = 3 * k * k * t
  const c = 3 * k * t * t
  const d = t * t * t
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]]
}

/* A clear aligner: one hollow pocket per tooth, molded to its crown
   (flat incisal edges, a pointed canine, cusped premolars and molars),
   with walls running down to a trim line that rises between teeth.
   Teeth sit a little out of line, as real teeth do, and the two sides
   of the arch are not quite mirror images. */
function makeAligner(): Scene {
  const rand = mulberry(29)
  const mx: number[] = []
  const my: number[] = []
  const mz: number[] = []
  const kinds: number[] = []
  const orders: number[] = []
  const push = (x: number, y: number, z: number, kind: number, order: number): void => {
    mx.push(x)
    my.push(y)
    mz.push(z)
    kinds.push(kind)
    orders.push(order)
  }

  for (const sideSign of [-1, 1]) {
    const flare = sideSign < 0 ? 0.97 : 1.02
    // Arc length table for this side
    const N = 400
    const pts: [number, number][] = []
    const cum = [0]
    for (let i = 0; i <= N; i++) {
      const p = archSide(i / N, flare)
      pts.push(p)
      if (i) cum.push(cum[i - 1] + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]))
    }
    const total = cum[N]
    const sumW = TEETH.reduce((acc, q) => acc + q.width, 0)
    // Millimetres to arch units, so neighboring pockets just touch
    const MM = total / sumW
    const at = (len: number): number => {
      let i = 0
      while (i < N - 1 && cum[i + 1] < len) i++
      return i
    }

    let start = 0
    TEETH.forEach((tooth, ti) => {
      const span = (tooth.width / sumW) * total
      const k = at(start + span / 2)
      start += span
      const [cx0, cz0] = pts[k]
      const tx = pts[k + 1][0] - cx0
      const tz = pts[k + 1][1] - cz0
      const tl = Math.hypot(tx, tz) || 1
      // Along the arch, and out toward the cheek. The curve is traced
      // for the right side (front to back); the left side mirrors x.
      let ax = (tx / tl) * sideSign
      let az = tz / tl
      let nx = (-tz / tl) * sideSign
      let nz = tx / tl
      // Each tooth a little out of line: shifted, turned, raised
      const shift = (rand() - 0.5) * 0.03
      const turn = (rand() - 0.5) * 0.22
      const lift = (rand() - 0.5) * 0.02
      const ct = Math.cos(turn)
      const st = Math.sin(turn)
      ;[ax, az] = [ax * ct - az * st, ax * st + az * ct]
      ;[nx, nz] = [nx * ct - nz * st, nx * st + nz * ct]
      const cx = cx0 * (sideSign < 0 ? -1 : 1) + nx * shift
      const cz = cz0 + nz * shift

      const A = (tooth.width / 2) * MM * 1.02
      const C = (tooth.depth / 2) * MM
      const H = tooth.height * MM + lift
      const wallH = H * 0.6
      const order = (sideSign < 0 ? 6 - ti : 7 + ti) / 13
      const place = (a: number, c: number, y: number): void =>
        push(cx + ax * a + nx * c, y, cz + az * a + nz * c, ACCENT, order)

      // Biting surface: a rounded dome over a rounded-box footprint,
      // shaped by tooth type
      const top = (a: number, c: number): number => {
        const ra = Math.abs(a) / A
        const rc = Math.abs(c) / C
        const rho = Math.pow(Math.pow(ra, 3) + Math.pow(rc, 3), 1 / 3)
        const dome = Math.pow(Math.max(0, 1 - rho ** 4), 0.25)
        let feature = 0
        if (tooth.kind === 'canine') feature = 0.18 * (1 - ra) * (1 - rc)
        else if (tooth.kind === 'premolar') feature = 0.09 * Math.cos(rc * Math.PI) * (1 - ra * ra)
        else if (tooth.kind === 'molar') feature = 0.07 * Math.cos(ra * Math.PI * 1.5) * Math.cos(rc * Math.PI * 1.5)
        else feature = -0.06 * rc * rc
        return wallH + (H - wallH) * dome + H * feature * dome
      }
      const steps = tooth.kind === 'molar' ? 9 : 8
      for (let i = 0; i <= steps; i++) {
        for (let j = 0; j <= steps; j++) {
          const a = (-1 + (2 * i) / steps) * A * 0.92
          const c = (-1 + (2 * j) / steps) * C * 0.92
          if (Math.pow(Math.abs(a) / A, 3) + Math.pow(Math.abs(c) / C, 3) > 1) continue
          place(a, c, top(a, c))
        }
      }
      // Cheek and tongue walls, down to a trim line that rises at the
      // contacts between teeth, where the gums peak. Neighboring pockets
      // share no wall, so the shell runs on unbroken; only the back of
      // the last molar is closed off.
      const ring = 34
      const last = ti === TEETH.length - 1
      for (let r = 0; r < ring; r++) {
        const th = (r / ring) * Math.PI * 2
        const ca = Math.cos(th)
        const sa = Math.sin(th)
        if (Math.abs(ca) > 0.8 && !(last && ca > 0)) continue
        const a = A * Math.sign(ca) * Math.pow(Math.abs(ca), 2 / 3)
        const c = C * Math.sign(sa) * Math.pow(Math.abs(sa), 2 / 3)
        const trim = 0.2 * H * Math.pow(Math.abs(ca), 6)
        for (let lv = 0; lv < 3; lv++) place(a, c, trim + ((wallH - trim) * lv) / 2.4)
      }
    })
  }

  const n = mx.length
  const cp = Math.cos(ALIGNER_PITCH)
  const sp = Math.sin(ALIGNER_PITCH)
  // The arch spans about z = +0.66 (front) to -0.82 (back molars)
  const zMid = -0.08
  return {
    name: 'aligner',
    animated: true,
    framed: false,
    contextAlpha: 0.45,
    n,
    kind: Uint8Array.from(kinds),
    order: Float32Array.from(orders),
    place(t, x, y, b) {
      const yaw = 0.5 + t * ALIGNER_SPIN
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      for (let i = 0; i < n; i++) {
        const px0 = mx[i]
        const pz0 = mz[i] - zMid
        const py0 = my[i] - 0.12
        const x1 = px0 * cy + pz0 * sy
        const z1 = -px0 * sy + pz0 * cy
        const y2 = py0 * cp - z1 * sp
        const z2 = py0 * sp + z1 * cp
        const s = ALIGNER_FOCAL / (ALIGNER_FOCAL + z2)
        x[i] = 0.5 + x1 * s * ALIGNER_SCALE
        y[i] = 0.5 - y2 * s * ALIGNER_SCALE
        b[i] = clamp01((1.2 - z2) / 2.4)
      }
    },
  }
}

// ---- Satellite ------------------------------------------------------------

/* Sways around a three-quarter view instead of spinning, so the wings
   never turn edge-on and the silhouette always reads */
const SAT_SWAY = 0.5
const SAT_SWAY_RATE = 0.2
const SAT_PITCH = -0.38
const SAT_ROLL = 0.18
const SAT_FOCAL = 4.5
const SAT_SCALE = 0.3

/* A radar imaging satellite in its classic silhouette: a box bus drawn
   by its edges, two solar wings of three panels each on booms, and a
   radar dish underneath with its feed. A faint gray orbit ring sits
   around it. Sways slowly. Model space: y up. */
function makeSatellite(): Scene {
  const mx: number[] = []
  const my: number[] = []
  const mz: number[] = []
  const kinds: number[] = []
  const orders: number[] = []
  const push = (p: number[], kind: number): void => {
    mx.push(p[0])
    my.push(p[1])
    mz.push(p[2])
    kinds.push(kind)
    // Unfolds from the bus outward: body, then dish, then the wings
    orders.push(clamp01(Math.hypot(p[0], p[1] * 0.8, p[2]) / 1.7))
  }
  const lerp3 = (a: number[], b: number[], f: number): number[] => [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ]
  const edge = (a: number[], b: number[], n: number, kind = ACCENT): void => {
    for (let i = 0; i <= n; i++) push(lerp3(a, b, i / n), kind)
  }

  // Bus: a box, all twelve edges, plus a sparse face grid for body
  const B = [0.24, 0.26, 0.24]
  const c = (sx: number, sy: number, sz: number): number[] => [sx * B[0], sy * B[1], sz * B[2]]
  for (const sy of [-1, 1]) {
    edge(c(-1, sy, -1), c(1, sy, -1), 12)
    edge(c(-1, sy, 1), c(1, sy, 1), 12)
    edge(c(-1, sy, -1), c(-1, sy, 1), 12)
    edge(c(1, sy, -1), c(1, sy, 1), 12)
  }
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ]) {
    edge(c(sx, -1, sz), c(sx, 1, sz), 12)
  }
  for (let i = 1; i < 4; i++) {
    const f = -1 + i * 0.5
    edge(c(-1, f, 1), c(1, f, 1), 10)
    edge(c(-1, f, -1), c(1, f, -1), 10)
  }

  // Solar wings: a boom out each side, then three panels with gaps
  for (const side of [-1, 1]) {
    const x0 = side * B[0]
    edge([x0, 0, 0], [side * 0.42, 0, 0], 8)
    for (let k = 0; k < 3; k++) {
      const a = side * (0.42 + k * 0.4)
      const b = side * (0.42 + k * 0.4 + 0.36)
      const h = 0.2
      // Panel outline
      edge([a, 0, -h], [b, 0, -h], 14)
      edge([a, 0, h], [b, 0, h], 14)
      edge([a, 0, -h], [a, 0, h], 8)
      edge([b, 0, -h], [b, 0, h], 8)
      // Cell lines across the panel
      for (let q = 1; q < 4; q++) edge([a + (b - a) * (q / 4), 0, -h], [a + (b - a) * (q / 4), 0, h], 7)
      edge([a, 0, 0], [b, 0, 0], 12)
    }
  }

  // Dish under the bus: a shallow bowl of rings, and a feed strut
  const dishY = -B[1] - 0.04
  for (let r = 1; r <= 4; r++) {
    const rad = r * 0.105
    const depth = rad * rad * 0.9
    const n = 10 + r * 7
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      push([Math.cos(a) * rad, dishY - 0.24 + depth, Math.sin(a) * rad], ACCENT)
    }
  }
  edge([0, dishY, 0], [0, dishY - 0.24, 0], 6)
  for (const a of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3]) {
    edge([Math.cos(a) * 0.42, dishY - 0.24 + 0.159, Math.sin(a) * 0.42], [0, dishY - 0.08 - 0.24, 0], 9)
  }

  // A faint orbit ring around the whole figure
  for (let i = 0; i < 110; i++) {
    const a = (i / 110) * Math.PI * 2
    push([Math.cos(a) * 1.9, Math.sin(a) * 0.18 - 0.05, Math.sin(a) * 1.2], GRAY)
  }

  const n = mx.length
  const cp = Math.cos(SAT_PITCH)
  const sp = Math.sin(SAT_PITCH)
  const cr = Math.cos(SAT_ROLL)
  const sr = Math.sin(SAT_ROLL)
  return {
    name: 'satellite',
    animated: true,
    framed: false,
    contextAlpha: 0.35,
    n,
    kind: Uint8Array.from(kinds),
    order: Float32Array.from(orders),
    place(t, x, y, b) {
      const yaw = 0.3 + Math.sin(t * SAT_SWAY_RATE) * SAT_SWAY
      const cy = Math.cos(yaw)
      const sy = Math.sin(yaw)
      for (let i = 0; i < n; i++) {
        const px0 = mx[i]
        const py0 = my[i] + 0.08
        const pz0 = mz[i]
        // Turn, bank a little, then tip toward the viewer
        const x1 = px0 * cy + pz0 * sy
        const z1 = -px0 * sy + pz0 * cy
        const x2 = x1 * cr - py0 * sr
        const y1 = x1 * sr + py0 * cr
        const y2 = y1 * cp - z1 * sp
        const z2 = y1 * sp + z1 * cp
        const s = SAT_FOCAL / (SAT_FOCAL + z2)
        x[i] = 0.5 + x2 * s * SAT_SCALE
        y[i] = 0.5 - y2 * s * SAT_SCALE
        b[i] = clamp01((1.8 - z2) / 3.6)
      }
    },
  }
}

const cache = new Map<SceneName, Scene>()

export function getScene(name: SceneName): Scene {
  let s = cache.get(name)
  if (!s) {
    s =
      name === 'satellite'
        ? makeSatellite()
        : name === 'flood'
          ? makeFlood()
          : name === 'robot'
            ? makeBuilt('robot', buildRobot, 0.45)
            : name === 'rocket'
              ? makeBuilt('rocket', buildRocket, 0.45)
              : makeAligner()
    cache.set(name, s)
  }
  return s
}

let last: SceneName | null = null

/* A random scene, never the same one twice in a row */
export function pickScene(): SceneName {
  const options = SCENE_NAMES.filter((s) => s !== last)
  last = options[Math.floor(Math.random() * options.length)]
  return last
}
