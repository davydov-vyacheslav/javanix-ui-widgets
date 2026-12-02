import { fireEvent, render, screen, within } from '@testing-library/react'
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
