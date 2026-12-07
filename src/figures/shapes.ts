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

export type ShapeName =
  | 'mesh'
  | 'arm'
  | 'manipulator'
  | 'network'
  | 'pipeline'
  | 'forensics'
  | 'flood'
  | 'supports'
  | 'retrieval'
  | 'annotators'
  | 'triage'
  | 'telemetry'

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

/* A printed part on the build plate, held by supports whose placement
   follows the part's underside. The supports are the work. */
const supports: ShapeFn = (b, t, w, h) => {
  const plate = h * 0.88
  b.line(w * 0.06, plate, w * 0.94, plate, 64, GRAY)
  // The part: a curved shell, two rows thick
  const under = (x: number): number => h * (0.42 - 0.2 * Math.sin(Math.PI * ((x - w * 0.14) / (w * 0.72))))
  for (let row = 0; row < 2; row++) {
    for (let i = 0; i <= 60; i++) {
      const x = w * 0.14 + (i / 60) * w * 0.72
      b.point(x, under(x) - row * h * 0.035, GRAY)
    }
  }
  // Trunks rise from the plate and fork to touch the part's underside
  const trunks = [0.24, 0.4, 0.6, 0.76]
  trunks.forEach((f, k) => {
    const x = w * f
    const sway = Math.sin(t * 0.6 + k) * w * 0.004
    const fork = h * 0.62
    b.line(x, plate, x + sway, fork, 22, ACCENT)
    for (const dx of [-0.055, 0.055]) {
      const tx = x + w * dx
      b.line(x + sway, fork, tx, under(tx) + h * 0.02, 12, ACCENT)
      b.ring(tx, under(tx) + h * 0.02, h * 0.012, 6, ACCENT)
    }
  })
}

/* Retrieval-augmented answering, as a slow loop. Course pages on the
   left are cut into passages that live in a map of topics; a question
   lands in the map and its search ring widens until it holds the
   nearest passages; those passages are carried to the context slots on
   the right; then the answer is written from them, line by line. */
const retrieval: ShapeFn = (b, t, w, h) => {
  const CYCLE = 8
  const p = (t % CYCLE) / CYCLE
  const K = 5
  const ease = (v: number): number => (v <= 0 ? 0 : v >= 1 ? 1 : 1 - Math.pow(2, -10 * v))

  // Course materials: a page with lines of text, two more behind it
  const px = w * 0.04
  const py = h * 0.24
  const pw = w * 0.13
  const ph = h * 0.5
  for (let d = 2; d >= 1; d--) {
    const o = d * w * 0.012
    b.line(px + o, py - o, px + pw + o, py - o, 14, DIM)
    b.line(px + pw + o, py - o, px + pw + o, py + ph - o, 22, DIM)
  }
  b.rect(px, py, pw, ph, 44, GRAY)
  for (let l = 0; l < 6; l++) {
    const ly = py + h * (0.08 + l * 0.065)
    b.line(px + w * 0.02, ly, px + w * (l % 3 === 2 ? 0.07 : 0.1), ly, 7, DIM)
  }
  // Pages feed the map
  b.line(w * 0.19, h * 0.45, w * 0.24, h * 0.45, 5, GRAY)

  // The map: four topics of passages
  const topics = [
    [0.33, 0.3],
    [0.36, 0.7],
    [0.6, 0.26],
    [0.58, 0.68],
  ]
  const pts: [number, number][] = []
  for (const [cx, cy] of topics) {
    for (let i = 0; i < 34; i++) {
      const gx = (b.rand() + b.rand() + b.rand() - 1.5) * 0.065
      const gy = (b.rand() + b.rand() + b.rand() - 1.5) * 0.12
      pts.push([w * (cx + gx), h * (cy + gy)])
    }
  }
  // The question, between two topics, closer to one
  const qx = w * 0.5
  const qy = h * 0.4
  const ranked = pts.map((pt, i) => [Math.hypot(pt[0] - qx, pt[1] - qy), i] as const).sort((a, c) => a[0] - c[0])
  const reach = ranked[K - 1][0] * 1.04
  const nearest = ranked.slice(0, K).map(([, i]) => i)

  // Stage 1 (0 to 0.3): the search ring widens
  const ring = reach * ease(p / 0.3)
  pts.forEach(([x, y], i) => {
    const inRing = Math.hypot(x - qx, y - qy) <= ring
    b.point(x, y, inRing && nearest.includes(i) ? ACCENT : GRAY)
  })
  b.ring(qx, qy, Math.max(h * 0.012, ring), 36, ACCENT)
  b.ring(qx, qy, h * 0.022, 12, ACCENT)

  // Links from the question to what it found, each find ringed
  nearest.forEach((i) => {
    const [x, y] = pts[i]
    const shown = Math.hypot(x - qx, y - qy) <= ring ? 1 : 0
    for (let s = 0; s < 8; s++) {
      const f = (s / 7) * shown
      b.point(qx + (x - qx) * f, qy + (y - qy) * f, shown ? ACCENT : GRAY)
    }
    b.ring(x, y, h * 0.018 * (0.3 + 0.7 * shown), 7, shown ? ACCENT : GRAY)
  })

  // Stage 2 (0.32 to 0.6): passages travel to the context slots
  const slotX = w * 0.74
  const slotW = w * 0.2
  nearest.forEach((i, k) => {
    const [x, y] = pts[i]
    const sy = h * (0.14 + k * 0.07)
    const go = ease((p - 0.32 - k * 0.04) / 0.2)
    const tx = slotX - w * 0.045
    // Each passage travels as a small ring, so it reads in motion
    b.ring(x + (tx - x) * go, y + (sy - y) * go, h * 0.016, 7, ACCENT)
    // The slot itself fills once its passage arrives
    const filled = go >= 1
    b.grid(slotX, sy - h * 0.012, slotW * (0.55 + 0.45 * ((k * 37) % 10) / 10), h * 0.024, 4.5, filled ? ACCENT : DIM)
  })

  // Stage 3 (0.62 to 0.95): the answer is written from the context
  const lines = [0.92, 0.8, 0.88, 0.5]
  lines.forEach((len, l) => {
    const y = h * (0.6 + l * 0.075)
    const typed = ease((p - 0.62 - l * 0.07) / 0.12)
    const n = 26
    for (let s = 0; s < n; s++) {
      const f = s / (n - 1)
      b.point(slotX + slotW * len * f, y, typed > 0 && f <= typed + 1e-6 ? ACCENT : DIM)
    }
  })
  // Context feeds the answer
  b.line(slotX - w * 0.02, h * 0.16, slotX - w * 0.02, h * 0.82, 26, GRAY)
}

/* Annotators placed by tagging speed (x) and agreement (y). The reliable
   cluster is kept; fast, low-agreement outliers fall below the line. */
const annotators: ShapeFn = (b, _t, w, h) => {
  const x0 = w * 0.1
  const y0 = h * 0.86
  b.line(x0, y0, w * 0.92, y0, 56, GRAY)
  b.line(x0, y0, x0, h * 0.1, 44, GRAY)
  const cut = h * 0.58
  for (let i = 0; i < 26; i++) b.point(x0 + (i / 25) * w * 0.82, cut, GRAY)
  for (let i = 0; i < 64; i++) {
    const outlier = i % 8 === 0
    const sx = outlier ? 0.62 + b.rand() * 0.26 : 0.2 + (b.rand() + b.rand()) * 0.18
    const sy = outlier ? 0.62 + b.rand() * 0.18 : 0.2 + (b.rand() + b.rand()) * 0.14
    b.ring(w * sx, h * sy, h * 0.014, 5, outlier ? GRAY : ACCENT)
  }
}

/* Mail on the fast path: most messages are labeled by regex; uncertain
   ones climb to the LLM and come back down to the same labels */
const triage: ShapeFn = (b, t, w, h) => {
  const y = h * 0.66
  const gate = w * 0.38
  const bin = w * 0.8
  const llm = [w * 0.59, h * 0.26] as const
  b.line(w * 0.06, y, bin - w * 0.04, y, 50, ACCENT)
  // Escalation path, up to the model and back down
  b.line(gate, y, llm[0] - h * 0.07, llm[1], 22, GRAY)
  b.line(llm[0] + h * 0.07, llm[1], bin - w * 0.06, y, 22, GRAY)
  b.ring(llm[0], llm[1], h * 0.07, 26, GRAY)
  b.ring(gate, y, h * 0.03, 12, ACCENT)
  b.rect(bin - w * 0.04, y - h * 0.09, w * 0.12, h * 0.18, 30, ACCENT)
  // Messages in motion: one in eight escalates
  const K = 24
  for (let i = 0; i < K; i++) {
    const s = (t * 0.12 + i / K) % 1
    if (i % 8 === 0 && s > 0.38) {
      const u = (s - 0.38) / 0.62
      const up = Math.sin(Math.PI * u)
      b.point(gate + (bin - w * 0.06 - gate) * u, y - (y - llm[1]) * up, ACCENT)
    } else {
      b.point(w * 0.06 + (bin - w * 0.1) * s, y, ACCENT)
    }
  }
}

/* Hot-fire telemetry: three sensor traces scrolling past, an abort
   threshold over the top one, and the event it catches ringed */
const telemetry: ShapeFn = (b, t, w, h) => {
  const N = 110
  const x0 = w * 0.06
  const span = w * 0.88
  const threshold = h * 0.16
  for (let i = 0; i < 30; i++) b.point(x0 + (i / 29) * span, threshold, GRAY)
  const spikeAt = (t * 0.08) % 1
  const bases = [0.34, 0.58, 0.82]
  bases.forEach((base, k) => {
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1)
      const phase = f * 9 + t * 0.9 + k * 2
      let y = base + Math.sin(phase) * 0.025 + Math.sin(phase * 2.7 + k) * 0.012
      if (k === 0) y -= 0.2 * Math.exp(-(((f - spikeAt) / 0.035) ** 2))
      b.point(x0 + f * span, h * y, ACCENT)
    }
  })
  b.ring(x0 + spikeAt * span, h * 0.14, h * 0.045, 18, ACCENT)
}

export const SHAPES: Record<ShapeName, ShapeFn> = {
  mesh,
  arm,
  manipulator,
  network,
  pipeline,
  forensics,
  flood,
  supports,
  retrieval,
  annotators,
  triage,
  telemetry,
}
