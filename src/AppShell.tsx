import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import type { AppEntry } from './apps'
import { AppHeader } from './AppHeader'
import { AppSwitcher } from './AppSwitcher'
import { cx } from './cx'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './icons'
import { resolveLabels, type Labels } from './labels'
import { ProfileMenu, type ProfileLink, type ProfileUser } from './ProfileMenu'
import { RailNav } from './RailNav'
import { SideNav, type NavItem } from './SideNav'
import { useWide } from './useWide'

export interface AppShellProps {
  appName: string
  logo?: ReactNode
  /** The navigation tree. Without it the shell has a header only. */
  nav?: readonly NavItem[]
  activeNavId?: string
  onNavigate?: (item: NavItem, event: MouseEvent<HTMLElement>) => void
  /** Where the public `apps.json` lives; without it there is no app switcher. */
  appsUrl?: string
  /** Apps shown until the first `apps.json` response (or when it never arrives and nothing is cached). */
  appsFallback?: readonly AppEntry[]
  currentAppId?: string
  /** The signed-in user; with `onLogout` it shows the profile menu. */
  user?: ProfileUser
  onLogout?: () => void
  profileLinks?: readonly ProfileLink[]
  /** App-specific header controls. */
  actions?: ReactNode
  /** Renders only `children` in a `main` landmark: no header, no navigation (a lean mode, for example for an installed PWA). */
  hideChrome?: boolean
  /**
   * `auto` (default): sidebar from `md` (768px) up, drawer below, decided by the window width. `wide` and `narrow` force
   * the sidebar or the drawer layout (and the matching popover style) whatever the window width.
   */
  layout?: 'auto' | 'wide' | 'narrow'
  /**
   * Wide layout only: the sidebar gets a toggle button at its top and collapses to a narrow rail (`--pw-sidebar-rail-w`,
   * 3.25rem) of the same height: every top-level entry stays as an icon (`NavItem.icon`, or a letter badge) and a group
   * opens a flyout with its children. Default false. The package stores nothing: persist the
   * choice in the app via `onSidebarCollapsedChange`.
   */
  sidebarCollapsible?: boolean
  /** Controlled collapsed state; with it `defaultSidebarCollapsed` is ignored. */
  sidebarCollapsed?: boolean
  onSidebarCollapsedChange?: (collapsed: boolean) => void
  /** Initial state when `sidebarCollapsed` is not given. */
  defaultSidebarCollapsed?: boolean
  labels?: Partial<Labels>
  className?: string
  children: ReactNode
}

/**
 * Page frame: skip link, header, and the navigation as a permanent left sidebar from `md` up or a drawer below it
 * (`layout` can force either).
 * The drawer is a modal dialog: the page behind it is inert, Escape or the scrim closes it, focus returns to its button.
 */
export function AppShell({
  appName,
  logo,
  nav = [],
  activeNavId,
  onNavigate,
  appsUrl,
  appsFallback,
  currentAppId,
  user,
  onLogout,
  profileLinks,
  actions,
  hideChrome = false,
  layout = 'auto',
  sidebarCollapsible = false,
  sidebarCollapsed,
  onSidebarCollapsedChange,
  defaultSidebarCollapsed = false,
  labels,
  className,
  children,
}: AppShellProps) {
  const l = resolveLabels(labels)
  const windowWide = useWide()
  const wide = layout === 'auto' ? windowWide : layout === 'wide'
  const [drawerOpen, setDrawerOpen] = useState(false)
  if (wide && drawerOpen) setDrawerOpen(false) // the viewport grew: the sidebar replaces the drawer
  const [innerCollapsed, setInnerCollapsed] = useState(defaultSidebarCollapsed)
  const collapsed = sidebarCollapsed ?? innerCollapsed
  const toggleSidebar = () => {
    if (sidebarCollapsed === undefined) setInnerCollapsed(!collapsed)
    onSidebarCollapsedChange?.(!collapsed)
  }
  const baseId = useId()
  const mainId = `${baseId}-main`
  const drawerId = `${baseId}-drawer`
  const sidebarId = `${baseId}-sidebar`
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const drawerRef = useRef<HTMLElement>(null)
  const hasNav = nav.length > 0
  const railed = sidebarCollapsible && collapsed
  const drawerVisible = !hideChrome && hasNav && !wide && drawerOpen

  const closeDrawer = () => {
    setDrawerOpen(false)
    menuButtonRef.current?.focus()
  }

  useEffect(() => {
    if (!drawerVisible) return
    document.documentElement.setAttribute('data-pw-scroll-locked', '')
    drawerRef.current?.querySelector<HTMLElement>('a[href], button:not([disabled])')?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setDrawerOpen(false)
      menuButtonRef.current?.focus()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.documentElement.removeAttribute('data-pw-scroll-locked')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [drawerVisible])

  if (hideChrome) {
    return (
      <div className={cx('pw', 'pw-shell', 'pw-shell--bare', className)}>
        <main id={mainId} className="pw-main">
          {children}
        </main>
      </div>
    )
  }

  return (
    <div className={cx('pw', 'pw-shell', className)} data-layout={layout === 'auto' ? undefined : layout}>
      <div className="pw-frame" inert={drawerVisible}>
        <a className="pw-skip" href={`#${mainId}`}>
          {l.skipToContent}
        </a>
        <AppHeader
          appName={appName}
          logo={logo}
          showMenuButton={hasNav && !wide}
          menuOpen={drawerVisible}
          menuControlsId={drawerId}
          onMenuClick={() => setDrawerOpen(!drawerOpen)}
          menuButtonRef={menuButtonRef}
          switcher={
            appsUrl ? (
              <AppSwitcher url={appsUrl} fallback={appsFallback} currentId={currentAppId} labels={labels} />
            ) : undefined
          }
          profile={
            user && onLogout ? (
              <ProfileMenu user={user} onLogout={onLogout} links={profileLinks} labels={labels} />
            ) : undefined
          }
          actions={actions}
          labels={labels}
        />
        <div className="pw-body">
          {hasNav && wide && (
            <aside className={cx('pw-sidebar', railed && 'pw-sidebar--rail')}>
              {sidebarCollapsible ? (
                <>
                  <div className="pw-sidebar-head">
                    <button
                      type="button"
                      className="pw-sidebar-toggle"
                      aria-label={railed ? l.showNavigation : l.hideNavigation}
                      aria-expanded={!railed}
                      aria-controls={sidebarId}
                      onClick={toggleSidebar}
                    >
                      {railed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
                      {!railed && <span className="pw-nav-label">{l.hideNavigation}</span>}
                    </button>
                  </div>
                  <div id={sidebarId}>
                    {railed ? (
                      <RailNav items={nav} activeId={activeNavId} onNavigate={onNavigate} labels={labels} />
                    ) : (
                      <SideNav items={nav} activeId={activeNavId} onNavigate={onNavigate} labels={labels} />
                    )}
                  </div>
                </>
              ) : (
                <SideNav items={nav} activeId={activeNavId} onNavigate={onNavigate} labels={labels} />
              )}
            </aside>
          )}
          <main id={mainId} className="pw-main">
            {children}
          </main>
        </div>
      </div>
      {drawerVisible && (
        <>
          <div className="pw-scrim" aria-hidden="true" onClick={closeDrawer} />
          <aside
            ref={drawerRef}
            id={drawerId}
            role="dialog"
            aria-modal="true"
            aria-label={l.navigation}
            className="pw-drawer"
          >
            <div className="pw-drawer-head">
              <span className="pw-title">{appName}</span>
              <button type="button" className="pw-iconbtn" aria-label={l.closeNavigation} onClick={closeDrawer}>
                <CloseIcon />
              </button>
            </div>
            <SideNav
              items={nav}
              activeId={activeNavId}
              onNavigate={(item, event) => {
                onNavigate?.(item, event)
                setDrawerOpen(false)
              }}
              labels={labels}
            />
          </aside>
        </>
      )}
    </div>
  )
}
