import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { SideNav, type NavItem } from './SideNav'

const items: NavItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  {
    id: 'media',
    label: 'Media',
    children: [
      { id: 'books', label: 'Books', href: '/books' },
      { id: 'movies', label: 'Movies', href: '/movies' },
    ],
  },
  { id: 'settings', label: 'Settings' },
]
const group = () => screen.getByRole('button', { name: 'Media' })

describe('SideNav active item', () => {
  it('marks only the active leaf with aria-current="page"', () => {
    render(<SideNav items={items} activeId="home" />)
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'Settings' }).getAttribute('aria-current')).toBeNull()
    expect(group().getAttribute('aria-current')).toBeNull()
  })

  it('opens the group that holds the active item', () => {
    render(<SideNav items={items} activeId="movies" />)
    expect(group().getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Movies' }).getAttribute('aria-current')).toBe('page')
  })

  it('opens the group of a newly active item even after the user collapsed it', () => {
    const { rerender } = render(<SideNav items={items} activeId="books" />)
    fireEvent.click(group()) // user collapses
    expect(group().getAttribute('aria-expanded')).toBe('false')
    rerender(<SideNav items={items} activeId="movies" />)
    expect(group().getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Movies' }).getAttribute('aria-current')).toBe('page')
  })

  it('has a navigation landmark named by the labels prop', () => {
    render(<SideNav items={items} labels={{ navigation: 'Навигация' }} />)
    expect(screen.getByRole('navigation', { name: 'Навигация' })).toBeTruthy()
  })
})

describe('SideNav groups', () => {
  it('starts collapsed, hides the children from assistive tech, and toggles', () => {
    render(<SideNav items={items} activeId="home" />)
    expect(group().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('link', { name: 'Books' })).toBeNull()
    fireEvent.click(group())
    expect(group().getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Books' })).toBeTruthy()
    fireEvent.click(group())
    expect(group().getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('link', { name: 'Books' })).toBeNull()
  })

  it('points aria-controls at the element that holds the children', () => {
    render(<SideNav items={items} />)
    const panel = document.getElementById(group().getAttribute('aria-controls') ?? '')
    expect(panel?.querySelectorAll('a').length).toBe(2)
  })

  it('opens the groups listed in defaultExpandedIds', () => {
    render(<SideNav items={items} defaultExpandedIds={['media']} />)
    expect(group().getAttribute('aria-expanded')).toBe('true')
  })
})

describe('SideNav navigation', () => {
  it('reports a link activation and lets the caller prevent the browser navigation', () => {
    const onNavigate = vi.fn((_item: NavItem, event: { preventDefault: () => void }) => event.preventDefault())
    render(<SideNav items={items} onNavigate={onNavigate} defaultExpandedIds={['media']} />)
    const notPrevented = fireEvent.click(screen.getByRole('link', { name: 'Books' }))
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0]?.[0]).toMatchObject({ id: 'books', href: '/books' })
    expect(notPrevented).toBe(false)
  })

  it('reports a button leaf but not a group header', () => {
    const onNavigate = vi.fn()
    render(<SideNav items={items} onNavigate={onNavigate} />)
    fireEvent.click(group())
    expect(onNavigate).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0]?.[0]).toMatchObject({ id: 'settings' })
  })
})

describe('SideNav badges', () => {
  const marked: NavItem[] = [
    {
      id: 'g',
      label: 'Group',
      badge: true,
      children: [
        { id: 'a', label: 'Alpha', href: '/a', badge: 12, badgeLabel: '12 expired' },
        { id: 'b', label: 'Beta', href: '/b', badge: 0 },
        { id: 'c', label: 'Gamma', href: '/c', badge: 150 },
      ],
    },
  ]

  it('shows a count pill after the label, 99+ above 99, nothing at zero, a plain dot on the group', () => {
    const { container } = render(<SideNav items={marked} defaultExpandedIds={['g']} />)
    const pills = [...container.querySelectorAll('.pw-nav-badge')].map((x) => x.textContent)
    expect(pills).toEqual(['12', '99+'])
    expect(container.querySelectorAll('.pw-nav-dot')).toHaveLength(1)
    expect(container.querySelector('a[href="/b"] .pw-nav-badge')).toBeNull()
  })

  it('adds the spoken text to the accessible name only', () => {
    render(<SideNav items={marked} defaultExpandedIds={['g']} />)
    expect(screen.getByRole('link', { name: 'Alpha 12 expired' })).toBeTruthy()
  })
})
