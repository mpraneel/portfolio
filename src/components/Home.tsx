import { useEffect, useRef, useState } from 'react'
import Hero, { type HeroHandle } from './Hero'
import Explore from './Explore'
import type { Field } from '../scene/field'
import type { SceneName } from '../scene/scenes'
import { navigate } from '../router'
import './home.css'

/*
  The home page: two views on one fixed stage, with no scrolling.
  The landing shows the hero; entering (the arrow, a scroll or swipe
  down, or the down arrow key) runs the hyperspeed warp into the
  carousel, where five blocks lead to the sections. Scrolling back up
  returns to the landing.
*/

/* Inputs are ignored for this long after a view change */
const SETTLE_MS = 1400
/* A scroll gesture has to travel this far to count */
const WHEEL_THRESHOLD = 40
const SWIPE_THRESHOLD = 50

interface Props {
  field: Field | null
  view: 'landing' | 'explore'
}

export default function Home({ field, view }: Props) {
  const hero = useRef<HeroHandle>(null)
  const [scene, setScene] = useState<SceneName | null>(null)
  const [leaving, setLeaving] = useState(false)
  const busyUntil = useRef(0)
  const warping = useRef(false)
  const prevView = useRef<'landing' | 'explore' | null>(null)

  // Captions follow the scene on show
  useEffect(() => (field ? field.onScene(setScene) : undefined), [field])

  // React to the view: the warp drives its own way in; anything else
  // (a direct link, the back button, a return from a section) arrives here
  useEffect(() => {
    if (!field) return
    const from = prevView.current
    prevView.current = view
    if (view === 'explore') {
      hero.current?.pause()
      if (!warping.current) field.carousel()
      warping.current = false
    } else {
      setLeaving(false)
      if (from === 'explore') {
        field.idle()
        hero.current?.resume()
      }
    }
  }, [view, field])

  const enter = (): void => {
    if (!field || view !== 'landing' || performance.now() < busyUntil.current) return
    busyUntil.current = performance.now() + SETTLE_MS
    setLeaving(true)
    const snap = hero.current?.snapshot() ?? null
    hero.current?.pause()
    warping.current = true
    field.warp(snap, () => navigate('explore'))
  }

  const back = (): void => {
    if (view !== 'explore' || performance.now() < busyUntil.current) return
    busyUntil.current = performance.now() + SETTLE_MS
    navigate('landing')
  }

  // Scroll, swipe, and keys move between the two views
  const enterRef = useRef(enter)
  const backRef = useRef(back)
  enterRef.current = enter
  backRef.current = back
  useEffect(() => {
    let wheel = 0
    let wheelTimer = 0
    let touchY: number | null = null
    const onWheel = (e: WheelEvent): void => {
      wheel += e.deltaY
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => (wheel = 0), 200)
      if (wheel > WHEEL_THRESHOLD) {
        wheel = 0
        enterRef.current()
      } else if (wheel < -WHEEL_THRESHOLD) {
        wheel = 0
        backRef.current()
      }
    }
    const onTouchStart = (e: TouchEvent): void => {
      touchY = e.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (e: TouchEvent): void => {
      if (touchY === null) return
      const dy = touchY - (e.changedTouches[0]?.clientY ?? touchY)
      touchY = null
      if (dy > SWIPE_THRESHOLD) enterRef.current()
      else if (dy < -SWIPE_THRESHOLD) backRef.current()
    }
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') enterRef.current()
      else if (e.key === 'ArrowUp' || e.key === 'PageUp') backRef.current()
    }
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(wheelTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  const heroClass = view === 'explore' ? 'is-hidden' : leaving ? 'is-leaving' : ''

  return (
    <main className="home">
      <div className={`home__hero ${heroClass}`}>
        <Hero ref={hero} onEnter={enter} />
      </div>
      <Explore scene={scene} visible={view === 'explore'} />
    </main>
  )
}
