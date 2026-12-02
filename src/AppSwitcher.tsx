import { useEffect, useRef, type KeyboardEvent } from 'react'
import { isCurrentApp, useApps, type AppEntry, type UseAppsOptions } from './apps'
import { cx } from './cx'
import { GridIcon } from './icons'
import { resolveLabels, type Labels } from './labels'
import { usePopover } from './usePopover'

export interface AppSwitcherProps extends UseAppsOptions {
  /** Id of the app the user is in; when omitted the app whose origin matches `location` is the current one. */
  currentId?: string
  labels?: Partial<Labels>
  className?: string
}

function AppIcon({ app }: { app: AppEntry }) {
  if (app.icon) {
    return <img className="pw-app-icon" src={app.icon} alt="" loading="lazy" referrerPolicy="no-referrer" />
  }
  return (
    <span className="pw-app-icon pw-app-icon--letter" aria-hidden="true">
      {(Array.from(app.name)[0] ?? '?').toUpperCase()}
    </span>
  )
}

/** Button that opens a panel with links to the apps listed in `apps.json` (docs/apps-json.md). */
export function AppSwitcher({ currentId, labels, className, ...source }: AppSwitcherProps) {
  const l = resolveLabels(labels)
  const { apps } = useApps(source)
  const { open, setOpen, close, rootRef, triggerRef, id, onBlur } = usePopover()
  const panelRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLAnchorElement>('a')?.focus()
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (!open) return
    if (event.key === 'Escape') {
      event.stopPropagation()
      close(true)
      return
    }
    const links = [...(panelRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])]
    if (links.length === 0) return
    const at = links.indexOf(document.activeElement as HTMLAnchorElement)
    let next: number | undefined
    if (event.key === 'ArrowDown') next = at < 0 ? 0 : (at + 1) % links.length
    else if (event.key === 'ArrowUp') next = at <= 0 ? links.length - 1 : at - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = links.length - 1
    if (next !== undefined) {
      event.preventDefault()
      links[next]?.focus()
    }
  }

  return (
    <div ref={rootRef} className={cx('pw', 'pw-popover', className)} onKeyDown={onKeyDown} onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="pw-iconbtn"
        aria-label={l.apps}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        <GridIcon />
      </button>
      {open && (
        <nav ref={panelRef} id={id} aria-label={l.apps} className="pw-panel pw-apps">
          {apps.length === 0 ? (
            <p className="pw-empty">{l.appsEmpty}</p>
          ) : (
            <ul className="pw-apps-list">
              {apps.map((app) => (
                <li key={app.id}>
                  <a className="pw-app" href={app.url} aria-current={isCurrentApp(app, currentId) ? 'true' : undefined}>
                    <AppIcon app={app} />
                    <span className="pw-app-text">
                      <span className="pw-app-name">{app.name}</span>
                      {app.description && <span className="pw-app-desc">{app.description}</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </nav>
      )}
    </div>
  )
}
