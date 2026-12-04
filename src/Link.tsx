import type { AnchorHTMLAttributes, MouseEvent } from 'react'

export interface LinkProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  /** The path to go to; it is also the `href`, so the link can be opened in a new tab. */
  to: string
  /** The app's router: called on a plain left click instead of loading the page. */
  onNavigate: (to: string) => void
}

/** True for the primary button without a modifier, the only click that should stay inside the app. */
export function isPlainLeftClick(
  event: Pick<MouseEvent, 'button' | 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey'>,
): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey
}

/**
 * In-app link: a real anchor (so it can be opened in a new tab or copied) that goes through the app's router on a
 * plain click and is left to the browser for any other click.
 */
export function Link({ to, onNavigate, children, ...rest }: LinkProps) {
  return (
    <a
      {...rest}
      href={to}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return
        event.preventDefault()
        onNavigate(to)
      }}
    >
      {children}
    </a>
  )
}
