import { useState } from 'react'
import { AppShell, SettingsPanel, labelsByLocale, type LabelLocale } from '../src'
import { appsUrl, languagesAll, nav } from './demoData'

/** The page an iframe of the gallery loads: a real AppShell, so `useWide` sees the iframe width, not the window's. */
export function ShellDemo({ locale: initial }: { locale: LabelLocale }) {
  const [active, setActive] = useState('home')
  const [locale, setLocale] = useState<LabelLocale>(initial)
  const [signedIn, setSignedIn] = useState(true)
  return (
    <AppShell
      appName="Demo app"
      nav={nav}
      activeNavId={active}
      onNavigate={(item, event) => {
        event.preventDefault()
        setActive(item.id)
      }}
      appsUrl={appsUrl}
      appsFallback={[{ id: 'gallery', name: 'Gallery (fallback)', url: './' }]}
      currentAppId="gallery"
      user={signedIn ? { name: 'Ada Lovelace' } : undefined}
      onLogout={() => setSignedIn(false)}
      profileLinks={[{ id: 'settings', label: 'Settings', onSelect: () => setActive('settings') }]}
      labels={labelsByLocale[locale]}
    >
      <SettingsPanel
        language={{
          value: locale,
          onChange: (code) => setLocale(code as LabelLocale),
          languages: languagesAll.slice(0, 3),
        }}
        labels={labelsByLocale[locale]}
      >
        <p>
          Active navigation item: <strong>{active}</strong>
        </p>
        {!signedIn && (
          <button type="button" className="pw-card" onClick={() => setSignedIn(true)}>
            Signed out: sign in again
          </button>
        )}
      </SettingsPanel>
    </AppShell>
  )
}
