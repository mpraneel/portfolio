/*
  The page-wide point field: one fixed canvas behind all content.

  It carries the hero's exit, in two stages, both scrubbed to scroll:
  1. resolve (0 to 1): a scene (see scenes.ts) forms in the middle of
     the screen. Its context points fade in in settle order, while the
     hero's own points, picked up exactly where the hero last drew them,
     fly into the scene's structure. They travel gray and turn accent
     as they settle.
  2. thin (0 to 1): once the pin releases, the scene rides up with the
     hero (it follows an anchor element); most of it fades while a
     sparse share drifts out into a quiet field that stays behind the
     rest of the page.

  Scenes that move (a turning globe, a swaying arm, a flickering plume)
  get a draw loop while they are on screen. Otherwise the canvas only
  redraws when scroll or layout changes. With reduced motion there is
  no exit: the field shows its final sparse state and nothing moves.
*/

import type { HeroSnapshot } from '../hero/render'
import { ACCENT } from '../figures/shapes'
import { getScene, type Scene, type SceneName } from './scenes'

const MAX_DPR = 2
/* The sparse field keeps about one point per this many square pixels */
const FIELD_AREA_PER_POINT = 6500
/* Share of the resolve each hero point spends in flight */
const FLIGHT = 0.4
/* easeOutBack strength: lands just past its spot and settles */
const OVERSHOOT = 0.7
/* Context points fade in over this share of the resolve, in settle order */
const SCAN_START = 0.04
const SCAN_END = 0.5
/* Share of the resolve over which the field takes over from the hero canvas */
export const HANDOFF = 0.06
const PARALLAX = 0.05
const TRAIL = 0.08
const HERO_WIDE = 880
const FIELD_ALPHA = 0.38

/* Scene placement. hero.css places the caption from the same numbers. */
export function sceneRect(w: number, h: number): { x: number; y: number; size: number } {
  const narrow = w < 640
  const size = narrow ? Math.min(w - 40, h * 0.56) : Math.min(w * 0.62, h * 0.66)
  return { x: (w - size) / 2, y: h * (narrow ? 0.44 : 0.46) - size / 2, size }
}

function easeOutBack(t: number): number {
  const u = t - 1
  return 1 + (OVERSHOOT + 1) * u * u * u + OVERSHOOT * u * u
}

function easeOut(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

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

export interface Field {
  /* Start an exit: these hero points resolve into this scene */
  begin(snap: HeroSnapshot | null, scene: SceneName): void
  /* Back to rest, as when the visitor returns to the top */
  end(): void
  /* The scene moves with this element once it scrolls above the viewport top */
  setAnchor(el: HTMLElement | null): void
  setResolve(p: number): void
  setThin(p: number): void
  destroy(): void
}

export function startField(canvas: HTMLCanvasElement, reduced: boolean): Field {
  const ctx = canvas.getContext('2d')
  const css = getComputedStyle(document.documentElement)
  const accent = css.getPropertyValue('--accent').trim() || '#5be0cf'
  const gray = css.getPropertyValue('--text-2').trim() || '#8b919a'
  const hairline = css.getPropertyValue('--hairline').trim() || '#1f242b'

  let width = 0
  let height = 0
  let dpr = 1
  let resolve = 0
  let thin = 0
  let pending = 0
  let raf = 0
  let looping = false
  let last = 0
  let time = 0
  let box = { x: 0, y: 0, size: 0 }
  let lift = 0
  let anchor: HTMLElement | null = null
  let share = 0

  let scene: Scene | null = null
  let source: HeroSnapshot | null = null

  // Scene points, in unit space for the current time
  let ux = new Float32Array(0)
  let uy = new Float32Array(0)
  let ub = new Float32Array(0)
  /* Scene points a hero point is flying to; those are drawn by the hero point */
  let owned = new Uint8Array(0)
  let sceneKey = new Float32Array(0)
  let sceneField = new Float32Array(0)

  // Hero points
  let h = 0
  let sx = new Float32Array(0)
  let sy = new Float32Array(0)
  let bend = new Float32Array(0)
  let target = new Uint32Array(0)
  let delay = new Float32Array(0)
  let alpha0 = new Float32Array(0)
  let hot = new Uint8Array(0)
  let heroKey = new Float32Array(0)
  let heroField = new Float32Array(0)

  const px = (u: number): number => box.x + u * box.size
  const py = (v: number): number => box.y + lift + v * box.size

  /* Lay the scene out and hand each hero point a spot in its structure.
     Both sides are split into vertical strips in x order and matched top
     to bottom, so flight paths run roughly parallel instead of crossing. */
  function assign(): void {
    if (!scene) return
    const s = scene
    const r = mulberry(13)
    ux = new Float32Array(s.n)
    uy = new Float32Array(s.n)
    ub = new Float32Array(s.n)
    s.place(time, ux, uy, ub)
    owned = new Uint8Array(s.n)
    sceneKey = Float32Array.from({ length: s.n }, () => r())
    sceneField = Float32Array.from({ length: s.n * 2 }, () => r())

    h = source ? source.x.length : 0
    sx = new Float32Array(h)
    sy = new Float32Array(h)
    bend = new Float32Array(h)
    target = new Uint32Array(h)
    delay = new Float32Array(h)
    alpha0 = new Float32Array(h)
    hot = new Uint8Array(h)
    heroKey = new Float32Array(h)
    heroField = new Float32Array(h * 2)

    if (source && h > 0) {
      const src = source
      sx.set(src.x)
      sy.set(src.y)
      // Spots for hero points: accent points, thinned evenly if there are more
      const spots: number[] = []
      for (let i = 0; i < s.n; i++) if (s.kind[i] === ACCENT) spots.push(i)
      spots.sort((a, b) => ux[a] - ux[b])
      const picked =
        spots.length > h ? Array.from({ length: h }, (_, k) => spots[Math.floor((k * spots.length) / h)]) : spots
      const strips = 14
      const pts = Array.from({ length: h }, (_, i) => i).sort((a, b) => sx[a] - sx[b])
      const narrow = width < HERO_WIDE
      for (let st = 0; st < strips; st++) {
        const ps = pts.slice(Math.floor((st * h) / strips), Math.floor(((st + 1) * h) / strips))
        const cs = picked.slice(
          Math.floor((st * picked.length) / strips),
          Math.floor(((st + 1) * picked.length) / strips),
        )
        if (!cs.length) continue
        ps.sort((a, b) => sy[a] - sy[b])
        cs.sort((a, b) => uy[a] - uy[b])
        ps.forEach((i, k) => {
          // More hero points than spots double up on a spot
          const c = cs[Math.min(cs.length - 1, Math.floor((k * cs.length) / ps.length))]
          target[i] = c
          owned[c] = 1
          delay[i] = Math.min((1 - FLIGHT) * 0.97, 0.12 + s.order[c] * 0.36 + r() * 0.1)
          bend[i] = (r() - 0.5) * 0.4
          alpha0[i] = (0.45 + 0.55 * src.depth[i]) * (narrow ? 0.55 : 1)
          hot[i] = src.locked[i]
          heroKey[i] = r()
          heroField[i * 2] = r()
          heroField[i * 2 + 1] = r()
        })
      }
    }
    share = Math.min(1, (width * height) / FIELD_AREA_PER_POINT / (s.n + h))
  }

  function resize(): void {
    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
    width = canvas.clientWidth
    height = canvas.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    box = sceneRect(width, height)
    assign()
  }

  function draw(): void {
    pending = 0
    if (!ctx || !scene) return
    const g: CanvasRenderingContext2D = ctx
    const s = scene
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, width, height)
    if (resolve <= 0 && thin <= 0) return
    if (!reduced && !source) return

    lift = anchor ? Math.min(0, anchor.getBoundingClientRect().top) : 0
    if (s.animated && !reduced) s.place(time, ux, uy, ub)

    const handoff = reduced ? 1 : clamp01(resolve / HANDOFF)
    const scroll = reduced ? 0 : window.scrollY * PARALLAX
    const dot = s.framed ? Math.max(1.4, Math.min(2.2, (box.size / 56) * 0.22)) : 1.8
    const thinOf = (key: number): number => clamp01(thin * 1.4 - key * 0.4)
    const p = [0, 0]

    // A survivor's move from (x, y) into the background field, which
    // slides with scroll. Writes the position to p; returns the alpha.
    const toField = (x: number, y: number, a: number, fu: number, fv: number, t: number): number => {
      const fx = fu * width
      const fy = (((fv * height - scroll) % height) + height) % height
      const e = easeOut(t)
      p[0] = x + (fx - x) * e
      p[1] = y + (fy - y) * e
      return a + (FIELD_ALPHA - a) * t
    }

    // Position along hero point i's curve to its spot, which may be moving
    const along = (i: number, e: number): void => {
      const c = target[i]
      const ex = px(ux[c])
      const ey = py(uy[c])
      const cx = (sx[i] + ex) / 2 - (ey - sy[i]) * bend[i]
      const cy = (sy[i] + ey) / 2 + (ex - sx[i]) * bend[i]
      const k = 1 - e
      p[0] = k * k * sx[i] + 2 * e * k * cx + e * e * ex
      p[1] = k * k * sy[i] + 2 * e * k * cy + e * e * ey
    }

    const scan = reduced ? 1 : clamp01((resolve - SCAN_START) / (SCAN_END - SCAN_START))

    // Image-like scenes sit in a hairline square that draws with the scan
    if (s.framed) {
      const a = scan * (1 - clamp01(thin * 2))
      if (a > 0.02) {
        g.globalAlpha = a
        g.strokeStyle = hairline
        g.lineWidth = 1
        g.strokeRect(
          Math.round(box.x) - 0.5,
          Math.round(box.y + lift) - 0.5,
          Math.round(box.size) + 1,
          Math.round(box.size) + 1,
        )
      }
    }

    // Scene points not carried by a hero point: context in gray, and any
    // spare structure in accent, each fading in by settle order
    for (let i = 0; i < s.n; i++) {
      if (owned[i]) continue
      const isAccent = s.kind[i] === ACCENT
      let appear: number
      if (reduced) appear = 1
      else if (isAccent) appear = easeOut(clamp01((resolve - (0.12 + s.order[i] * 0.36 + FLIGHT * 0.8)) / 0.12))
      else appear = easeOut(clamp01((scan - s.order[i] * 0.85) / 0.15))
      const depth = 0.35 + 0.65 * ub[i]
      let a = appear * depth * (isAccent ? 0.95 : s.contextAlpha)
      let x = px(ux[i])
      let y = py(uy[i])
      let acc = isAccent
      if (thin > 0) {
        const t = thinOf(sceneKey[i])
        if (sceneKey[i] < share) {
          a = toField(x, y, a, sceneField[i * 2], sceneField[i * 2 + 1], t)
          x = p[0]
          y = p[1]
          if (t > 0.5) acc = false
        } else {
          a *= 1 - t
        }
      }
      if (a < 0.02) continue
      g.globalAlpha = a
      g.fillStyle = acc ? accent : gray
      g.fillRect(x - dot / 2, y - dot / 2, dot, dot)
    }

    // Trails behind hero points in flight, one batched stroke
    if (!reduced && thin < 1 && h > 0) {
      g.strokeStyle = gray
      g.lineWidth = 1
      g.globalAlpha = 0.16 * (1 - thin)
      g.beginPath()
      for (let i = 0; i < h; i++) {
        const u = clamp01((resolve - delay[i]) / FLIGHT)
        if (u <= 0 || u >= 0.999) continue
        along(i, easeOutBack(Math.max(0, u - TRAIL)))
        g.moveTo(p[0], p[1])
        along(i, easeOutBack(u))
        g.lineTo(p[0], p[1])
      }
      g.stroke()
    }

    // Hero points: as the hero drew them, gray in flight, accent once settled
    for (let i = 0; i < h; i++) {
      const u = clamp01((resolve - delay[i]) / FLIGHT)
      let x: number
      let y: number
      let a: number
      let acc: boolean
      let size = dot
      if (u <= 0) {
        x = sx[i]
        y = sy[i]
        a = alpha0[i] * handoff
        acc = hot[i] === 1
        size = 1.6
      } else if (u < 0.999) {
        along(i, easeOutBack(u))
        x = p[0]
        y = p[1]
        a = 0.75
        acc = false
        size = 1.6
      } else {
        x = px(ux[target[i]])
        y = py(uy[target[i]])
        a = 0.95 * (0.35 + 0.65 * ub[target[i]])
        acc = true
      }
      if (thin > 0) {
        const t = thinOf(heroKey[i])
        if (heroKey[i] < share) {
          a = toField(x, y, a, heroField[i * 2], heroField[i * 2 + 1], t)
          x = p[0]
          y = p[1]
          if (t > 0.5) acc = false
          size += (1.5 - size) * t
        } else {
          a *= 1 - t
        }
      }
      if (a < 0.02) continue
      g.globalAlpha = a
      g.fillStyle = acc ? accent : gray
      g.fillRect(x - size / 2, y - size / 2, size, size)
    }

    // A marker ring, once the scene has formed
    const ring = s.ring?.(time)
    const ringA = ring ? ring.alpha * clamp01((resolve - 0.85) / 0.15) * (1 - clamp01(thin * 3)) : 0
    if (ring && ringA > 0.02) {
      g.globalAlpha = ringA
      g.strokeStyle = accent
      g.lineWidth = 1
      g.beginPath()
      g.arc(px(ring.u), py(ring.v), Math.max(4, box.size * 0.012), 0, Math.PI * 2)
      g.stroke()
    }
    g.globalAlpha = 1
  }

  function request(): void {
    if (!pending && !looping) pending = requestAnimationFrame(draw)
  }

  // Moving scenes run a loop only while they are forming or formed on screen
  function frame(now: number): void {
    if (!looping) return
    time += Math.min(now - last, 50) / 1000
    last = now
    draw()
    raf = requestAnimationFrame(frame)
  }

  function sync(): void {
    const should = !reduced && !document.hidden && !!scene?.animated && !!source && resolve > 0 && thin < 1
    if (should && !looping) {
      cancelAnimationFrame(pending)
      pending = 0
      looping = true
      last = performance.now()
      raf = requestAnimationFrame(frame)
    } else if (!should && looping) {
      looping = false
      cancelAnimationFrame(raf)
      request()
    } else {
      request()
    }
  }

  const ro = new ResizeObserver(() => {
    resize()
    request()
  })
  ro.observe(canvas)

  // The scene follows its anchor, and the field slides, with scroll
  const onScroll = (): void => {
    if ((resolve > 0 || thin > 0) && !reduced) request()
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  const onVisibility = (): void => sync()
  document.addEventListener('visibilitychange', onVisibility)

  // Reduced motion: the final, sparse field from the start
  if (reduced) {
    scene = getScene('flood')
    resolve = 1
    thin = 1
  }

  resize()
  request()

  return {
    begin(snap, name) {
      if (reduced) return
      source = snap
      scene = getScene(name)
      time = 0
      assign()
      sync()
    },
    end() {
      if (reduced) return
      source = null
      sync()
    },
    setAnchor(el) {
      anchor = el
      request()
    },
    setResolve(v) {
      if (reduced) return
      resolve = clamp01(v)
      sync()
    },
    setThin(v) {
      if (reduced) return
      thin = clamp01(v)
      sync()
    },
    destroy() {
      looping = false
      cancelAnimationFrame(raf)
      cancelAnimationFrame(pending)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
