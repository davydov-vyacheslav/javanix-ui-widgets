import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../src/styles.css' // what a consuming app does with '@scope/widgets/styles.css'
import { AppShell, SettingsPanel, labelsByLocale, type LabelLocale, type NavItem } from '../src'

const nav: NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  {
    id: 'media',
    label: 'Media',
    children: [
      { id: 'books', label: 'Books', href: '#books' },
      { id: 'movies', label: 'Movies', href: '#movies' },
    ],
  },
  { id: 'reminders', label: 'Reminders', href: '#reminders' },
  { id: 'settings', label: 'Settings', href: '#settings' },
]

const languages = [
  { code: 'en', label: 'English' },
  { code: 'ru', label: 'Русский' },
  { code: 'uk', label: 'Українська' },
]

type Theme = 'auto' | 'light' | 'dark'

function Playground() {
  const [active, setActive] = useState('home')
  const [locale, setLocale] = useState<LabelLocale>('en')
  const [theme, setTheme] = useState<Theme>('auto')
  const [hideChrome, setHideChrome] = useState(false)
  const [signedIn, setSignedIn] = useState(true)

  // the same override the apps use: data-theme='light' | 'dark' on <html>, absent = follow the system
  useEffect(() => {
    if (theme === 'auto') document.documentElement.removeAttribute('data-theme')
    else document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  return (
    <AppShell
      appName="Playground"
      nav={nav}
      activeNavId={active}
      onNavigate={(item, event) => {
        event.preventDefault()
        setActive(item.id)
      }}
      appsUrl="/apps.json"
      appsFallback={[{ id: 'playground', name: 'Playground (fallback)', url: '/' }]}
      currentAppId="playground"
      user={signedIn ? { name: 'Ada Lovelace' } : undefined}
      onLogout={() => setSignedIn(false)}
      profileLinks={[{ id: 'settings', label: 'Settings', onSelect: () => setActive('settings') }]}
      hideChrome={hideChrome}
      labels={labelsByLocale[locale]}
    >
      <SettingsPanel
        language={{ value: locale, onChange: (code) => setLocale(code as LabelLocale), languages }}
        labels={labelsByLocale[locale]}
      >
        <div className="pw-card pw-row">
          <label htmlFor="theme">Theme</label>
          <select id="theme" className="pw-select" value={theme} onChange={(e) => setTheme(e.target.value as Theme)}>
            <option value="auto">Follow the system</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>
        <label className="pw-card pw-row">
          <span>Hide the chrome (header and navigation)</span>
          <input type="checkbox" checked={hideChrome} onChange={(e) => setHideChrome(e.target.checked)} />
        </label>
        {!signedIn && (
          <button type="button" className="pw-card" onClick={() => setSignedIn(true)}>
            Signed out: sign in again
          </button>
        )}
        <p>
          Active navigation item: <strong>{active}</strong>. Resize the window across 768px to switch between the drawer
          and the sidebar.
        </p>
      </SettingsPanel>
    </AppShell>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Playground />
  </StrictMode>,
)
