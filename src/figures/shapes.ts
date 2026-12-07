/*
  Point-cloud figures for the project list. Each shape writes its
  points for a given time into a builder: position plus a kind, where
  accent marks the converged structure and gray marks context such as
  ground lines, reach limits, or a failed worker. Point counts never
  depend on time, so a figure's points can be tracked frame to frame.
*/

export const GRAY = 0
export const ACCENT = 1
/* Gray at low strength, for large fields of context such as land */
export const DIM = 2

export class Builder {
  x: number[] = []
  y: number[] = []
  kind: number[] = []
  private seed = 1

  reset(): void {
    this.x.length = 0
    this.y.length = 0
    this.kind.length = 0
    this.seed = 1
  }

  /* Deterministic per-frame noise, so jitter holds still */
  rand(): number {
    this.seed = (this.seed * 16807) % 2147483647
    return this.seed / 2147483647
  }

  jit(r: number): number {
    return (this.rand() - 0.5) * 2 * r
  }

  point(x: number, y: number, kind: number): void {
    this.x.push(x)
    this.y.push(y)
    this.kind.push(kind)
  }

  line(ax: number, ay: number, bx: number, by: number, n: number, kind: number, jitter = 0): void {
    const len = Math.hypot(bx - ax, by - ay) || 1
    const nx = -(by - ay) / len
    const ny = (bx - ax) / len
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.5 : i / (n - 1)
      const o = this.jit(jitter)
      this.point(ax + (bx - ax) * t + nx * o, ay + (by - ay) * t + ny * o, kind)
    }
  }

  ring(cx: number, cy: number, r: number, n: number, kind: number, jitter = 0): void {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      const rr = r + this.jit(jitter)
      this.point(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, kind)
    }
  }

  rect(x: number, y: number, w: number, h: number, n: number, kind: number): void {
    const per = 2 * (w + h)
    for (let i = 0; i < n; i++) {
      let d = (i / n) * per
      if (d < w) this.point(x + d, y, kind)
      else if ((d -= w) < h) this.point(x + w, y + d, kind)
      else if ((d -= h) < w) this.point(x + w - d, y + h, kind)
      else this.point(x, y + h - (d - w), kind)
    }
  }

  /* A regular dot lattice: settled structure, never random fill */
  grid(x: number, y: number, w: number, h: number, step: number, kind: number): void {
    const cols = Math.max(1, Math.floor(w / step) + 1)
    const rows = Math.max(1, Math.floor(h / step) + 1)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) this.point(x + c * step, y + r * step, kind)
    }
  }
}

export type ShapeName = 'mesh' | 'arm' | 'manipulator' | 'network' | 'pipeline' | 'forensics' | 'flood'

type ShapeFn = (b: Builder, t: number, w: number, h: number) => void

/* A registered surface mesh, slowly turning. Points near the central
   bump carry the highest residual, so they stay gray: a deviation map
   read in two tones. */
const mesh: ShapeFn = (b, t, w, h) => {
  const U = 34
  const V = 20
  const yaw = 0.55 + Math.sin(t * 0.25) * 0.28
  const pitch = 1.02
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  const scale = Math.min(w * 0.42, h * 0.66)
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < V; j++) {
      const u = (i / (U - 1)) * 2 - 1
      const v = ((j / (V - 1)) * 2 - 1) * 0.72
      const bump = Math.exp(-((u - 0.15) ** 2 + (v + 0.05) ** 2) / 0.09)
      const z = 0.12 * Math.sin(u * 2.6) * Math.cos(v * 2.2) + 0.28 * bump
      const x1 = u * cy - v * sy
      const y1 = u * sy + v * cy
      const y2 = y1 * cp - z * sp
      const z2 = y1 * sp + z * cp
      const s = 3 / (3 + z2)
      b.point(w * 0.5 + x1 * s * scale, h * 0.56 + y2 * s * scale, bump > 0.35 ? GRAY : ACCENT)
    }
  }
}

/* A three-link planar arm under a safety supervisor: the reach limit
   and a keep-out box in gray, the arm itself converged */
const arm: ShapeFn = (b, t, w, h) => {
  const bx = w * 0.36
  const by = h * 0.84
  const L = [h * 0.34, h * 0.27, h * 0.15]
  const reach = L[0] + L[1] + L[2]

  b.line(w * 0.06, by, w * 0.94, by, 60, GRAY)
  for (let i = 0; i < 64; i++) {
    const a = Math.PI + (i / 63) * Math.PI
    b.point(bx + Math.cos(a) * reach, by + Math.sin(a) * reach, GRAY)
  }
  // Keep-out box the supervisor routes around
  b.rect(w * 0.7, h * 0.16, w * 0.12, h * 0.16, 36, GRAY)

  const th = [
    -1.2 + Math.sin(t * 0.55) * 0.14,
    0.95 + Math.sin(t * 0.45 + 1) * 0.18,
    0.75 + Math.sin(t * 0.65 + 2) * 0.22,
  ]
  let x = bx
  let y = by
  let a = 0
  for (let k = 0; k < 3; k++) {
    a += th[k]
    const nx = x + Math.cos(a) * L[k]
    const ny = y + Math.sin(a) * L[k]
    b.ring(x, y, h * (0.03 - k * 0.006), 22, ACCENT)
    b.line(x, y, nx, ny, Math.round(L[k] / 2.1), ACCENT, h * (0.018 - k * 0.004))
    x = nx
    y = ny
  }
  b.ring(x, y, h * 0.014, 12, ACCENT)
}

/* A 5-DOF arm in side view with its planned cubic trajectory */
const manipulator: ShapeFn = (b, t, w, h) => {
  const gy = h * 0.86
  b.line(w * 0.08, gy, w * 0.92, gy, 56, GRAY)
  b.rect(w * 0.24, gy - h * 0.07, w * 0.12, h * 0.07, 34, ACCENT)

  // Trajectory: a cubic from start to goal, with waypoints
  const P = [
    [w * 0.78, h * 0.7],
    [w * 0.8, h * 0.3],
    [w * 0.62, h * 0.18],
    [w * 0.5, h * 0.2],
  ]
  const cubic = (s: number, i: number): number => {
    const k = 1 - s
    return k * k * k * P[0][i] + 3 * k * k * s * P[1][i] + 3 * k * s * s * P[2][i] + s * s * s * P[3][i]
  }
  for (let i = 0; i < 46; i++) {
    const s = i / 45
    b.point(cubic(s, 0), cubic(s, 1), GRAY)
  }
  for (const s of [0, 0.34, 0.67, 1]) b.ring(cubic(s, 0), cubic(s, 1), h * 0.016, 10, ACCENT)

  const sway = Math.sin(t * 0.5) * 0.08
  const joints: [number, number][] = [[w * 0.3, gy - h * 0.07]]
  const lens = [h * 0.2, h * 0.3, h * 0.22, h * 0.1]
  const angs = [-Math.PI / 2, -0.42 + sway, 0.55 + sway, 1.05 - sway]
  let a = 0
  for (let k = 0; k < 4; k++) {
    a = k === 0 ? angs[0] : angs[k]
    const [x, y] = joints[k]
    joints.push([x + Math.cos(a) * lens[k], y + Math.sin(a) * lens[k]])
  }
  for (let k = 0; k < 4; k++) {
    const [x0, y0] = joints[k]
    const [x1, y1] = joints[k + 1]
    b.line(x0, y0, x1, y1, Math.round(lens[k] / 2.3), ACCENT, h * 0.012)
    b.ring(x0, y0, h * 0.022, 16, ACCENT)
  }
  // Gripper
  const [ex, ey] = joints[4]
  b.line(ex, ey, ex - h * 0.03, ey + h * 0.06, 8, ACCENT)
  b.line(ex, ey, ex + h * 0.04, ey + h * 0.05, 8, ACCENT)
}

/* Coordinator and workers: heartbeats travel live links, one worker
   has gone quiet and its task is being reassigned */
const network: ShapeFn = (b, t, w, h) => {
  const cx = w * 0.24
  const cy = h * 0.5
  const workers = [0.18, 0.39, 0.61, 0.82].map((f) => [w * 0.76, h * f] as const)
  const down = 2

  b.ring(cx, cy, h * 0.11, 44, ACCENT)
  b.grid(cx - h * 0.04, cy - h * 0.03, h * 0.08, h * 0.06, 6, ACCENT)

  workers.forEach(([x, y], k) => {
    const kind = k === down ? GRAY : ACCENT
    b.ring(x, y, h * 0.06, 26, kind)
    b.line(cx + h * 0.12, cy + (y - cy) * 0.12, x - h * 0.07, y, 34, kind)
  })

  // Reassignment arc from the quiet worker to its neighbor
  const [ax, ay] = workers[down]
  const by2 = workers[down + 1][1]
  for (let i = 0; i < 16; i++) {
    const s = i / 15
    const bulge = Math.sin(s * Math.PI) * h * 0.09
    b.point(ax + h * 0.08 + bulge, ay + (by2 - ay) * s, GRAY)
  }

  // Heartbeats: two per live link
  workers.forEach(([x, y], k) => {
    for (let j = 0; j < 2; j++) {
      let s = (t * 0.32 + j * 0.5 + k * 0.17) % 1
      if (k === down) s = 0.5
      const x0 = cx + h * 0.12
      const y0 = cy + (y - cy) * 0.12
      const x1 = x - h * 0.07
      for (let q = 0; q < 3; q++) {
        const ss = Math.max(0, s - q * 0.012)
        b.point(x0 + (x1 - x0) * ss, y0 + (y - y0) * ss, k === down ? GRAY : ACCENT)
      }
    }
  })
}

/* Resumes in, ranked matches out, each with a rationale line */
const pipeline: ShapeFn = (b, _t, w, h) => {
  // A stack of resumes: the front page in full, two edges peeking behind
  const off = h * 0.035
  const dx = w * 0.08
  const dy = h * 0.22
  const dw = w * 0.2
  const dh = h * 0.5
  for (let d = 2; d >= 1; d--) {
    b.line(dx + d * off, dy - d * off, dx + dw + d * off, dy - d * off, 22, GRAY)
    b.line(dx + dw + d * off, dy - d * off, dx + dw + d * off, dy + dh - d * off, 30, GRAY)
  }
  b.rect(dx, dy, dw, dh, 60, ACCENT)
  for (let l = 0; l < 5; l++) {
    const ly = dy + h * (0.1 + l * 0.075)
    b.line(dx + w * 0.03, ly, dx + w * (l === 4 ? 0.1 : 0.16), ly, 12, ACCENT)
  }
  // Flow
  b.line(w * 0.38, h * 0.5, w * 0.5, h * 0.5, 14, GRAY)
  b.line(w * 0.47, h * 0.46, w * 0.5, h * 0.5, 4, GRAY)
  b.line(w * 0.47, h * 0.54, w * 0.5, h * 0.5, 4, GRAY)

  // Ranked scores
  const scores = [0.92, 0.78, 0.64, 0.51, 0.37]
  scores.forEach((s, i) => {
    const y = h * (0.24 + i * 0.13)
    const x0 = w * 0.56
    const len = w * 0.34 * s
    b.grid(x0, y, len, h * 0.03, 4, i === 0 ? ACCENT : GRAY)
  })
}

/* Video frames against extracted claims: the frame and the claim
   that contradict each other are the converged pair */
const forensics: ShapeFn = (b, t, w, h) => {
  const frames = 5
  const fw = w * 0.15
  const fh = h * 0.24
  const gap = (w * 0.84 - frames * fw) / (frames - 1)
  const flagged = 3
  for (let i = 0; i < frames; i++) {
    const x = w * 0.08 + i * (fw + gap)
    b.rect(x, h * 0.14, fw, fh, 40, i === flagged ? ACCENT : GRAY)
  }
  // Claims track
  const ty = h * 0.72
  b.line(w * 0.08, ty, w * 0.92, ty, 70, GRAY)
  const segs: [number, number][] = [
    [0.1, 0.24],
    [0.3, 0.46],
    [0.62, 0.78],
    [0.82, 0.9],
  ]
  segs.forEach(([a, c], i) => {
    const x0 = w * a
    const x1 = w * c
    const hit = i === 2
    b.grid(x0, ty - h * 0.07, x1 - x0, h * 0.03, 4, hit ? ACCENT : GRAY)
  })
  // The contradiction, linked
  const fx = w * 0.08 + flagged * (fw + gap) + fw / 2
  b.line(fx, h * 0.14 + fh + h * 0.03, w * 0.7, ty - h * 0.09, 18, ACCENT)

  // Playhead sweeping the track
  const px = w * 0.08 + ((t * 0.06) % 1) * w * 0.84
  b.line(px, ty - h * 0.1, px, ty + h * 0.06, 10, GRAY)
}

/* A top-down Sentinel-1 tile sampled as a regular lattice: land in dim
   gray, the river and its flood extent as water. The edges are
   irregular on purpose, the way a SAR water mask looks. */
const flood: ShapeFn = (b, _t, w, h) => {
  const cols = 54
  const stepX = w / cols
  const rowsN = Math.round(h / stepX)
  const TAU = Math.PI * 2
  for (let r = 0; r < rowsN; r++) {
    for (let c = 0; c < cols; c++) {
      const x = (c + 0.5) * stepX
      const y = (r + 0.5) * (h / rowsN)
      const fx = x / w
      // Meandering main channel, a steady width across the tile
      const center = h * (0.42 + 0.1 * Math.sin(fx * TAU * 1.3 + 0.4) + 0.035 * Math.sin(fx * TAU * 3.4))
      const channel = h * 0.03
      // Floodwater spills onto the south bank, widest on the outside of a bend
      const plain =
        h * 0.2 * Math.exp(-(((fx - 0.6) / 0.17) ** 2)) + h * 0.09 * Math.exp(-(((fx - 0.18) / 0.08) ** 2))
      // Ragged shoreline, as a SAR water mask has
      const edge = h * 0.022 * Math.sin(x * 0.23 + y * 0.11) * Math.cos(y * 0.19 - x * 0.07)
      const below = y - center
      const inChannel = Math.abs(below) < channel + edge * 0.5
      const inPlain = below > 0 && below < channel + plain + edge
      // Standing water left behind in low ground
      const pond =
        ((x - w * 0.84) / (w * 0.05)) ** 2 + ((y - h * 0.8) / (h * 0.06)) ** 2 < 1 ||
        ((x - w * 0.3) / (w * 0.035)) ** 2 + ((y - h * 0.78) / (h * 0.045)) ** 2 < 1
      // A tributary joining from the north
      const trib = Math.abs(x - w * (0.36 + 0.05 * Math.sin((y / h) * TAU * 1.5))) < w * 0.011 && y < center
      const water = inChannel || inPlain || pond || trib
      b.point(x, y, water ? ACCENT : DIM)
    }
  }
}

export const SHAPES: Record<ShapeName, ShapeFn> = {
  mesh,
  arm,
  manipulator,
  network,
  pipeline,
  forensics,
  flood,
}
