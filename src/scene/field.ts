/*
  The page-wide point field: one fixed canvas behind all content.

  It runs in one of four modes:
  - idle: nothing drawn (the landing page, where the hero has the stage)
  - warp: the hyperspeed entrance. The hero's own points, picked up
    exactly where the hero last drew them, streak outward past the
    viewer; then the first scene's points streak in from beyond the
    edges and settle into place.
  - carousel: a scene (see scenes.ts) in the middle of the screen. Every
    few seconds it dissolves into the next: the old points drift apart
    and fade while the new ones gather out of a loose scatter.
  - background: a sparse, quiet field behind the section pages, sliding
    gently with scroll.

  The draw loop runs only while something is moving; in the background
  mode the canvas redraws only on scroll or resize.
*/

import type { HeroSnapshot } from '../hero/render'
import { ACCENT } from '../figures/shapes'
import { getScene, pickScene, type Scene, type SceneName } from './scenes'

const MAX_DPR = 2
/* Seconds each scene stays before dissolving into the next */
const HOLD_S = 6
const DISSOLVE_OUT_S = 1.3
const DISSOLVE_IN_S = 1.6
const WARP_OUT_S = 0.75
/* Share of the warp-out at which the page switches underneath */
const WARP_SWITCH = 0.55
const WARP_IN_S = 1.1
const WARP_STARS = 520
const FIELD_AREA_PER_POINT = 6500
const FIELD_ALPHA = 0.38
const PARALLAX = 0.05
const BG_FADE_S = 0.7

/* Scene placement. explore.css mirrors these numbers. */
export function sceneRect(w: number, h: number): { x: number; y: number; size: number } {
  const narrow = w < 760
  const size = narrow ? Math.min(w - 48, h * 0.36) : Math.min(w * 0.42, h * 0.58)
  const cy = narrow ? h * 0.4 : h * 0.47
  return { x: (w - size) / 2, y: cy - size / 2, size }
}

const easeOut = (t: number): number => (t >= 1 ? 1 : t <= 0 ? 0 : 1 - Math.pow(2, -10 * t))
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v)

/* Points frozen on their way out: screen positions, strength, color */
interface Outgoing {
  style: 'dissolve' | 'warp'
  start: number
  x: Float32Array
  y: Float32Array
  a: Float32Array
  accent: Uint8Array
  dirX: Float32Array
  dirY: Float32Array
  switched: boolean
  onSwitch?: () => void
}

/* The scene on screen, with how it arrived */
interface Incoming {
  scene: Scene
  entry: 'warp' | 'dissolve'
  start: number
  sceneT0: number
  ux: Float32Array
  uy: Float32Array
  ub: Float32Array
  delay: Float32Array
  dirX: Float32Array
  dirY: Float32Array
  far: Float32Array
}

export interface Field {
  /* Hyperspeed from the hero into the carousel. onSwitch fires mid-warp,
     when the page underneath should change. */
  warp(snap: HeroSnapshot | null, onSwitch: () => void): void
  /* Show the carousel, dissolving in, and keep it cycling */
  carousel(): void
  /* The quiet field behind a section page */
  background(): void
  /* Clear the stage for the landing page */
  idle(): void
  /* Called with each scene as it arrives */
  onScene(cb: (name: SceneName) => void): () => void
  destroy(): void
}

export function startField(canvas: HTMLCanvasElement): Field {
  const ctx = canvas.getContext('2d')
  const css = getComputedStyle(document.documentElement)
  const accent = css.getPropertyValue('--accent').trim() || '#5be0cf'
  const gray = css.getPropertyValue('--text-2').trim() || '#8b919a'
  const hairline = css.getPropertyValue('--hairline').trim() || '#1f242b'

  let width = 0
  let height = 0
  let dpr = 1
  let box = { x: 0, y: 0, size: 0 }
  let mode: 'idle' | 'warp' | 'carousel' | 'background' = 'idle'
  let outgoing: Outgoing[] = []
  let incoming: Incoming | null = null
  let formedAt = 0
  let bgAlpha = 0
  let bgTarget = 0
  let bgX = new Float32Array(0)
  let bgY = new Float32Array(0)
  let raf = 0
  let lastNow = 0
  const listeners = new Set<(name: SceneName) => void>()

  const now = (): number => performance.now() / 1000
  const px = (u: number): number => box.x + u * box.size
  const py = (v: number): number => box.y + v * box.size

  function seedBackground(): void {
    const count = Math.round((width * height) / FIELD_AREA_PER_POINT)
    bgX = Float32Array.from({ length: count }, () => Math.random())
    bgY = Float32Array.from({ length: count }, () => Math.random())
  }

  function resize(): void {
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    box = sceneRect(width, height)
    seedBackground()
  }

  function begin(name: SceneName, entry: 'warp' | 'dissolve', t: number): void {
    const scene = getScene(name)
    const n = scene.n
    const inc: Incoming = {
      scene,
      entry,
      start: t,
      sceneT0: t,
      ux: new Float32Array(n),
      uy: new Float32Array(n),
      ub: new Float32Array(n),
      delay: new Float32Array(n),
      dirX: new Float32Array(n),
      dirY: new Float32Array(n),
      far: new Float32Array(n),
    }
    scene.place(0, inc.ux, inc.uy, inc.ub)
    const cx = width / 2
    const cy = height / 2
    const diag = Math.hypot(width, height)
    for (let i = 0; i < n; i++) {
      inc.delay[i] = entry === 'warp' ? Math.random() * 0.28 : scene.order[i] * 0.35 + Math.random() * 0.15
      if (entry === 'warp') {
        // Arrive along the line from the vanishing point to the spot
        const dx = px(inc.ux[i]) - cx + (Math.random() - 0.5) * 6
        const dy = py(inc.uy[i]) - cy + (Math.random() - 0.5) * 6
        const d = Math.hypot(dx, dy) || 1
        inc.dirX[i] = dx / d
        inc.dirY[i] = dy / d
        inc.far[i] = diag * (0.6 + Math.random() * 0.35)
      } else {
        const a = Math.random() * Math.PI * 2
        inc.dirX[i] = Math.cos(a)
        inc.dirY[i] = Math.sin(a)
        inc.far[i] = 14 + Math.random() * 26
      }
    }
    incoming = inc
    formedAt = t + (entry === 'warp' ? WARP_IN_S + 0.3 : DISSOLVE_IN_S + 0.5)
    for (const cb of listeners) cb(name)
  }

  /* Freeze the scene on screen into an outgoing layer */
  function release(style: 'dissolve' | 'warp', t: number): void {
    if (!incoming) return
    const inc = incoming
    const s = inc.scene
    s.place(t - inc.sceneT0, inc.ux, inc.uy, inc.ub)
    const n = s.n
    const out: Outgoing = {
      style,
      start: t,
      x: new Float32Array(n),
      y: new Float32Array(n),
      a: new Float32Array(n),
      accent: new Uint8Array(n),
      dirX: new Float32Array(n),
      dirY: new Float32Array(n),
      switched: true,
    }
    for (let i = 0; i < n; i++) {
      const acc = s.kind[i] === ACCENT
      out.x[i] = px(inc.ux[i])
      out.y[i] = py(inc.uy[i])
      out.a[i] = (acc ? 0.95 : s.contextAlpha) * (0.35 + 0.65 * inc.ub[i])
      out.accent[i] = acc ? 1 : 0
      const a = Math.random() * Math.PI * 2
      out.dirX[i] = Math.cos(a)
      out.dirY[i] = Math.sin(a)
    }
    outgoing.push(out)
    incoming = null
  }

  function drawIncoming(g: CanvasRenderingContext2D, t: number): boolean {
    if (!incoming) return false
    const inc = incoming
    const s = inc.scene
    const local = t - inc.sceneT0
    if (s.animated) s.place(local, inc.ux, inc.uy, inc.ub)
    const dot = s.framed ? Math.max(1.4, Math.min(2.2, (box.size / 56) * 0.22)) : 1.8
    const span = inc.entry === 'warp' ? WARP_IN_S - 0.28 : DISSOLVE_IN_S - 0.5
    let moving = s.animated

    // Frame for image-like scenes, drawing in with the scene
    if (s.framed) {
      const a = easeOut(clamp01((t - inc.start) / span))
      g.globalAlpha = a
      g.strokeStyle = hairline
      g.lineWidth = 1
      g.strokeRect(Math.round(box.x) - 0.5, Math.round(box.y) - 0.5, Math.round(box.size) + 1, Math.round(box.size) + 1)
    }

    // Streaks for points still arriving from hyperspace
    if (inc.entry === 'warp') {
      g.strokeStyle = gray
      g.lineWidth = 1
      g.globalAlpha = 0.35
      g.beginPath()
      for (let i = 0; i < s.n; i++) {
        const u = clamp01((t - inc.start - inc.delay[i]) / (WARP_IN_S - 0.28))
        if (u <= 0 || u >= 1) continue
        const tx = px(inc.ux[i])
        const ty = py(inc.uy[i])
        const e0 = easeOut(Math.max(0, u - 0.12))
        const e1 = easeOut(u)
        g.moveTo(tx + inc.dirX[i] * inc.far[i] * (1 - e0), ty + inc.dirY[i] * inc.far[i] * (1 - e0))
        g.lineTo(tx + inc.dirX[i] * inc.far[i] * (1 - e1), ty + inc.dirY[i] * inc.far[i] * (1 - e1))
      }
      g.stroke()
    }

    for (let pass = 0; pass < 2; pass++) {
      g.fillStyle = pass === 0 ? gray : accent
      for (let i = 0; i < s.n; i++) {
        const acc = s.kind[i] === ACCENT
        if (acc !== (pass === 1)) continue
        const u = clamp01((t - inc.start - inc.delay[i]) / span)
        if (u <= 0) {
          moving = true
          continue
        }
        if (u < 1) moving = true
        const e = easeOut(u)
        const off = inc.far[i] * (1 - e)
        const x = px(inc.ux[i]) + inc.dirX[i] * off
        const y = py(inc.uy[i]) + inc.dirY[i] * off
        const a = (acc ? 0.95 : s.contextAlpha) * (0.35 + 0.65 * inc.ub[i]) * e
        if (a < 0.02) continue
        g.globalAlpha = a
        g.fillRect(x - dot / 2, y - dot / 2, dot, dot)
      }
    }
    return moving
  }

  function drawOutgoing(g: CanvasRenderingContext2D, t: number): void {
    const cx = width / 2
    const cy = height / 2
    const diag = Math.hypot(width, height)
    outgoing = outgoing.filter((o) => {
      const dur = o.style === 'warp' ? WARP_OUT_S : DISSOLVE_OUT_S
      const q = clamp01((t - o.start) / dur)
      if (o.style === 'warp') {
        if (!o.switched && q >= WARP_SWITCH) {
          o.switched = true
          o.onSwitch?.()
        }
        // Rush outward from the vanishing point, faster and faster
        const at = (k: number, i: number): [number, number] => {
          const dx = o.x[i] - cx
          const dy = o.y[i] - cy
          const r = Math.hypot(dx, dy) || 1
          const grow = r * (1 + 9 * k * k * k) + diag * k * k * k * k
          return [cx + (dx / r) * grow, cy + (dy / r) * grow]
        }
        const fade = 1 - clamp01((q - 0.82) / 0.18)
        for (let pass = 0; pass < 2; pass++) {
          g.strokeStyle = pass === 0 ? gray : accent
          g.lineWidth = pass === 0 ? 1 : 1.4
          g.globalAlpha = Math.min(1, 0.45 + q) * fade * (pass === 0 ? 0.55 : 0.9)
          g.beginPath()
          for (let i = 0; i < o.x.length; i++) {
            if ((o.accent[i] === 1) !== (pass === 1)) continue
            const [x0, y0] = at(Math.max(0, q - 0.07 - q * 0.08), i)
            const [x1, y1] = at(q, i)
            g.moveTo(x0, y0)
            g.lineTo(x1 + 0.01, y1)
          }
          g.stroke()
        }
      } else {
        // Drift apart and fade
        const e = easeOut(q)
        for (let pass = 0; pass < 2; pass++) {
          g.fillStyle = pass === 0 ? gray : accent
          for (let i = 0; i < o.x.length; i++) {
            if ((o.accent[i] === 1) !== (pass === 1)) continue
            const a = o.a[i] * (1 - e)
            if (a < 0.02) continue
            g.globalAlpha = a
            g.fillRect(o.x[i] + o.dirX[i] * 22 * e - 0.9, o.y[i] + o.dirY[i] * 22 * e - 0.9, 1.8, 1.8)
          }
        }
      }
      return q < 1
    })
  }

  function drawBackground(g: CanvasRenderingContext2D): void {
    if (bgAlpha < 0.01) return
    const scroll = window.scrollY * PARALLAX
    g.fillStyle = gray
    g.globalAlpha = FIELD_ALPHA * bgAlpha
    for (let i = 0; i < bgX.length; i++) {
      const y = (((bgY[i] * height - scroll) % height) + height) % height
      g.fillRect(bgX[i] * width - 0.75, y - 0.75, 1.5, 1.5)
    }
  }

  function frame(): void {
    raf = 0
    if (!ctx) return
    const g = ctx
    const t = now()
    const dt = Math.min(0.05, t - lastNow)
    lastNow = t
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)

    // Background field fades toward its target
    if (bgAlpha !== bgTarget) {
      const step = dt / BG_FADE_S
      bgAlpha = bgTarget > bgAlpha ? Math.min(bgTarget, bgAlpha + step) : Math.max(bgTarget, bgAlpha - step)
    }
    drawBackground(g)
    drawOutgoing(g, t)
    const moving = drawIncoming(g, t)
    g.globalAlpha = 1

    // The carousel turns over once the current scene has had its time
    if (mode === 'carousel' && incoming && t - formedAt >= HOLD_S) {
      release('dissolve', t)
      begin(pickScene(), 'dissolve', t)
    }

    const busy = outgoing.length > 0 || moving || bgAlpha !== bgTarget || mode === 'carousel'
    if (busy && !document.hidden) raf = requestAnimationFrame(frame)
  }

  function kick(): void {
    if (raf) return
    lastNow = now()
    raf = requestAnimationFrame(frame)
  }

  const ro = new ResizeObserver(() => {
    resize()
    // Scenes are laid out in screen space, so re-place the one on screen
    if (incoming) incoming.scene.place(now() - incoming.sceneT0, incoming.ux, incoming.uy, incoming.ub)
    kick()
  })
  ro.observe(canvas)

  // The background field slides with scroll
  const onScroll = (): void => {
    if (mode === 'background') kick()
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  // A hidden tab pauses the loop; coming back picks the scene up fresh
  const onVisibility = (): void => {
    if (!document.hidden) {
      formedAt = Math.max(formedAt, now() - HOLD_S + 1.5)
      kick()
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  resize()

  return {
    warp(snap, onSwitch) {
      const t = now()
      mode = 'warp'
      bgTarget = 0
      // The hero's points plus a scatter of stars to fill hyperspace
      const hn = snap ? snap.x.length : 0
      const n = hn + WARP_STARS
      const out: Outgoing = {
        style: 'warp',
        start: t,
        x: new Float32Array(n),
        y: new Float32Array(n),
        a: new Float32Array(n),
        accent: new Uint8Array(n),
        dirX: new Float32Array(n),
        dirY: new Float32Array(n),
        switched: false,
        onSwitch: () => {
          onSwitch()
          mode = 'carousel'
          begin(pickScene(), 'warp', now())
        },
      }
      for (let i = 0; i < n; i++) {
        if (snap && i < hn) {
          out.x[i] = snap.x[i]
          out.y[i] = snap.y[i]
          out.accent[i] = snap.locked[i]
        } else {
          out.x[i] = Math.random() * width
          out.y[i] = Math.random() * height
        }
      }
      if (incoming) release('dissolve', t)
      outgoing.push(out)
      kick()
    },
    carousel() {
      const t = now()
      bgTarget = 0
      if (mode === 'carousel' && incoming) return
      mode = 'carousel'
      if (incoming) release('dissolve', t)
      begin(pickScene(), 'dissolve', t)
      kick()
    },
    background() {
      const t = now()
      if (incoming) release('dissolve', t)
      mode = 'background'
      bgTarget = 1
      kick()
    },
    idle() {
      const t = now()
      if (incoming) release('dissolve', t)
      mode = 'idle'
      bgTarget = 0
      kick()
    },
    onScene(cb) {
      listeners.add(cb)
      if (incoming) cb(incoming.scene.name)
      return () => listeners.delete(cb)
    },
    destroy() {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
