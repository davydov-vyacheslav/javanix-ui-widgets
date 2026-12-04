import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar, initials } from './Avatar'

describe('initials', () => {
  it('takes the first letter by default and two on request, upper case', () => {
    expect(initials('ada lovelace')).toBe('A')
    expect(initials('ada lovelace', 2)).toBe('AL')
    expect(initials('Ada', 2)).toBe('AD')
    expect(initials('  ', 2)).toBe('?')
    expect(initials('')).toBe('?')
  })

  it('does not split a character made of two code units', () => {
    expect(initials('Ǆenan')).toBe('Ǆ')
    expect(initials('😀 smile', 1)).toBe('😀')
  })
})

describe('Avatar', () => {
  it('shows the picture when there is a url', () => {
    const { container } = render(<Avatar name="Ada" url="https://x.test/a.png" />)
    const img = container.querySelector('img')
    expect(img?.getAttribute('src')).toBe('https://x.test/a.png')
    expect(img?.getAttribute('alt')).toBe('')
    expect(img?.getAttribute('referrerpolicy')).toBe('no-referrer')
  })

  it('falls back to the letter tile with no url and when the picture fails to load', () => {
    const { container, rerender } = render(<Avatar name="Ada Lovelace" />)
    expect(screen.getByTestId('avatar-initials').textContent).toBe('A')
    rerender(<Avatar name="Ada Lovelace" url="https://x.test/a.png" letters={2} />)
    fireEvent.error(container.querySelector('img')!)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByTestId('avatar-initials').textContent).toBe('AL')
  })

  it('tries a new url after a failed one', () => {
    const { container, rerender } = render(<Avatar name="Ada" url="https://x.test/a.png" />)
    fireEvent.error(container.querySelector('img')!)
    rerender(<Avatar name="Ada" url="https://x.test/b.png" />)
    expect(container.querySelector('img')?.getAttribute('src')).toBe('https://x.test/b.png')
  })

  it('takes a size', () => {
    render(<Avatar name="Ada" size={40} />)
    expect(screen.getByTestId('avatar-initials').getAttribute('style')).toContain('width: 40px')
  })
})
