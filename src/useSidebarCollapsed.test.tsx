import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { useSidebarCollapsed, type UseSidebarCollapsedOptions } from './useSidebarCollapsed'
import { setWide } from './test/viewport'

function Probe(options: UseSidebarCollapsedOptions) {
  const [collapsed, setCollapsed] = useSidebarCollapsed(options)
  return (
    <button type="button" onClick={() => setCollapsed(!collapsed)}>
      {collapsed ? 'rail' : 'expanded'}
    </button>
  )
}

describe('useSidebarCollapsed', () => {
  it('follows the width until the user chooses: rail when narrow, expanded when wide', () => {
    const { unmount } = render(<Probe storageKey="t.sidebar" />)
    expect(screen.getByRole('button').textContent).toBe('rail')
    unmount()
    setWide(true)
    render(<Probe storageKey="t.sidebar" />)
    expect(screen.getByRole('button').textContent).toBe('expanded')
    setWide(false)
  })

  it('persists the choice under the given key and restores it, at any width', () => {
    const first = render(<Probe storageKey="t.sidebar" />)
    fireEvent.click(screen.getByRole('button'))
    expect(screen.getByRole('button').textContent).toBe('expanded')
    expect(localStorage.getItem('t.sidebar')).toBe('expanded')
    first.unmount()
    render(<Probe storageKey="t.sidebar" />)
    expect(screen.getByRole('button').textContent).toBe('expanded')
  })

  it('keeps keys apart', () => {
    localStorage.setItem('a.sidebar', 'expanded')
    render(<Probe storageKey="b.sidebar" />)
    expect(screen.getByRole('button').textContent).toBe('rail')
  })

  it('uses the given breakpoint in the media query', () => {
    const queries: string[] = []
    window.matchMedia = ((query: string) => {
      queries.push(query)
      return { matches: false, media: query, addEventListener: () => {}, removeEventListener: () => {} }
    }) as unknown as typeof window.matchMedia
    render(<Probe storageKey="t.sidebar" breakpoint="64rem" />)
    expect(queries).toContain('(min-width: 64rem)')
  })

  it('works when storage throws: the choice lives in memory', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const set = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    render(<Probe storageKey="t.sidebar" />)
    expect(screen.getByRole('button').textContent).toBe('rail')
    act(() => {
      fireEvent.click(screen.getByRole('button'))
    })
    expect(screen.getByRole('button').textContent).toBe('expanded')
    get.mockRestore()
    set.mockRestore()
  })
})
