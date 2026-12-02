import { useId, type ReactNode } from 'react'
import { cx } from './cx'
import { LanguageSelect, type LanguageSelectProps } from './LanguageSelect'
import { resolveLabels, type Labels } from './labels'

export interface SettingsPanelProps {
  /** Heading text; defaults to the `settings` label. */
  title?: string
  /** Shows the language row. The value lives in the app (its own backend), the panel only reports changes. */
  language?: Pick<LanguageSelectProps, 'value' | 'onChange' | 'languages' | 'disabled'>
  /** App-specific settings, rendered below the language row. */
  children?: ReactNode
  labels?: Partial<Labels>
  className?: string
}

/** A titled settings section: the shared language row plus whatever the app adds. */
export function SettingsPanel({ title, language, children, labels, className }: SettingsPanelProps) {
  const l = resolveLabels(labels)
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className={cx('pw', 'pw-settings', className)}>
      <h2 id={headingId} className="pw-settings-title">
        {title ?? l.settings}
      </h2>
      {language && (
        <div className="pw-card pw-row">
          <span className="pw-row-label">{l.language}</span>
          <LanguageSelect {...language} labels={labels} />
        </div>
      )}
      {children}
    </section>
  )
}
