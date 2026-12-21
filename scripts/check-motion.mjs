import assert from 'node:assert/strict'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

// Exercise the actual renderer without a browser or an animation clock.
const temporary = await mkdtemp(join(tmpdir(), 'portfolio-motion-'))
const originalRandom = Math.random
try {
  // Make convergence frames reproducible while exercising the real simulation.
  let seed = 7
  Math.random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const css = await readFile('src/styles/tokens.css', 'utf8')
  const token = (name) => css.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim() ?? ''
  await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    build: {
      ssr: 'src/hero/render.ts',
      outDir: temporary,
      rollupOptions: { output: { entryFileNames: 'render.mjs' } },
    },
  })
  const { startHero } = await import(pathToFileURL(resolve(temporary, 'render.mjs')).href)
  const document = new EventTarget()
  document.hidden = false
  document.documentElement = {}
  const media = new EventTarget()
  media.matches = false
  const frames = new Map()
  let id = 0
  let observer
  let observerDisconnected = false
  let draws = 0
  const paintedColors = new Set()
  Object.assign(globalThis, {
    document,
    window: { matchMedia: () => media, devicePixelRatio: 1 },
    getComputedStyle: () => ({ getPropertyValue: token }),
    requestAnimationFrame: (callback) => { frames.set(++id, callback); return id },
    cancelAnimationFrame: (key) => frames.delete(key),
    ResizeObserver: class { observe() {} disconnect() {} },
    IntersectionObserver: class {
      constructor(callback) { observer = callback }
      observe() {}
      disconnect() { observerDisconnected = true }
    },
  })
  const canvas = new EventTarget()
  Object.assign(canvas, {
    getContext: () => new Proxy({}, {
      get: (target, key) => key === 'clearRect' ? () => draws++
        : key === 'fill' ? () => paintedColors.add(target.fillStyle)
        : () => {},
    }),
    getBoundingClientRect: () => ({ width: 1280, height: 720, left: 0, top: 0 }),
    closest: () => null,
    classList: { add() {}, remove() {} },
  })
  const controls = startHero(canvas)
  assert.equal(frames.size, 0, 'Do not animate until the hero is visible')
  observer([{ isIntersecting: true }])
  assert.equal(frames.size, 1)
  const [frameId, frame] = frames.entries().next().value
  frames.delete(frameId)
  frame(performance.now() + 16)
  assert.equal(frames.size, 1, 'A running renderer schedules exactly one next frame')
  let now = performance.now() + 16
  for (let i = 0; i < 160; i++) {
    const [key, callback] = frames.entries().next().value
    frames.delete(key)
    now += 50
    callback(now)
  }
  const asRgb = (hex) => `rgb(${hex.slice(1).match(/../g).map((n) => parseInt(n, 16)).join(', ')})`
  const far = asRgb(token('--pt-far'))
  const near = asRgb(token('--pt-src'))
  const locked = token('--pt-locked')
  assert(
    [...paintedColors].some((color) => color?.startsWith('rgb(') && color !== far && color !== near),
    'Converging points must paint intermediate residual-gradient colors',
  )
  assert(paintedColors.has(near), 'The converging cloud reaches its near-aligned shade')
  assert(paintedColors.has(locked), 'Aligned points light up in the locked color')
  assert.notEqual(asRgb(locked), near, 'Locked points must remain distinct from converging points')
  controls.setPaused(true)
  assert.equal(frames.size, 0, 'Pause cancels the animation')
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 0, 'Visibility changes must not override an explicit pause')
  controls.setPaused(false)
  assert.equal(frames.size, 1)
  document.hidden = true
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 0, 'Hidden tabs do not animate')
  document.hidden = false
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 1)
  observer([{ isIntersecting: false }])
  assert.equal(frames.size, 0, 'Offscreen heroes do not animate')
  observer([{ isIntersecting: true }])
  media.matches = true
  media.dispatchEvent(new Event('change'))
  assert.equal(frames.size, 0, 'Live reduced-motion changes stop the renderer')
  controls.setPaused(true)
  controls.setPaused(false)
  assert.equal(frames.size, 0, 'The resume button cannot override reduced motion')
  assert(draws > 0, 'Reduced motion still paints a settled illustration')
  controls.destroy()
  assert(observerDisconnected)
  media.matches = false
  media.dispatchEvent(new Event('change'))
  document.dispatchEvent(new Event('visibilitychange'))
  assert.equal(frames.size, 0, 'Unmount removes animation listeners')
  media.matches = true
  const reducedControls = startHero(canvas)
  observer([{ isIntersecting: true }])
  assert.equal(frames.size, 0, 'Reduced motion on initial load never starts a loop')
  reducedControls.destroy()
  console.log('Motion verified: alignment gradient, locked highlight, pause/resume, offscreen, hidden tabs, reduced motion, and cleanup.')
} finally {
  Math.random = originalRandom
  await rm(temporary, { recursive: true, force: true })
}
