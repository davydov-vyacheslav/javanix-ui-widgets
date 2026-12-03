import { useId, useRef, type ReactNode } from 'react'
import { cx } from './cx'

export interface SelectRowProps {
  /** Visible row label, also the accessible name of the select. */
  label: string
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  /** The `<option>` elements. */
  children: ReactNode
  className?: string
}

/** Grouped-list row: label on the left, a native select on the right (value in secondary ink, chevron), 44px. */
export function SelectRow({ label, value, onChange, disabled, children, className }: SelectRowProps) {
  const labelId = useId()
  // Chrome keeps focus on a select after a mouse pick: drop it then so no ring is painted; the keyboard keeps focus
  // and the :focus-visible ring. WebKit also matches :focus-visible on a mouse-focused select, so a pointer press marks
  // the select (`data-pointer`, see styles.css) until a key is pressed or it blurs.
  const pointer = useRef(false)
  return (
    <div className={cx('pw', 'pw-select-row', className)}>
      <span id={labelId} className="pw-select-row-label">
        {label}
      </span>
      <span className="pw-select-row-field">
        <select
          aria-labelledby={labelId}
          className="pw-select-row-select"
          value={value}
          disabled={disabled}
          onPointerDown={(event) => {
            pointer.current = true
            event.currentTarget.dataset.pointer = ''
          }}
          onKeyDown={(event) => {
            delete event.currentTarget.dataset.pointer
          }}
          onChange={(event) => {
            onChange(event.target.value)
            if (pointer.current) event.target.blur()
          }}
          onBlur={(event) => {
            pointer.current = false
            delete event.currentTarget.dataset.pointer
          }}
        >
          {children}
        </select>
        <svg
          aria-hidden="true"
          className="pw-select-row-chevron"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </span>
    </div>
  )
}
