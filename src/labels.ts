/** Every string the components own. Pass `Partial<Labels>` to any component; missing keys fall back to English. */
export interface Labels {
  skipToContent: string
  /** Name of the app switcher button and of its panel. */
  apps: string
  appsEmpty: string
  openNavigation: string
  closeNavigation: string
  /** Header button that hides the permanent sidebar (wide layout, `sidebarCollapsible`). */
  hideNavigation: string
  showNavigation: string
  /** Name of the navigation landmark. */
  navigation: string
  /** Name of the profile menu. */
  account: string
  signedInAs: string
  signOut: string
  settings: string
  language: string
}

export type LabelLocale = 'en' | 'ru' | 'uk'

export const defaultLabels: Labels = {
  skipToContent: 'Skip to content',
  apps: 'Apps',
  appsEmpty: 'No apps available',
  openNavigation: 'Open navigation',
  closeNavigation: 'Close navigation',
  hideNavigation: 'Hide navigation',
  showNavigation: 'Show navigation',
  navigation: 'Navigation',
  account: 'Account',
  signedInAs: 'Signed in as',
  signOut: 'Sign out',
  settings: 'Settings',
  language: 'Language',
}

/** Ready-made catalogues for the locales the sibling apps ship (same wording as their own settings screens). */
export const labelsByLocale: Record<LabelLocale, Labels> = {
  en: defaultLabels,
  ru: {
    skipToContent: 'Перейти к содержимому',
    apps: 'Приложения',
    appsEmpty: 'Нет доступных приложений',
    openNavigation: 'Открыть навигацию',
    closeNavigation: 'Закрыть навигацию',
    hideNavigation: 'Скрыть навигацию',
    showNavigation: 'Показать навигацию',
    navigation: 'Навигация',
    account: 'Аккаунт',
    signedInAs: 'Вы вошли как',
    signOut: 'Выйти',
    settings: 'Настройки',
    language: 'Язык',
  },
  uk: {
    skipToContent: 'Перейти до вмісту',
    apps: 'Застосунки',
    appsEmpty: 'Немає доступних застосунків',
    openNavigation: 'Відкрити навігацію',
    closeNavigation: 'Закрити навігацію',
    hideNavigation: 'Сховати навігацію',
    showNavigation: 'Показати навігацію',
    navigation: 'Навігація',
    account: 'Обліковий запис',
    signedInAs: 'Ви увійшли як',
    signOut: 'Вийти',
    settings: 'Налаштування',
    language: 'Мова',
  },
}

export function resolveLabels(overrides?: Partial<Labels>): Labels {
  return { ...defaultLabels, ...overrides }
}
