import { useId } from 'react'
import { cx } from './cx'
import { resolveLabels, type Labels } from './labels'

export interface LanguageOption {
  /** BCP 47 code, also set as `lang` on the option so its label is read in its own language. */
  code: string
  label: string
}

export interface LanguageSelectProps {
  value: string
  /** Called with the new code; not called when the selected language is chosen again. */
  onChange: (code: string) => void
  languages: readonly LanguageOption[]
  disabled?: boolean
  labels?: Partial<Labels>
  className?: string
}

/** Language picker: segmented buttons for up to three languages, a select for more. Stores nothing. */
export function LanguageSelect({ value, onChange, languages, disabled, labels, className }: LanguageSelectProps) {
  const l = resolveLabels(labels)
  const selectId = useId()
  if (languages.length <= 3) {
    return (
      <div role="group" aria-label={l.language} className={cx('pw', 'pw-segments', className)}>
        {languages.map((option) => (
          <button
            key={option.code}
            type="button"
            lang={option.code}
            className="pw-segment"
            aria-pressed={option.code === value}
            disabled={disabled}
            onClick={() => {
              if (option.code !== value) onChange(option.code)
            }}
          >
            {option.label}
          </button>
        ))}
      </div>
    )
  }
  return (
    <span className={cx('pw', className)}>
      <label htmlFor={selectId} className="pw-sr-only">
        {l.language}
      </label>
      <select
        id={selectId}
        className="pw-select"
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
      >
        {languages.map((option) => (
          <option key={option.code} value={option.code} lang={option.code}>
            {option.label}
          </option>
        ))}
      </select>
    </span>
  )
}
