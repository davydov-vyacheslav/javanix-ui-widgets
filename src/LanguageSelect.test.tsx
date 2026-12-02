import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LanguageSelect, type LanguageOption } from './LanguageSelect'
import { SettingsPanel } from './SettingsPanel'

const three: LanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
]
const four: LanguageOption[] = [...three, { code: 'de', label: 'Deutsch' }]

describe('LanguageSelect', () => {
  it('up to three languages: a named group of toggle buttons with one pressed', () => {
    render(<LanguageSelect value="ru" onChange={() => {}} languages={three} />)
    expect(screen.getByRole('group', { name: 'Language' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Русский' }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByRole('button', { name: 'English' }).getAttribute('aria-pressed')).toBe('false')
    expect(screen.getByRole('button', { name: 'Русский' }).getAttribute('lang')).toBe('ru')
  })

  it('reports the code of another language and stays quiet for the selected one', () => {
    const onChange = vi.fn()
    render(<LanguageSelect value="en" onChange={onChange} languages={three} />)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Українська' }))
    expect(onChange).toHaveBeenCalledExactlyOnceWith('uk')
  })

  it('disables the buttons', () => {
    const onChange = vi.fn()
    render(<LanguageSelect value="en" onChange={onChange} languages={three} disabled />)
    fireEvent.click(screen.getByRole('button', { name: 'Русский' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('more than three languages: a labelled select', () => {
    const onChange = vi.fn()
    render(<LanguageSelect value="en" onChange={onChange} languages={four} />)
    const select = screen.getByRole('combobox', { name: 'Language' }) as HTMLSelectElement
    expect(select.value).toBe('en')
    expect(select.options.length).toBe(4)
    fireEvent.change(select, { target: { value: 'de' } })
    expect(onChange).toHaveBeenCalledExactlyOnceWith('de')
  })

  it('takes the group name from the labels prop', () => {
    render(<LanguageSelect value="en" onChange={() => {}} languages={three} labels={{ language: 'Язык' }} />)
    expect(screen.getByRole('group', { name: 'Язык' })).toBeTruthy()
  })
})

describe('SettingsPanel', () => {
  it('has a heading, the language row and the app-specific children', () => {
    const onChange = vi.fn()
    render(
      <SettingsPanel language={{ value: 'en', onChange, languages: three }}>
        <p>Timezone goes here</p>
      </SettingsPanel>,
    )
    expect(screen.getByRole('region', { name: 'Settings' })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Settings', level: 2 })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Русский' }))
    expect(onChange).toHaveBeenCalledWith('ru')
    expect(screen.getByText('Timezone goes here')).toBeTruthy()
  })

  it('has no language row unless asked, and the title can be replaced', () => {
    render(<SettingsPanel title="Preferences" />)
    expect(screen.getByRole('heading', { name: 'Preferences' })).toBeTruthy()
    expect(screen.queryByRole('group', { name: 'Language' })).toBeNull()
  })
})
