import { useSyncExternalStore } from 'react'

// Tailwind `md`, the breakpoint the sibling apps switch from the phone pattern to the desktop one at.
const WIDE = '(min-width: 768px)'
const subscribeWide = (notify: () => void) => {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', notify)
  return () => query.removeEventListener('change', notify)
}

/** From `md` up the shell shows a permanent sidebar; below it, a drawer. One navigation in the DOM at a time. */
export function useWide(): boolean {
  return useSyncExternalStore(subscribeWide, () => window.matchMedia(WIDE).matches)
}
