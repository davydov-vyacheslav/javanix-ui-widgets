import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cx } from './cx'
import { inertOutside } from './inertOutside'

export interface DialogProps {
  /** The accessible name and the visible heading. */
  title: string
  /** Called on Escape; the app decides whether to close (it may refuse while a request runs). */
  onClose: () => void
  children: ReactNode
  /** Extra class on the panel. */
  className?: string
}

/**
 * Modal sheet: a bottom sheet on phones, centred from 640px. Focus moves in (a child that took focus itself, such as
 * an `autoFocus` button, keeps it, else the first field or button), Escape closes without reaching a sheet
 * underneath, and closing returns focus to the opener. The sheet is rendered straight into `body` and everything else
 * there is made inert while it is open, so focus and assistive technology cannot leave it (`aria-modal` alone does
 * not stop Tab). It makes no requests and has no strings of its own.
 */
export function Dialog({ title, onClose, children, className }: DialogProps) {
  const titleId = useId()
  const panel = useRef<HTMLDivElement>(null)
  const overlay = useRef<HTMLDivElement>(null)
  // read while rendering: an `autoFocus` child takes focus before any effect runs
  const [opener] = useState(() => document.activeElement)

  useEffect(() => {
    if (!panel.current?.contains(document.activeElement))
      panel.current?.querySelector<HTMLElement>('input, textarea, button')?.focus()
    const release = inertOutside(overlay.current)
    return () => {
      release()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [opener])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.stopPropagation()
    onClose()
  }

  return createPortal(
    <div ref={overlay} className="pw pw-dialog-overlay">
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={onKeyDown}
        className={cx('pw-dialog', className)}
      >
        <h2 id={titleId} className="pw-dialog-title">
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  )
}
