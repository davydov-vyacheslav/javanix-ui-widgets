/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppShell } from './AppShell'
import type { NavItem } from './SideNav'
import { setWide } from './test/viewport'

const nav: NavItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'settings', label: 'Settings', href: '/settings' },
]
// the header's button; the open drawer has a second "Close navigation" button of its own
const menuButton = () => within(screen.getByRole('banner')).getByRole('button', { name: /navigation$/ })
const frame = (container: HTMLElement) => container.querySelector('.pw-frame') as HTMLElement

afterEach(() => {
  setWide(false)
  vi.unstubAllGlobals()
})

describe('AppShell below md (drawer)', () => {
  it('has no permanent sidebar; the menu button opens a modal drawer and makes the page inert', () => {
    const { container } = render(
      <AppShell appName="RWX" nav={nav} activeNavId="home">
        <p>content</p>
      </AppShell>,
    )
    expect(container.querySelector('.pw-sidebar')).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(menuButton().getAttribute('aria-label')).toBe('Open navigation')
    expect(menuButton().getAttribute('aria-expanded')).toBe('false')

    fireEvent.click(menuButton())
    const drawer = screen.getByRole('dialog', { name: 'Navigation' })
    expect(drawer.getAttribute('aria-modal')).toBe('true')
    expect(frame(container).hasAttribute('inert')).toBe(true)
    expect(document.documentElement.hasAttribute('data-pw-scroll-locked')).toBe(true)
    expect(drawer.contains(document.activeElement)).toBe(true)
    expect(menuButton().getAttribute('aria-label')).toBe('Close navigation')
    expect(menuButton().getAttribute('aria-controls')).toBe(drawer.id)
  })

  it('closes on Escape and returns focus to the menu button', () => {
    const { container } = render(
      <AppShell appName="RWX" nav={nav}>
        <p>content</p>
      </AppShell>,
    )
    fireEvent.click(menuButton())
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(frame(container).hasAttribute('inert')).toBe(false)
    expect(document.documentElement.hasAttribute('data-pw-scroll-locked')).toBe(false)
    expect(document.activeElement).toBe(menuButton())
  })

  it('closes from the scrim and from its close button', () => {
    const { container } = render(
      <AppShell appName="RWX" nav={nav}>
        <p>content</p>
      </AppShell>,
    )
    fireEvent.click(menuButton())
    fireEvent.click(container.querySelector('.pw-scrim') as HTMLElement)
    expect(screen.queryByRole('dialog')).toBeNull()

    fireEvent.click(menuButton())
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Close navigation' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('reports a chosen item and closes the drawer', () => {
    const onNavigate = vi.fn((_item: NavItem, event: { preventDefault: () => void }) => event.preventDefault())
    render(
      <AppShell appName="RWX" nav={nav} onNavigate={onNavigate}>
        <p>content</p>
      </AppShell>,
    )
    fireEvent.click(menuButton())
    fireEvent.click(screen.getByRole('link', { name: 'Settings' }))
    expect(onNavigate).toHaveBeenCalledTimes(1)
    expect(onNavigate.mock.calls[0]?.[0]).toMatchObject({ id: 'settings' })
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('AppShell from md up (sidebar)', () => {
  it('shows the navigation permanently and no menu button', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" nav={nav} activeNavId="settings">
        <p>content</p>
      </AppShell>,
    )
    expect(container.querySelector('.pw-sidebar')).toBeTruthy()
    expect(screen.getByRole('navigation', { name: 'Navigation' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Settings' }).getAttribute('aria-current')).toBe('page')
    expect(screen.queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})

describe('AppShell structure', () => {
  it('has a header, a main landmark and a skip link that targets it', () => {
    render(
      <AppShell appName="RWX">
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('banner')).toBeTruthy()
    const main = screen.getByRole('main')
    expect(screen.getByRole('link', { name: 'Skip to content' }).getAttribute('href')).toBe(`#${main.id}`)
    expect(screen.getByText('content')).toBeTruthy()
  })

  it('without a navigation tree has neither a menu button nor a sidebar', () => {
    const { container } = render(
      <AppShell appName="RWX">
        <p>content</p>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(container.querySelector('.pw-sidebar')).toBeNull()
  })

  it('hideChrome renders only the content in a main landmark', () => {
    setWide(true)
    render(
      <AppShell
        appName="RWX"
        nav={nav}
        appsUrl="https://auth.example.com/apps.json"
        user={{ name: 'Ada' }}
        onLogout={() => {}}
        hideChrome
      >
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('main')).toBeTruthy()
    expect(screen.getByText('content')).toBeTruthy()
    expect(screen.queryByRole('banner')).toBeNull()
    expect(screen.queryByRole('navigation')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows the app switcher only with appsUrl and the profile menu only with a user and onLogout', () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => new Promise(() => {})),
    ) // the switcher fetches apps.json on mount
    const { unmount } = render(
      <AppShell appName="RWX">
        <p>content</p>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: 'Apps' })).toBeNull()
    expect(screen.queryByRole('button', { name: /^Account/ })).toBeNull()
    unmount()

    render(
      <AppShell appName="RWX" appsUrl="https://auth.example.com/apps.json" user={{ name: 'Ada' }} onLogout={() => {}}>
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Apps' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Account: Ada' })).toBeTruthy()
  })

  it('renders the header actions slot', () => {
    render(
      <AppShell appName="RWX" actions={<button>Add</button>}>
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Add' })).toBeTruthy()
  })

  it('takes its labels from the labels prop', () => {
    render(
      <AppShell
        appName="RWX"
        nav={nav}
        labels={{ openNavigation: 'Открыть навигацию', skipToContent: 'К содержимому' }}
      >
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Открыть навигацию' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'К содержимому' })).toBeTruthy()
  })
})

describe.each([false, true])('AppShell layout prop, window wide: %s', (windowWide) => {
  const shell = (layout?: 'auto' | 'wide' | 'narrow') =>
    render(
      <AppShell appName="RWX" nav={nav} layout={layout}>
        <p>content</p>
      </AppShell>,
    )

  it("'wide' shows the sidebar and no menu button", () => {
    setWide(windowWide)
    const { container } = shell('wide')
    expect(container.querySelector('.pw-sidebar')).not.toBeNull()
    expect(screen.queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(container.querySelector('.pw-shell')?.getAttribute('data-layout')).toBe('wide')
  })

  it("'narrow' shows the menu button and a drawer, no sidebar", () => {
    setWide(windowWide)
    const { container } = shell('narrow')
    expect(container.querySelector('.pw-sidebar')).toBeNull()
    fireEvent.click(menuButton())
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeTruthy()
    expect(container.querySelector('.pw-shell')?.getAttribute('data-layout')).toBe('narrow')
  })

  it("'auto' (and no prop) follows the window width", () => {
    setWide(windowWide)
    for (const layout of [undefined, 'auto'] as const) {
      const { container, unmount } = shell(layout)
      expect(container.querySelector('.pw-sidebar') !== null).toBe(windowWide)
      expect(container.querySelector('.pw-shell')?.hasAttribute('data-layout')).toBe(false)
      unmount()
    }
  })
})

describe('AppShell collapsible sidebar (rail)', () => {
  const toggle = () => screen.getByRole('button', { name: /navigation$/ })
  const aside = (c: HTMLElement) => c.querySelector('.pw-sidebar') as HTMLElement

  it('has no toggle unless sidebarCollapsible is set', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" nav={nav} defaultSidebarCollapsed>
        <p>content</p>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(false)
  })

  it('has no toggle and no sidebar without nav', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" sidebarCollapsible>
        <p>content</p>
      </AppShell>,
    )
    expect(screen.queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(aside(container)).toBeNull()
  })

  it('uncontrolled: collapses to a rail, keeps focus, expands again', () => {
    setWide(true)
    const onChange = vi.fn()
    const { container } = render(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible onSidebarCollapsedChange={onChange}>
        <p>content</p>
      </AppShell>,
    )
    const list = container.querySelector(`#${CSS.escape(toggle().getAttribute('aria-controls') as string)}`)
    expect(within(screen.getByRole('banner')).queryByRole('button', { name: /navigation$/ })).toBeNull()
    expect(aside(container).contains(toggle())).toBe(true)
    expect(toggle().getAttribute('aria-label')).toBe('Hide navigation')
    expect(toggle().getAttribute('aria-expanded')).toBe('true')
    expect(list?.hasAttribute('hidden')).toBe(false)

    toggle().focus()
    fireEvent.click(toggle())
    expect(onChange).toHaveBeenLastCalledWith(true)
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(true)
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy() // still navigable as an icon
    expect(list?.hasAttribute('hidden')).toBe(false)
    expect(container.contains(list)).toBe(true) // aria-controls stays valid
    expect(toggle().getAttribute('aria-label')).toBe('Show navigation')
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
    expect(document.activeElement).toBe(toggle())

    fireEvent.click(toggle())
    expect(onChange).toHaveBeenLastCalledWith(false)
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(false)
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
    expect(container.querySelector('.pw-rail-item')).toBeNull()
    expect(document.activeElement).toBe(toggle())
  })

  it('defaultSidebarCollapsed starts as a rail', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible defaultSidebarCollapsed>
        <p>content</p>
      </AppShell>,
    )
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(true)
    expect(toggle().getAttribute('aria-label')).toBe('Show navigation')
  })

  it('controlled: the prop decides, the callback reports the request', () => {
    setWide(true)
    const onChange = vi.fn()
    const { container, rerender } = render(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible sidebarCollapsed={false} onSidebarCollapsedChange={onChange}>
        <p>content</p>
      </AppShell>,
    )
    fireEvent.click(toggle())
    expect(onChange).toHaveBeenCalledWith(true)
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(false)
    rerender(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible sidebarCollapsed onSidebarCollapsedChange={onChange}>
        <p>content</p>
      </AppShell>,
    )
    expect(aside(container).classList.contains('pw-sidebar--rail')).toBe(true)
    expect(toggle().getAttribute('aria-expanded')).toBe('false')
  })

  it('uses the label overrides', () => {
    setWide(true)
    render(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible labels={{ hideNavigation: 'Hide', showNavigation: 'Show' }}>
        <p>content</p>
      </AppShell>,
    )
    expect(screen.getByRole('button', { name: 'Hide' })).toBeTruthy()
  })

  it('narrow layout is unchanged: the drawer button, no rail toggle', () => {
    setWide(false)
    const { container } = render(
      <AppShell appName="RWX" nav={nav} sidebarCollapsible defaultSidebarCollapsed>
        <p>content</p>
      </AppShell>,
    )
    expect(aside(container)).toBeNull()
    expect(menuButton().getAttribute('aria-label')).toBe('Open navigation')
    fireEvent.click(menuButton())
    expect(screen.getByRole('dialog', { name: 'Navigation' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Home' })).toBeTruthy()
  })
})

const css = readFileSync('src/styles.css', 'utf8') // vitest runs from the package root

describe('rail stylesheet contract (R1, R2, R8, R9, R11)', () => {
  const block = (selector: string) => {
    const start = css.indexOf(`\n${selector} {`)
    return css.slice(start, css.indexOf('}', start))
  }
  it('sidebar and rail share the region height, safe-area insets and the 3rem rail width', () => {
    expect(css).toMatch(/--pw-sidebar-rail-w: 3rem;/)
    const side = block('.pw-sidebar')
    expect(side).toMatch(/height: calc\(100dvh - var\(--pw-header-h\) - env\(safe-area-inset-top\)\)/)
    expect(side).not.toMatch(/max-height/)
    expect(side).toMatch(/width: calc\(var\(--pw-sidebar-w\) \+ env\(safe-area-inset-left\)\)/)
    expect(side).toMatch(/env\(safe-area-inset-bottom\)/)
    expect(block('.pw-sidebar--rail')).toMatch(
      /width: calc\(var\(--pw-sidebar-rail-w\) \+ env\(safe-area-inset-left\)\)/,
    )
  })
  it('flyout and tooltip are position: fixed and the rail does not hide overflow', () => {
    expect(block('.pw-panel.pw-rail-flyout')).toMatch(/position: fixed/)
    expect(block('.pw-rail-tip')).toMatch(/position: fixed/)
    expect(block('.pw-sidebar--rail')).not.toMatch(/overflow: *(hidden|visible)/)
  })
  it('the width transition is switched off under reduced motion', () => {
    expect(block('.pw-sidebar')).toMatch(/transition: width 0\.15s var\(--pw-ease\)/)
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'))
    expect(reduced).toMatch(/\.pw-sidebar \{\s*transition: none/)
  })
})

describe('AppShell collapsed rail navigation', () => {
  const Dot = () => <svg data-testid="dot" />
  const railNav: NavItem[] = [
    { id: 'home', label: 'Home', href: '/', icon: <Dot /> },
    {
      id: 'media',
      label: 'media',
      children: [
        { id: 'books', label: 'Books', href: '/books' },
        { id: 'movies', label: 'Movies' },
      ],
    },
    { id: 'settings', label: 'Settings' },
  ]
  const rail = (props: Partial<Parameters<typeof AppShell>[0]> = {}) => {
    setWide(true)
    return render(
      <AppShell appName="RWX" nav={railNav} sidebarCollapsible defaultSidebarCollapsed {...props}>
        <p>content</p>
      </AppShell>,
    )
  }

  it('shows an icon or a letter badge for every entry, decorative, named by the label', () => {
    const { container } = rail()
    const home = screen.getByRole('link', { name: 'Home' })
    expect(home.hasAttribute('title')).toBe(false)
    expect(home.querySelector('[data-testid="dot"]')).not.toBeNull()
    expect(home.querySelector('.pw-rail-icon')?.getAttribute('aria-hidden')).toBe('true')
    const group = screen.getByRole('button', { name: 'media' })
    const badge = group.querySelector('.pw-rail-badge')
    expect(badge?.textContent).toBe('M')
    expect(badge?.getAttribute('aria-hidden')).toBe('true')
    expect(group.hasAttribute('title')).toBe(false)
    expect(screen.getByRole('button', { name: 'Settings' }).querySelector('.pw-rail-badge')?.textContent).toBe('S')
    expect(container.querySelectorAll('.pw-rail-nav > ul > li')).toHaveLength(3)
    expect(screen.getByRole('navigation', { name: 'Navigation' })).toBeTruthy()
  })

  it('navigates while collapsed and stays collapsed', () => {
    const onNavigate = vi.fn((_item: NavItem, event: { preventDefault: () => void }) => event.preventDefault())
    const { container } = rail({ onNavigate })
    fireEvent.click(screen.getByRole('link', { name: 'Home' }))
    expect(onNavigate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'home' }), expect.anything())
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }))
    expect(onNavigate).toHaveBeenLastCalledWith(expect.objectContaining({ id: 'settings' }), expect.anything())
    expect(container.querySelector('.pw-sidebar--rail')).not.toBeNull()
  })

  it('marks the active leaf with aria-current="page" and the group of an active child with aria-current="true"', () => {
    const { rerender } = rail({ activeNavId: 'home' })
    const again = (activeNavId: string) =>
      rerender(
        <AppShell appName="RWX" nav={railNav} sidebarCollapsible defaultSidebarCollapsed activeNavId={activeNavId}>
          <p>content</p>
        </AppShell>,
      )
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('button', { name: 'media' }).hasAttribute('aria-current')).toBe(false)
    again('movies')
    expect(screen.getByRole('link', { name: 'Home' }).hasAttribute('aria-current')).toBe(false)
    expect(screen.getByRole('button', { name: 'media' }).getAttribute('aria-current')).toBe('true')
    fireEvent.click(screen.getByRole('button', { name: 'media' }))
    expect(screen.getByRole('menuitem', { name: 'Movies' }).getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('menuitem', { name: 'Books' }).hasAttribute('aria-current')).toBe(false)
  })

  it('opens a flyout with the children, picks one with onNavigate and closes returning focus to the group', () => {
    const onNavigate = vi.fn()
    rail({ onNavigate })
    const group = screen.getByRole('button', { name: 'media' })
    expect(group.getAttribute('aria-haspopup')).toBe('menu')
    expect(group.getAttribute('aria-expanded')).toBe('false')
    expect(screen.queryByRole('menu')).toBeNull()
    fireEvent.click(group)
    const menu = screen.getByRole('menu', { name: 'media' })
    expect(group.getAttribute('aria-expanded')).toBe('true')
    expect(group.getAttribute('aria-controls')).toBe(menu.id)
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((e) => e.textContent),
    ).toEqual(['Books', 'Movies'])
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Books' }))
    fireEvent.click(screen.getByRole('menuitem', { name: 'Movies' }))
    expect(onNavigate).toHaveBeenCalledWith(expect.objectContaining({ id: 'movies' }), expect.anything())
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(group)
  })

  it('keyboard: arrows open and move, Escape closes to the group icon, Tab leaves', () => {
    rail()
    const group = screen.getByRole('button', { name: 'media' })
    group.focus()
    fireEvent.keyDown(group, { key: 'ArrowDown' })
    const books = screen.getByRole('menuitem', { name: 'Books' })
    const movies = screen.getByRole('menuitem', { name: 'Movies' })
    expect(document.activeElement).toBe(books)
    fireEvent.keyDown(books, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(movies)
    fireEvent.keyDown(movies, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(books)
    fireEvent.keyDown(books, { key: 'End' })
    expect(document.activeElement).toBe(movies)
    fireEvent.keyDown(movies, { key: 'Escape' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(group)

    fireEvent.keyDown(group, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Movies' }))
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'Tab' })
    expect(screen.queryByRole('menu')).toBeNull()
    expect(document.activeElement).toBe(group)
  })

  it('closes on a press outside', () => {
    rail()
    fireEvent.click(screen.getByRole('button', { name: 'media' }))
    expect(screen.getByRole('menu')).toBeTruthy()
    fireEvent.pointerDown(document.body)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('tooltip: shown on hover and on keyboard focus, aria-hidden, hidden on leave, blur and Escape', () => {
    const { container } = rail()
    const tip = () => container.querySelector('.pw-rail-tip')
    const home = screen.getByRole('link', { name: 'Home' })
    expect(tip()).toBeNull()
    fireEvent.pointerEnter(home)
    expect(tip()?.textContent).toBe('Home')
    expect(tip()?.getAttribute('aria-hidden')).toBe('true')
    fireEvent.pointerLeave(home)
    expect(tip()).toBeNull()
    fireEvent.pointerEnter(home, { pointerType: 'touch' })
    expect(tip()).toBeNull()
    // jsdom matches :focus-visible for programmatic focus, as a keyboard would
    act(() => home.focus())
    expect(tip()?.textContent).toBe('Home')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(tip()).toBeNull()
    act(() => screen.getByRole('button', { name: 'media' }).focus())
    expect(tip()?.textContent).toBe('media')
    act(() => screen.getByRole('button', { name: 'media' }).blur())
    expect(tip()).toBeNull()
  })

  it('tooltip is hidden while the flyout opens', () => {
    const { container } = rail()
    const group = screen.getByRole('button', { name: 'media' })
    fireEvent.pointerEnter(group)
    expect(container.querySelector('.pw-rail-tip')).not.toBeNull()
    fireEvent.click(group)
    expect(container.querySelector('.pw-rail-tip')).toBeNull()
  })

  it('flyout is placed with inline fixed coordinates and closes on window resize or scroll', () => {
    rail()
    const group = screen.getByRole('button', { name: 'media' })
    fireEvent.click(group)
    const flyout = document.querySelector<HTMLElement>('.pw-rail-flyout')
    expect(flyout?.style.top).not.toBe('')
    expect(flyout?.style.left).not.toBe('')
    expect(flyout?.style.visibility).toBe('')
    fireEvent(window, new Event('resize'))
    expect(screen.queryByRole('menu')).toBeNull()
    fireEvent.click(group)
    fireEvent.scroll(document.body)
    expect(screen.queryByRole('menu')).toBeNull()
  })

  it('expanded: the toggle is first, shows its label, and the rail toggle is icon only', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" nav={railNav} sidebarCollapsible>
        <p>content</p>
      </AppShell>,
    )
    const toggle = container.querySelector('.pw-sidebar-head > button') as HTMLElement
    expect(toggle.textContent).toBe('Hide navigation')
    expect(toggle.getAttribute('aria-label')).toBe('Hide navigation')
    fireEvent.click(toggle)
    expect(toggle.textContent).toBe('')
    expect(toggle.getAttribute('aria-label')).toBe('Show navigation')
  })

  it('expanded mode is unchanged: tree with groups, no rail items, icons decorative', () => {
    setWide(true)
    const { container } = render(
      <AppShell appName="RWX" nav={railNav} sidebarCollapsible activeNavId="books">
        <p>content</p>
      </AppShell>,
    )
    expect(container.querySelector('.pw-rail-item')).toBeNull()
    expect(screen.getByRole('button', { name: 'media' }).getAttribute('aria-expanded')).toBe('true')
    expect(screen.getByRole('link', { name: 'Books' }).getAttribute('aria-current')).toBe('page')
    expect(container.querySelector('.pw-nav-icon')?.getAttribute('aria-hidden')).toBe('true')
  })
})
