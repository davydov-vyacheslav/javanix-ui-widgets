import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Link, isPlainLeftClick } from './Link'

describe('Link', () => {
  it('is a real anchor with the path as its href', () => {
    render(
      <Link to="/projects/1" onNavigate={() => {}} className="c">
        Open
      </Link>,
    )
    const a = screen.getByRole('link', { name: 'Open' })
    expect(a.getAttribute('href')).toBe('/projects/1')
    expect(a.className).toBe('c')
  })

  it('goes through the router on a plain click and cancels the page load', () => {
    const onNavigate = vi.fn()
    render(
      <Link to="/p" onNavigate={onNavigate}>
        Open
      </Link>,
    )
    const notPrevented = fireEvent.click(screen.getByRole('link'), { button: 0 })
    expect(onNavigate).toHaveBeenCalledWith('/p')
    expect(notPrevented).toBe(false)
  })

  it.each([{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { button: 1 }])(
    'leaves a click with %o to the browser',
    (init) => {
      const onNavigate = vi.fn()
      render(
        <Link to="/p" onNavigate={onNavigate}>
          Open
        </Link>,
      )
      const notPrevented = fireEvent.click(screen.getByRole('link'), init)
      expect(onNavigate).not.toHaveBeenCalled()
      expect(notPrevented).toBe(true)
    },
  )

  it('passes other anchor attributes through', () => {
    render(
      <Link to="/p" onNavigate={() => {}} aria-current="page" target="_blank">
        Open
      </Link>,
    )
    expect(screen.getByRole('link').getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link').getAttribute('target')).toBe('_blank')
  })
})

describe('isPlainLeftClick', () => {
  it('is true only for the primary button with no modifier', () => {
    expect(isPlainLeftClick({ button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false })).toBe(true)
    expect(isPlainLeftClick({ button: 2, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false })).toBe(false)
  })
})
