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
  cancel: string
  /** Heading of the account data block. */
  dataTitle: string
  exportData: string
  /** The export button while the file is being made. */
  exporting: string
  deleteAccount: string
  deleteAccountTitle: string
  deleteAccountConfirm: string
  /** Shown when a request failed and the app gave no text of its own. */
  genericError: string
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
  cancel: 'Cancel',
  dataTitle: 'Account data',
  exportData: 'Export my data',
  exporting: 'Preparing…',
  deleteAccount: 'Delete account',
  deleteAccountTitle: 'Delete account?',
  deleteAccountConfirm: 'Delete account',
  genericError: 'Something went wrong. Try again.',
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
    cancel: 'Отмена',
    dataTitle: 'Данные аккаунта',
    exportData: 'Экспортировать мои данные',
    exporting: 'Готовим файл…',
    deleteAccount: 'Удалить аккаунт',
    deleteAccountTitle: 'Удалить аккаунт?',
    deleteAccountConfirm: 'Удалить аккаунт',
    genericError: 'Что-то пошло не так. Попробуйте ещё раз.',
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
    cancel: 'Скасувати',
    dataTitle: 'Дані акаунта',
    exportData: 'Експортувати мої дані',
    exporting: 'Готуємо файл…',
    deleteAccount: 'Видалити акаунт',
    deleteAccountTitle: 'Видалити акаунт?',
    deleteAccountConfirm: 'Видалити акаунт',
    genericError: 'Щось пішло не так. Спробуйте ще раз.',
  },
}

export function resolveLabels(overrides?: Partial<Labels>): Labels {
  return { ...defaultLabels, ...overrides }
}
