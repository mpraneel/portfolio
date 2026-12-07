/*
  Motion core: one easing curve, Lenis smooth scrolling driven by the
  GSAP ticker, and ScrollTrigger kept in sync with it. Everything that
  moves on the page reads its timing from here.
*/

import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger, SplitText)

/* The one curve. GSAP's expo.out matches --ease, cubic-bezier(0.16, 1, 0.3, 1) */
export const EASE = 'expo.out'
export const easeOut = (t: number): number => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t))

export const REVEAL_DISTANCE = 12
export const REVEAL_STAGGER = 0.06

export const reducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

export function getLenis(): Lenis | null {
  return lenis
}

/* Starts smooth scrolling unless the visitor prefers reduced motion. */
export function startSmoothScroll(): () => void {
  if (reducedMotion()) return () => undefined

  lenis = new Lenis({
    duration: 1.1,
    easing: easeOut,
    smoothWheel: true,
  })
  lenis.on('scroll', ScrollTrigger.update)
  const tick = (time: number): void => lenis?.raf(time * 1000)
  gsap.ticker.add(tick)
  gsap.ticker.lagSmoothing(0)

  return () => {
    gsap.ticker.remove(tick)
    lenis?.destroy()
    lenis = null
  }
}

/* True while a nav link is scrolling the page, so scroll catches
   along the way (see Hero) let it through */
let navigating = false
let navTimer = 0

export function isNavigating(): boolean {
  return navigating
}

/* Scroll to an in-page anchor, through Lenis when it is running. */
export function scrollToHash(hash: string): void {
  const target = document.querySelector<HTMLElement>(hash)
  if (!target) return
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 56
  if (lenis) {
    navigating = true
    window.clearTimeout(navTimer)
    const done = (): void => {
      navigating = false
    }
    // Backstop in case the scroll is interrupted and never completes
    navTimer = window.setTimeout(done, 2500)
    // Lenis already honors scroll-padding-top (the nav height)
    // force: a nav click still goes through while the hero landing holds
    lenis.scrollTo(hash === '#top' ? 0 : target, { onComplete: done, force: true })
  } else {
    const y = hash === '#top' ? 0 : target.getBoundingClientRect().top + window.scrollY - navH
    window.scrollTo({ top: y })
  }
  history.replaceState(null, '', hash)
}

/*
  Line reveals. Every element marked data-reveal is split into lines
  that rise a short distance and fade in, staggered by line. Progress
  is scrubbed to scroll position, so scrolling back plays it in
  reverse. Returns a cleanup that restores the original markup.
*/
export function setupReveals(root: ParentNode = document): () => void {
  if (reducedMotion()) return () => undefined

  const splits: SplitText[] = []
  const els = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'))

  for (const el of els) {
    const split = SplitText.create(el, {
      type: 'lines',
      linesClass: 'reveal-line',
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.lines, {
          y: REVEAL_DISTANCE,
          opacity: 0,
          ease: EASE,
          stagger: REVEAL_STAGGER,
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'top 62%',
            scrub: 0.5,
          },
        })
      },
    })
    splits.push(split)
  }

  // Blocks that should not be split (lists, inline runs) move as one
  const tweens: gsap.core.Tween[] = []
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-reveal-block]'))) {
    tweens.push(
      gsap.from(el, {
        y: REVEAL_DISTANCE,
        opacity: 0,
        ease: EASE,
        scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 62%', scrub: 0.5 },
      }),
    )
  }

  return () => {
    for (const s of splits) s.revert()
    for (const t of tweens) {
      t.scrollTrigger?.kill()
      t.revert()
    }
  }
}

export { gsap, ScrollTrigger }
