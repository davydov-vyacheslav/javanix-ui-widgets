import { useState, useSyncExternalStore } from 'react'

export interface UseSidebarCollapsedOptions {
  /** `localStorage` key under which the choice is kept; use one per app, for example `rwx.sidebar`. */
  storageKey: string
  /** CSS length from which the sidebar starts expanded; below it, a rail. Default `80rem` (1280px). */
  breakpoint?: string
}

function storedChoice(key: string): boolean | undefined {
  try {
    const value = localStorage.getItem(key)
    return value === 'rail' ? true : value === 'expanded' ? false : undefined
  } catch {
    return undefined
  }
}

/**
 * Collapsed state for `AppShell`'s `sidebarCollapsible`: follows the window width until the user toggles it, then the
 * choice wins at every width. The choice is kept per device in `localStorage` (`rail` or `expanded`); when storage
 * fails it lives in memory for the session. Returns `[collapsed, setCollapsed]`.
 */
export function useSidebarCollapsed({
  storageKey,
  breakpoint = '80rem',
}: UseSidebarCollapsedOptions): [boolean, (collapsed: boolean) => void] {
  const query = `(min-width: ${breakpoint})`
  const roomy = useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', notify)
      return () => list.removeEventListener('change', notify)
    },
    () => window.matchMedia(query).matches,
  )
  const [choice, setChoice] = useState(() => storedChoice(storageKey))
  const choose = (collapsed: boolean) => {
    setChoice(collapsed)
    try {
      localStorage.setItem(storageKey, collapsed ? 'rail' : 'expanded')
    } catch {
      // storage blocked: the choice stays in memory
    }
  }
  return [choice ?? !roomy, choose]
}
