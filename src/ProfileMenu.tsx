import { useEffect, useRef, type KeyboardEvent } from 'react'
import { cx } from './cx'
import { resolveLabels, type Labels } from './labels'
import { usePopover } from './usePopover'

export interface ProfileUser {
  name: string
  avatarUrl?: string
}

/** An extra entry of the menu: a link when `href` is set, otherwise a button. `onSelect` runs on activation. */
export interface ProfileLink {
  id: string
  label: string
  href?: string
  onSelect?: () => void
}

export interface ProfileMenuProps {
  user: ProfileUser
  onLogout: () => void
  links?: readonly ProfileLink[]
  labels?: Partial<Labels>
  className?: string
}

function Avatar({ user }: { user: ProfileUser }) {
  if (user.avatarUrl) {
    return <img className="pw-avatar" src={user.avatarUrl} alt="" referrerPolicy="no-referrer" />
  }
  return (
    <span className="pw-avatar pw-avatar--letter" aria-hidden="true">
      {(Array.from(user.name.trim())[0] ?? '?').toUpperCase()}
    </span>
  )
}

/** Account button with a menu (WAI-ARIA menu button): who is signed in, extra entries, sign out. Makes no requests. */
export function ProfileMenu({ user, onLogout, links = [], labels, className }: ProfileMenuProps) {
  const l = resolveLabels(labels)
  const { open, setOpen, close, rootRef, triggerRef, id, onBlur } = usePopover()
  const menuRef = useRef<HTMLDivElement>(null)
  const openAt = useRef<'first' | 'last'>('first')

  const items = () => [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]

  useEffect(() => {
    if (!open) return
    const all = items()
    all[openAt.current === 'last' ? all.length - 1 : 0]?.focus()
  }, [open])

  const onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    openAt.current = event.key === 'ArrowUp' ? 'last' : 'first'
    if (open) {
      const all = items()
      all[openAt.current === 'last' ? all.length - 1 : 0]?.focus()
    } else {
      setOpen(true)
    }
  }

  const onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      close(true)
      return
    }
    if (event.key === 'Tab') {
      // focus goes back to the button first so Tab continues from there, then the menu closes
      triggerRef.current?.focus()
      setOpen(false)
      return
    }
    const all = items()
    if (all.length === 0) return
    const at = all.indexOf(document.activeElement as HTMLElement)
    let next: number | undefined
    if (event.key === 'ArrowDown') next = at < 0 ? 0 : (at + 1) % all.length
    else if (event.key === 'ArrowUp') next = at <= 0 ? all.length - 1 : at - 1
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = all.length - 1
    if (next !== undefined) {
      event.preventDefault()
      all[next]?.focus()
    }
  }

  return (
    <div ref={rootRef} className={cx('pw', 'pw-popover', className)} onBlur={onBlur}>
      <button
        ref={triggerRef}
        type="button"
        className="pw-profile-btn"
        aria-label={`${l.account}: ${user.name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
        onKeyDown={onTriggerKeyDown}
      >
        <Avatar user={user} />
      </button>
      {open && (
        <div className="pw-panel pw-profile-panel">
          <div className="pw-profile-head">
            <Avatar user={user} />
            <div className="pw-profile-who">
              <span className="pw-foot">{l.signedInAs}</span>
              <span className="pw-profile-name">{user.name}</span>
            </div>
          </div>
          <div ref={menuRef} id={id} role="menu" aria-label={l.account} className="pw-menu" onKeyDown={onMenuKeyDown}>
            {links.map((link) =>
              link.href ? (
                <a
                  key={link.id}
                  role="menuitem"
                  tabIndex={-1}
                  className="pw-menuitem"
                  href={link.href}
                  onClick={() => {
                    link.onSelect?.()
                    close()
                  }}
                >
                  {link.label}
                </a>
              ) : (
                <button
                  key={link.id}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  className="pw-menuitem"
                  onClick={() => {
                    link.onSelect?.()
                    close(true)
                  }}
                >
                  {link.label}
                </button>
              ),
            )}
            {links.length > 0 && <div role="separator" className="pw-sep" />}
            <button
              type="button"
              role="menuitem"
              tabIndex={-1}
              className="pw-menuitem"
              onClick={() => {
                close()
                onLogout()
              }}
            >
              {l.signOut}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
