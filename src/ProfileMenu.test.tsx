import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ProfileMenu, type ProfileLink } from './ProfileMenu'

const user = { name: 'Ada Lovelace' }
const trigger = () => screen.getByRole('button', { name: 'Account: Ada Lovelace' })
const renderMenu = (props: Partial<Parameters<typeof ProfileMenu>[0]> = {}) => {
  const onLogout = vi.fn()
  render(<ProfileMenu user={user} onLogout={onLogout} {...props} />)
  return { onLogout }
}

afterEach(() => vi.unstubAllGlobals())

describe('ProfileMenu', () => {
  it('is a closed menu button until pressed', () => {
    renderMenu()
    expect(trigger().getAttribute('aria-haspopup')).toBe('menu')
    expect(trigger().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('opens with who is signed in and focuses the first item', () => {
    renderMenu()
    fireEvent.click(trigger())
    expect(trigger().getAttribute('aria-expanded')).toBe('true')
    const menu = screen.getByRole('menu', { name: 'Account' })
    expect(menu.id).toBe(trigger().getAttribute('aria-controls'))
    expect(screen.getByText('Signed in as')).toBeTruthy()
    expect(screen.getAllByText('Ada Lovelace').length).toBeGreaterThan(0)
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Sign out' }))
  })

  it('calls onLogout once and closes', () => {
    const { onLogout } = renderMenu()
    fireEvent.click(trigger())
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(onLogout).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('renders extra entries before sign out: links as anchors, the rest as buttons', () => {
    const onSelect = vi.fn()
    const links: ProfileLink[] = [
      { id: 'settings', label: 'Settings', href: '/settings' },
      { id: 'help', label: 'Help', onSelect },
    ]
    renderMenu({ links })
    fireEvent.click(trigger())
    const items = screen.getAllByRole('menuitem')
    expect(items.map((i) => i.textContent)).toEqual(['Settings', 'Help', 'Sign out'])
    expect(items[0]?.getAttribute('href')).toBe('/settings')
    expect(screen.getByRole('separator')).toBeTruthy()
    fireEvent.click(items[1] as HTMLElement)
    expect(onSelect).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('opens from the keyboard: ArrowDown to the first item, ArrowUp to the last', () => {
    renderMenu({ links: [{ id: 'a', label: 'First', href: '/a' }] })
    fireEvent.keyDown(trigger(), { key: 'ArrowDown' })
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'First' }))
    fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' })
    fireEvent.keyDown(trigger(), { key: 'ArrowUp' })
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Sign out' }))
  })

  it('walks the items with the arrow keys, Home and End, wrapping around', () => {
    renderMenu({ links: [{ id: 'a', label: 'First', href: '/a' }] })
    fireEvent.click(trigger())
    const first = screen.getByRole('menuitem', { name: 'First' })
    const last = screen.getByRole('menuitem', { name: 'Sign out' })
    fireEvent.keyDown(first, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(last)
    fireEvent.keyDown(last, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(last)
    fireEvent.keyDown(last, { key: 'Home' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'End' })
    expect(document.activeElement).toBe(last)
  })

  it('closes on Escape and returns focus to the button', () => {
    renderMenu()
    fireEvent.click(trigger())
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Sign out' }), { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('closes on Tab, leaving focus on the button so Tab continues from there', () => {
    renderMenu()
    fireEvent.click(trigger())
    fireEvent.keyDown(screen.getByRole('menuitem', { name: 'Sign out' }), { key: 'Tab' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(trigger())
  })

  it('closes on a press outside', () => {
    renderMenu()
    fireEvent.click(trigger())
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('shows the avatar image when there is one, an initial otherwise, and never fetches anything', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const { container, unmount } = render(
      <ProfileMenu user={{ name: 'Ada', avatarUrl: 'https://img.example.com/a.png' }} onLogout={() => {}} />,
    )
    expect(container.querySelector('img.pw-avatar')?.getAttribute('src')).toBe('https://img.example.com/a.png')
    unmount()
    const second = render(<ProfileMenu user={{ name: 'ada' }} onLogout={() => {}} />)
    expect(second.container.querySelector('.pw-avatar--letter')?.textContent).toBe('A')
    fireEvent.click(screen.getByRole('button', { name: 'Account: ada' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Sign out' }))
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('takes its labels from the labels prop', () => {
    renderMenu({ labels: { signOut: 'Выйти', account: 'Аккаунт', signedInAs: 'Вы вошли как' } })
    fireEvent.click(screen.getByRole('button', { name: 'Аккаунт: Ada Lovelace' }))
    expect(screen.getByRole('menuitem', { name: 'Выйти' })).toBeTruthy()
    expect(screen.getByText('Вы вошли как')).toBeTruthy()
  })
})
