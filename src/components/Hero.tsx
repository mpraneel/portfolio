import { useEffect, useRef, useState } from 'react'
import { startHero, type HeroTap } from '../hero/render'
import { HANDOFF, type Field } from '../scene/field'
import { pickScene, type SceneName } from '../scene/scenes'
import { EASE, REVEAL_DISTANCE, ScrollTrigger, getLenis, gsap, isNavigating, reducedMotion } from '../motion/motion'
import './hero.css'

/*
  The hero, and its exit. The ICP scene itself lives in src/hero and is
  untouched; this component pins the hero for about one viewport of
  scroll, fades the copy, freezes the scene, and hands its exact points
  to the page field, which settles them into a scene picked at random
  each time: the Earth, a flood map, a robot arm, a rocket, or a clear
  aligner. The hero loop stays paused while the field has its points,
  and restarts when the visitor scrolls back to the top.
*/

type Key = 'accent' | 'gray' | 'ring'

/* What each scene is, how to read it, and why it is here */
const CAPTIONS: Record<SceneName, { title: string; legend: [Key, string][]; note: string }> = {
  earth: {
    title: 'the earth from orbit, the vantage point of the satellite imagery I work with',
    legend: [
      ['accent', 'land'],
      ['gray', 'ocean'],
      ['ring', 'raleigh, nc'],
    ],
    note: 'land traced from public map data, slowly turning',
  },
  flood: {
    title: "flood mapping from satellite radar, the focus of my research in NC State's GAEC Lab",
    legend: [
      ['accent', 'floodwater'],
      ['gray', 'dry land'],
    ],
    note: 'an illustrative tile drawn as points, one per pixel',
  },
  robot: {
    title: 'a 5-dof robot arm, like the ROS 2 manipulator from my robotics coursework',
    legend: [
      ['accent', 'arm'],
      ['gray', 'reach and planned path'],
    ],
    note: 'forward kinematics, link by link',
  },
  rocket: {
    title: 'a liquid rocket on a hot-fire test stand, like the engine tests I built telemetry for',
    legend: [
      ['accent', 'vehicle'],
      ['gray', 'test stand and exhaust'],
    ],
    note: "NC State's Liquid Rocketry Lab",
  },
  aligner: {
    title: 'a clear aligner, like the 3D-printed devices I built mesh processing for at Align Technology',
    legend: [['accent', 'aligner shell, one pocket per tooth']],
    note: "molded over the teeth, shaped to where they're moving",
  },
}

const PIN_LENGTH = '+=110%'
/* Share of the pin spent resolving; the rest holds the finished tile */
const SNAP_END = 0.8
/* The pin's progress sits a hair above zero at the very top, so the
   handoff uses a small threshold in both directions */
const HANDOFF_AT = 0.003
/* Where a scroll out of the hero lands: the scene formed, its caption in */
const LAND_AT = SNAP_END + 0.1
/* Back above this share of the pin, the landing is armed again */
const REARM_BELOW = 0.3
/* After the scene has caught up, how long to hold before releasing */
const HOLD_MS = 350

export default function Hero({ field }: { field: Field | null }) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const loop = useRef<{ pause: () => void; resume: () => void } | null>(null)
  const tap = useRef<HeroTap>({})
  const [scene, setScene] = useState<SceneName>('flood')

  // Hero loop, with pause and resume for the exit
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let stop: (() => void) | null = startHero(canvas, tap.current)
    loop.current = {
      pause: () => {
        stop?.()
        stop = null
      },
      resume: () => {
        if (!stop) stop = startHero(canvas, tap.current)
      },
    }
    return () => {
      stop?.()
      loop.current = null
    }
  }, [])

  useEffect(() => {
    const section = sectionRef.current
    const about = document.getElementById('about')
    if (!section || !about || !field) return

    let ctxCleanup = (): void => undefined
    const ctx = gsap.context(() => {
      // With reduced motion the field simply shows its final state
      if (reducedMotion()) return

      // Once the pin releases, the tile rides up with the hero, and thins
      // into the sparse field as About comes in
      field.setAnchor(section)
      const thin = { t: 0 }
      gsap.to(thin, {
        t: 1,
        ease: 'none',
        scrollTrigger: { trigger: about, start: 'top 85%', end: 'top 25%', scrub: 0.6 },
        onUpdate: () => {
          field.setThin(thin.t)
          // The caption goes with its tile
          gsap.set('.hero__tile-caption-inner', { opacity: 1 - Math.min(1, thin.t * 2.5) })
        },
      })

      const state = { m: 0 }
      let handedOff = false
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: PIN_LENGTH,
          pin: true,
          scrub: 0.6,
          // Measure the pin before triggers below it that were created earlier
          refreshPriority: 1,
        },
      })

      tl.to(
        '.hero__copy > *',
        { y: -REVEAL_DISTANCE, opacity: 0, ease: EASE, stagger: 0.012, duration: 0.12 },
        0,
      )
        .to('.hero__caption--icp', { opacity: 0, duration: 0.06 }, 0)
        // The field draws the same points over this stretch, so the two cross-fade
        .to('.hero__canvas', { opacity: 0, duration: SNAP_END * HANDOFF }, 0)
        .to(
          state,
          {
            m: 1,
            duration: SNAP_END,
            onUpdate: () => {
              if (state.m > HANDOFF_AT && !handedOff) {
                // Freeze the scene and pass its exact points along
                handedOff = true
                // A different scene each time the visitor scrolls out
                const snapshot = tap.current.snapshot?.() ?? null
                const next = pickScene()
                loop.current?.pause()
                field.begin(snapshot, next)
                setScene(next)
              } else if (state.m <= HANDOFF_AT && handedOff) {
                handedOff = false
                field.end()
                loop.current?.resume()
              }
              field.setResolve(state.m)
            },
          },
          0,
        )
        // Caption once the water has settled, then hold the tile
        .fromTo(
          '.hero__tile-caption',
          { opacity: 0, y: REVEAL_DISTANCE },
          { opacity: 1, y: 0, ease: EASE, duration: 0.1 },
          SNAP_END,
        )
        .to({}, { duration: 1 - SNAP_END - 0.1 })

      /*
        The landing. A scroll down out of the hero, however hard, stops
        on the finished scene instead of flying past it: it eases in to
        the landing point and the page holds still until the scrubbed
        timeline has caught up and the scene has settled, then scrolling
        is released. Nav links and scrolling up pass through untouched.
      */
      const lenis = getLenis()
      const st = tl.scrollTrigger
      if (lenis && st) {
        let armed = true
        let holding = false
        let prevY = lenis.animatedScroll
        let waiter: (() => void) | null = null
        const landY = (): number => st.start + (st.end - st.start) * LAND_AT

        const release = (): void => {
          if (waiter) gsap.ticker.remove(waiter)
          waiter = null
          lenis.start()
          holding = false
        }

        // Hold until the scene (scrubbed with a lag) has fully formed
        const waitForScene = (): void => {
          lenis.stop()
          waiter = () => {
            if (tl.progress() >= LAND_AT - 0.01) {
              if (waiter) gsap.ticker.remove(waiter)
              waiter = null
              gsap.delayedCall(HOLD_MS / 1000, release)
            }
          }
          gsap.ticker.add(waiter)
        }

        const land = (smooth: boolean): void => {
          armed = false
          holding = true
          const y = landY()
          if (smooth) {
            const distance = Math.abs(y - lenis.animatedScroll)
            lenis.scrollTo(y, {
              duration: Math.min(1.2, Math.max(0.45, distance / 900)),
              lock: true,
              force: true,
              onComplete: waitForScene,
            })
          } else {
            // A native scroll (touch momentum, keyboard) already past: stop it here
            lenis.stop()
            lenis.scrollTo(y, { immediate: true, force: true })
            waitForScene()
          }
        }

        const unsubscribe = lenis.on('scroll', () => {
          const y = lenis.animatedScroll
          const target = lenis.targetScroll
          const ly = landY()
          if (y < st.start + (st.end - st.start) * REARM_BELOW) armed = true
          if (armed && !holding && !isNavigating() && y >= st.start - 1) {
            // Heading past the landing point: take over and ease into it
            if (y < ly && target > ly + 1) land(true)
            // Already crossed it in one step: bring it back
            else if (prevY < ly && y >= ly && y > prevY) land(false)
          }
          prevY = y
        })

        ctxCleanup = () => {
          unsubscribe()
          if (waiter) gsap.ticker.remove(waiter)
          gsap.killTweensOf(release)
          if (holding) lenis.start()
        }
      }
    }, section)
    ScrollTrigger.refresh()

    return () => {
      ctxCleanup()
      field.setAnchor(null)
      ctx.revert()
    }
  }, [field])

  return (
    <section className="hero" id="top" ref={sectionRef} data-hero-tilt>
      <canvas ref={canvasRef} className="hero__canvas" aria-hidden="true" />

      <div className="hero__inner wrap">
        <div className="hero__copy">
          <p className="mono">Software Engineer</p>
          <h1 className="hero__name">
            Praneel
            <br />
            Magapu
          </h1>
          <p className="hero__tagline">Building software across systems and intelligence.</p>
          <p className="hero__links">
            <a href="#projects">View projects</a>
            <a href="/Praneel_Magapu_Resume.pdf" target="_blank" rel="noreferrer">
              Resume
            </a>
          </p>
          <p className="hero__stack mono">C++ / Python / Java / AI &amp; ML</p>
        </div>
      </div>

      <div className="hero__foot wrap" aria-hidden="true">
        <p className="hero__caption--icp mono">ICP point cloud registration</p>
      </div>

      {/* Sits under the scene the field draws; hero.css mirrors its placement */}
      <div className="hero__tile-caption">
        <div className="hero__tile-caption-inner">
          <p className="mono">{CAPTIONS[scene].title}</p>
          <p className="hero__legend mono">
            {CAPTIONS[scene].legend.map(([key, label]) => (
              <span key={label} className="hero__legend-item">
                <span className={`hero__key hero__key--${key}`} aria-hidden="true" />
                {label}
              </span>
            ))}
            <span className="hero__legend-note">· {CAPTIONS[scene].note}</span>
          </p>
        </div>
      </div>
    </section>
  )
}
