import type { ReactNode, Ref } from 'react'
import { cx } from './cx'
import { CloseIcon, MenuIcon } from './icons'
import { resolveLabels, type Labels } from './labels'

export interface AppHeaderProps {
  appName: string
  /** Shown before the name (an img or svg; decorative, the name carries the meaning). */
  logo?: ReactNode
  /** Shows the button that opens the navigation drawer (phone layout). */
  showMenuButton?: boolean
  menuOpen?: boolean
  /** Id of the drawer the menu button controls. */
  menuControlsId?: string
  onMenuClick?: () => void
  menuButtonRef?: Ref<HTMLButtonElement>
  /** Usually an `AppSwitcher`. */
  switcher?: ReactNode
  /** Usually a `ProfileMenu`. */
  profile?: ReactNode
  /** App-specific controls placed before the switcher. */
  actions?: ReactNode
  labels?: Partial<Labels>
  className?: string
}

/** The top bar: menu button (phone), logo and name, then actions, app switcher and profile on the right. */
export function AppHeader({
  appName,
  logo,
  showMenuButton,
  menuOpen = false,
  menuControlsId,
  onMenuClick,
  menuButtonRef,
  switcher,
  profile,
  actions,
  labels,
  className,
}: AppHeaderProps) {
  const l = resolveLabels(labels)
  return (
    <header className={cx('pw', 'pw-header', className)}>
      {showMenuButton && (
        <button
          ref={menuButtonRef}
          type="button"
          className="pw-iconbtn"
          aria-label={menuOpen ? l.closeNavigation : l.openNavigation}
          aria-expanded={menuOpen}
          aria-controls={menuControlsId}
          onClick={onMenuClick}
        >
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>
      )}
      <div className="pw-brand">
        {logo && (
          <span className="pw-logo" aria-hidden="true">
            {logo}
          </span>
        )}
        <span className="pw-title">{appName}</span>
      </div>
      <div className="pw-header-end">
        {actions}
        {switcher}
        {profile}
      </div>
    </header>
  )
}
