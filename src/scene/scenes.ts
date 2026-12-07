/*
  The scenes the hero cloud can resolve into. One is picked at random
  each time a visitor scrolls out of the hero.

  Every scene lives in a unit square (x right, y down) that the field
  maps onto the screen. Each point has a kind, accent for the structure
  the hero's points settle into and gray for context, and a settle
  order from 0 to 1. Point counts never change, so the field can track
  every point from frame to frame, even in scenes that move.
*/

import { ACCENT, Builder, GRAY } from '../figures/shapes'
import { LAND_B64, LAND_H, LAND_W } from './landmask'

export type SceneName = 'earth' | 'flood' | 'robot' | 'rocket'
export const SCENE_NAMES: SceneName[] = ['earth', 'flood', 'robot', 'rocket']

export interface Ring {
  u: number
  v: number
  alpha: number
}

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
  /* An optional marker ring, such as a city on the globe */
  ring?(t: number): Ring | null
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

// ---- Earth --------------------------------------------------------------

const SPHERE_SAMPLES = 7200
const OCEAN_KEEP = 1 / 7
const EARTH_TILT = 0.38
const EARTH_SPIN = 0.045
const EARTH_LON0 = (-78.68 * Math.PI) / 180 + 0.5
const RALEIGH = { lat: (35.78 * Math.PI) / 180, lon: (-78.68 * Math.PI) / 180 }
const EARTH_R = 0.48

function makeEarth(): Scene {
  const bin = atob(LAND_B64)
  const mask = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) mask[i] = bin.charCodeAt(i)
  const isLand = (lat: number, lon: number): boolean => {
    const r = Math.min(LAND_H - 1, Math.max(0, Math.floor(90 - lat)))
    const c = Math.min(LAND_W - 1, Math.max(0, Math.floor(lon + 180)))
    const i = r * LAND_W + c
    return (mask[i >> 3] & (1 << (i & 7))) !== 0
  }

  const rand = mulberry(7)
  const lats: number[] = []
  const lons: number[] = []
  const kinds: number[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < SPHERE_SAMPLES; i++) {
    const y = 1 - ((i + 0.5) / SPHERE_SAMPLES) * 2
    const lat = (Math.asin(y) * 180) / Math.PI
    let lon = ((i * golden * 180) / Math.PI) % 360
    lon = lon > 180 ? lon - 360 : lon
    const land = isLand(lat, lon)
    if (!land && rand() > OCEAN_KEEP) continue
    lats.push((lat * Math.PI) / 180)
    lons.push((lon * Math.PI) / 180)
    kinds.push(land ? ACCENT : GRAY)
  }
  const n = lats.length
  const cosLat = Float32Array.from(lats, Math.cos)
  const sinLat = Float32Array.from(lats, Math.sin)
  // Equator first, poles last: the globe fills in as bands
  const order = Float32Array.from(lats, (l) => Math.abs(l) / (Math.PI / 2))
  const ct = Math.cos(EARTH_TILT)
  const st = Math.sin(EARTH_TILT)

  const project = (cl: number, sl: number, lon: number, t: number): [number, number, number] => {
    const dl = lon - (EARTH_LON0 + t * EARTH_SPIN)
    const x = cl * Math.sin(dl)
    const z = cl * Math.cos(dl)
    const y2 = sl * ct - z * st
    const z2 = sl * st + z * ct
    return [0.5 + x * EARTH_R, 0.5 - y2 * EARTH_R, z2]
  }

  return {
    name: 'earth',
    animated: true,
    framed: false,
    contextAlpha: 0.5,
    n,
    kind: Uint8Array.from(kinds),
    order,
    place(t, x, y, b) {
      for (let i = 0; i < n; i++) {
        const [u, v, z] = project(cosLat[i], sinLat[i], lons[i], t)
        x[i] = u
        y[i] = v
        // The far side reads dimmer, as in the hero
        b[i] = (z + 1) / 2
      }
    },
    ring(t) {
      const [u, v, z] = project(Math.cos(RALEIGH.lat), Math.sin(RALEIGH.lat), RALEIGH.lon, t)
      return z > 0.05 ? { u, v, alpha: Math.min(1, z * 3) } : null
    },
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

const cache = new Map<SceneName, Scene>()

export function getScene(name: SceneName): Scene {
  let s = cache.get(name)
  if (!s) {
    s =
      name === 'earth'
        ? makeEarth()
        : name === 'flood'
          ? makeFlood()
          : name === 'robot'
            ? makeBuilt('robot', buildRobot, 0.45)
            : makeBuilt('rocket', buildRocket, 0.45)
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
