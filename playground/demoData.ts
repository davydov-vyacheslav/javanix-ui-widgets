import type { LabelLocale, LanguageOption, NavItem } from '../src'
import { HomeIcon, MediaIcon, SettingsIcon } from './navIcons'

export type Theme = 'auto' | 'light' | 'dark'

export const locales: readonly LabelLocale[] = ['en', 'ru', 'uk']
export const themes: readonly Theme[] = ['auto', 'light', 'dark']

/** The same override the apps use: data-theme='light' | 'dark' on <html>, absent = follow the system. */
export function applyTheme(theme: Theme) {
  if (theme === 'auto') document.documentElement.removeAttribute('data-theme')
  else document.documentElement.setAttribute('data-theme', theme)
}

/** `apps.json` next to the page: BASE_URL carries the Pages sub-path, so the same code works at any origin. */
export const appsUrl = `${import.meta.env.BASE_URL}apps.json`

export const nav: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home', icon: HomeIcon },
  {
    id: 'media',
    label: 'Media',
    icon: MediaIcon,
    badge: true,
    children: [
      { id: 'books', label: 'Books', href: '#books', badge: 3, badgeLabel: '3 expired' },
      { id: 'movies', label: 'Movies', href: '#movies', badge: 120, badgeLabel: 'more than 99 expired' },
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
  { id: 'settings', label: 'Settings', href: '#settings', icon: SettingsIcon },
]

export const languagesAll: readonly LanguageOption[] = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
  { code: 'de', label: 'Deutsch' },
]
