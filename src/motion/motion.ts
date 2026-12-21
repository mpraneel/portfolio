// Native scrolling preserves browser history and keyboard behavior.
// Only legacy/deep links need positioning after React has mounted.
export function scrollToHash(hash: string): void {
  document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'auto', block: 'start' })
}
