import type { LabelLocale, LanguageOption, NavItem } from '../src'

export type Theme = 'auto' | 'light' | 'dark'

export const locales: readonly LabelLocale[] = ['en', 'ru', 'uk']
export const themes: readonly Theme[] = ['auto', 'light', 'dark']

export const isLocale = (value: string | null): value is LabelLocale => locales.some((code) => code === value)
export const isTheme = (value: string | null): value is Theme => themes.some((name) => name === value)

/** The same override the apps use: data-theme='light' | 'dark' on <html>, absent = follow the system. */
export function applyTheme(theme: Theme) {
  if (theme === 'auto') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', theme)
}

/** `apps.json` next to the page: BASE_URL carries the Pages sub-path, so the same code works at any origin. */
export const appsUrl = `${import.meta.env.BASE_URL}apps.json`
export const frameUrl = (kind: 'wide' | 'narrow', theme: Theme, locale: LabelLocale) =>
  `${import.meta.env.BASE_URL}?frame=${kind}&theme=${theme}&locale=${locale}`

export const nav: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  {
    id: 'media',
    label: 'Media',
    children: [
      { id: 'books', label: 'Books', href: '#books' },
      { id: 'movies', label: 'Movies', href: '#movies' },
    ],
  },
  {
    id: 'tools',
    label: 'Tools',
    children: [
      { id: 'reminders', label: 'Reminders', href: '#reminders' },
      { id: 'export', label: 'Export', href: '#export' },
    ],
  },
  { id: 'settings', label: 'Settings', href: '#settings' },
]

export const languagesAll: readonly LanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
  { code: 'de', label: 'Deutsch' },
]
