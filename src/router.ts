/*
  A tiny hash router. GitHub Pages serves one file, so pages live in
  the hash: #/ is the landing page, #/explore the carousel, and each
  section has its own page, so links can be shared and the back button
  works.
*/

import { useEffect, useState } from 'react'

export const SECTIONS = ['about', 'projects', 'experience', 'skills', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]
export type Route = 'landing' | 'explore' | SectionId

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '').replace(/\/$/, '')
  if (path === 'explore') return 'explore'
  if ((SECTIONS as readonly string[]).includes(path)) return path as SectionId
  return 'landing'
}

export function hrefFor(route: Route): string {
  return route === 'landing' ? '#/' : `#/${route}`
}

export function navigate(route: Route): void {
  const next = hrefFor(route)
  if (window.location.hash !== next) window.location.hash = next
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseRoute(window.location.hash))
  useEffect(() => {
    const onHash = (): void => setRoute(parseRoute(window.location.hash))
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  return route
}
