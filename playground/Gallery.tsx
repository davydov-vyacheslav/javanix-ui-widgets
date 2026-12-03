import { useEffect, useState, type ReactNode } from 'react'
import {
  AppHeader,
  AppShell,
  AppSwitcher,
  LanguageSelect,
  ProfileMenu,
  SelectRow,
  SettingsPanel,
  SideNav,
  labelsByLocale,
  type LabelLocale,
} from '../src'
import { applyTheme, appsUrl, languagesAll, locales, nav, themes, type Theme } from './demoData'

const names = [
  'AppShell',
  'AppHeader',
  'AppSwitcher',
  'ProfileMenu',
  'SideNav',
  'LanguageSelect',
  'SelectRow',
  'SettingsPanel',
]

function Section({
  name,
  summary,
  props,
  children,
}: {
  name: string
  summary: string
  props: readonly (readonly [string, string])[]
  children: ReactNode
}) {
  return (
    <section id={name} className="g-section" aria-labelledby={`${name}-h`}>
      <h2 id={`${name}-h`}>{name}</h2>
      <p className="g-summary">{summary}</p>
      <dl className="g-props">
        {props.map(([prop, note]) => (
          <div key={prop}>
            <dt>
              <code>{prop}</code>
            </dt>
            <dd>{note}</dd>
          </div>
        ))}
      </dl>
      <div className="g-demos">{children}</div>
    </section>
  )
}

/** One live variant: a caption and a stage. `tall` leaves room for an open popover below the control. */
function Demo({ title, tall, children }: { title: string; tall?: boolean; children: ReactNode }) {
  return (
    <figure className="g-demo">
      <figcaption>{title}</figcaption>
      <div className={tall ? 'g-stage g-stage--tall' : 'g-stage'}>{children}</div>
    </figure>
  )
}

/** A real AppShell in a bordered box: `layout` decides sidebar or drawer, the window width does not. */
function ShellDemo({
  layout,
  collapsible = false,
  collapsed = false,
  locale,
  onLocale,
}: {
  layout: 'wide' | 'narrow'
  collapsible?: boolean
  collapsed?: boolean
  locale: LabelLocale
  onLocale: (locale: LabelLocale) => void
}) {
  const [active, setActive] = useState('home')
  const [signedIn, setSignedIn] = useState(true)
  const labels = labelsByLocale[locale]
  return (
    <div className="g-shell-scroll">
      <div className={`g-shell g-shell--${layout}`}>
        <div className="g-shell-inner">
          <AppShell
            appName="Demo app"
            layout={layout}
            sidebarCollapsible={collapsible}
            defaultSidebarCollapsed={collapsed}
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
            labels={labels}
          >
            <SettingsPanel
              language={{
                value: locale,
                onChange: (code) => onLocale(code as LabelLocale),
                languages: languagesAll.slice(0, 3),
              }}
              labels={labels}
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
        </div>
      </div>
    </div>
  )
}

function Zone({ disabled }: { disabled?: boolean }) {
  const [value, setValue] = useState('utc')
  return (
    <div style={{ background: 'var(--pw-surface)', borderRadius: 'var(--pw-radius)' }}>
      <SelectRow label="Timezone" value={value} onChange={setValue} disabled={disabled}>
        <option value="utc">UTC</option>
        <option value="kyiv">Europe/Kyiv</option>
        <option value="ny">America/New_York</option>
      </SelectRow>
    </div>
  )
}

function Languages({ count, locale }: { count: number; locale: LabelLocale }) {
  const [value, setValue] = useState('en')
  return (
    <LanguageSelect
      value={value}
      onChange={setValue}
      languages={languagesAll.slice(0, count)}
      labels={labelsByLocale[locale]}
    />
  )
}

export function Gallery() {
  const [theme, setTheme] = useState<Theme>('auto')
  const [locale, setLocale] = useState<LabelLocale>('en')
  const [active, setActive] = useState('books')
  const [lang, setLang] = useState('en')
  const labels = labelsByLocale[locale]
  const user = { name: 'Ada Lovelace' }

  useEffect(() => applyTheme(theme), [theme])

  return (
    <div className="g-page">
      <header className="g-top">
        <div className="g-top-inner">
          <h1>widgets gallery</h1>
          <div className="g-controls">
            <div role="group" aria-label="Theme" className="pw pw-segments">
              {themes.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="pw-segment"
                  aria-pressed={theme === name}
                  onClick={() => setTheme(name)}
                >
                  {name === 'auto' ? 'System' : name}
                </button>
              ))}
            </div>
            <div role="group" aria-label="Labels language" className="pw pw-segments">
              {locales.map((code) => (
                <button
                  key={code}
                  type="button"
                  className="pw-segment"
                  aria-pressed={locale === code}
                  onClick={() => setLocale(code)}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
        <nav aria-label="Components" className="g-index">
          {names.map((name) => (
            <a key={name} href={`#${name}`}>
              {name}
            </a>
          ))}
        </nav>
      </header>

      <main className="g-main">
        <section className="g-section">
          <h2>How to read this page</h2>
          <p className="g-summary">
            Seven components of <code>@davydov-vyacheslav/widgets</code>, each live. The controls above switch the
            colour theme (<code>data-theme</code> on <code>&lt;html&gt;</code>, or follow the system) and the language
            of the built-in labels (<code>labelsByLocale</code>: en, ru, uk). Below 768px a popover opens as a
            full-width sheet at the top of the screen, as in an app.
          </p>
          <h3>Host tokens</h3>
          <p className="g-summary">
            The stylesheet reads the host app&apos;s CSS variables on <code>:root</code> and falls back to neutral
            values. This gallery defines none, so you see the fallbacks; a host that defines its own (RWX: orange
            accent, Skill Tree: blue) re-colours every widget with no other change.
          </p>
          <div className="g-table-wrap">
            <table className="g-table">
              <thead>
                <tr>
                  <th scope="col">Widget variable</th>
                  <th scope="col">RWX token</th>
                  <th scope="col">Skill Tree token</th>
                  <th scope="col">Used for</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['--pw-bg', '--bg', '--bg', 'page background'],
                  ['--pw-surface', '--surface', '--surface', 'header, sidebar, cards, panels'],
                  ['--pw-surface-2', '--surface-2', 'fallback only', 'hover and pressed fills'],
                  ['--pw-fg', '--text', '--fg', 'text'],
                  ['--pw-fg-2', '--text-2', '--muted', 'secondary text'],
                  ['--pw-line', '--separator', '--line', 'borders'],
                  ['--pw-accent', '--accent', '--accent', 'active item, focus ring, selected segment'],
                  ['--pw-on-accent', '--on-accent', '--accent-fg', 'text on the accent'],
                ].map(([widget, rwx, skill, use]) => (
                  <tr key={widget}>
                    <td>
                      <code>{widget}</code>
                    </td>
                    <td>
                      <code>{rwx}</code>
                    </td>
                    <td>
                      <code>{skill}</code>
                    </td>
                    <td>{use}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <Section
          name="AppShell"
          summary="The page frame: skip link, header, a permanent sidebar from 768px up or a modal drawer below it, and the main area."
          props={[
            ['appName, logo', 'title and optional mark in the header'],
            ['nav, activeNavId, onNavigate', 'the navigation tree, the current leaf, and routing inside the app'],
            ['appsUrl, appsFallback, currentAppId', 'the app switcher (omit appsUrl for none)'],
            ['user, onLogout, profileLinks', 'the profile menu'],
            [
              'sidebarCollapsible, sidebarCollapsed, onSidebarCollapsedChange, defaultSidebarCollapsed',
              'wide layout: a toggle at the top of the sidebar collapses it to a rail (--pw-sidebar-rail-w, 3.25rem) of the same height; every top-level entry stays as an icon (NavItem.icon, or a letter badge), a group opens a flyout; controlled or uncontrolled, the app persists it',
            ],
            ['actions, hideChrome, labels', 'extra header controls, lean mode (main only), text overrides'],
            [
              "layout: 'auto' | 'wide' | 'narrow'",
              'auto (default) follows the window width; wide forces the sidebar, narrow the drawer and sheet popovers',
            ],
          ]}
        >
          <Demo title={'layout="wide" in a 1024px box: sidebar and header (scroll sideways on a small screen)'}>
            <ShellDemo layout="wide" locale={locale} onLocale={setLocale} />
          </Demo>
          <Demo
            title={
              'layout="wide" with sidebarCollapsible: the chevron at the top collapses the sidebar to an icon rail; Home, Settings and the Tools group (letter badge, no icon) stay reachable, Media opens a flyout (live)'
            }
          >
            <ShellDemo layout="wide" collapsible locale={locale} onLocale={setLocale} />
          </Demo>
          <Demo
            title={
              'layout="wide" with defaultSidebarCollapsed: starts as an icon rail (try Tab, Enter, arrows and Escape on a group; expand with the chevron)'
            }
          >
            <ShellDemo layout="wide" collapsible collapsed locale={locale} onLocale={setLocale} />
          </Demo>
          <Demo title={'layout="narrow" in a 390px box: menu button and drawer (tap the menu button)'}>
            <ShellDemo layout="narrow" locale={locale} onLocale={setLocale} />
          </Demo>
        </Section>

        <Section
          name="AppHeader"
          summary="The top bar: menu button on phones, logo and name, then actions, the app switcher and the profile on the right."
          props={[
            ['appName, logo', 'brand'],
            ['showMenuButton, menuOpen, onMenuClick', 'the drawer button (phone layout)'],
            ['switcher, profile, actions', 'slots, usually an AppSwitcher, a ProfileMenu, app controls'],
          ]}
        >
          <Demo title="All slots filled" tall>
            <AppHeader
              appName="Demo app"
              labels={labels}
              switcher={<AppSwitcher url={appsUrl} currentId="gallery" cacheKey="gallery:header" labels={labels} />}
              profile={<ProfileMenu user={user} onLogout={() => {}} labels={labels} />}
              actions={
                <button type="button" className="pw-iconbtn" aria-label="Help">
                  ?
                </button>
              }
            />
          </Demo>
          <Demo title="Name and the menu button only (phone layout)">
            <AppHeader appName="Demo app" showMenuButton labels={labels} />
          </Demo>
        </Section>

        <Section
          name="AppSwitcher"
          summary="A button and a panel with the apps listed in a public apps.json, the current one marked."
          props={[
            ['url', 'where apps.json lives (here: next to this page, under the Pages base path)'],
            ['fallback', 'shown until the first response, or when it never arrives and nothing is cached'],
            ['currentId, cacheKey', 'which app is current, localStorage key of the stale-while-revalidate cache'],
          ]}
        >
          <Demo title="Sample apps.json (a bad entry is dropped, a relative URL is resolved)" tall>
            <AppSwitcher url={appsUrl} currentId="gallery" cacheKey="gallery:sample" labels={labels} />
          </Demo>
          <Demo title="Unreachable file, no fallback: an empty panel" tall>
            <AppSwitcher
              url={`${import.meta.env.BASE_URL}missing.json`}
              cacheKey="gallery:unreachable"
              labels={labels}
            />
          </Demo>
          <Demo title="Unreachable file with a fallback list" tall>
            <AppSwitcher
              url={`${import.meta.env.BASE_URL}missing.json`}
              cacheKey="gallery:fallback"
              fallback={[
                { id: 'rwx', name: 'RWX', url: 'https://rwx.example.com/', description: 'Books, films, reminders' },
                { id: 'skill', name: 'Skill Tree', url: 'https://skill.example.com/' },
              ]}
              currentId="rwx"
              labels={labels}
            />
          </Demo>
        </Section>

        <Section
          name="ProfileMenu"
          summary="The account button with a menu: who is signed in, extra entries, sign out. Makes no network requests."
          props={[
            ['user', 'name and optional avatarUrl (a letter tile otherwise)'],
            ['onLogout', 'sign out, the app does the work'],
            ['links', 'extra entries: a link when href is set, a button otherwise'],
          ]}
        >
          <Demo title="With extra links" tall>
            <ProfileMenu
              user={user}
              onLogout={() => {}}
              links={[
                { id: 'settings', label: 'Settings', onSelect: () => {} },
                { id: 'help', label: 'Help', href: '#ProfileMenu' },
              ]}
              labels={labels}
            />
          </Demo>
          <Demo title="Without extra links" tall>
            <ProfileMenu user={{ name: 'Grace Hopper' }} onLogout={() => {}} labels={labels} />
          </Demo>
        </Section>

        <Section
          name="SideNav"
          summary="The navigation tree: leaves (links or buttons) and collapsible groups; the active leaf is marked and its groups are open."
          props={[
            ['items', 'NavItem tree: id, label, href, optional icon (decorative ReactNode) and children'],
            ['activeId, onNavigate', 'current leaf (aria-current), activation handler'],
            ['defaultExpandedIds', 'groups that start open'],
          ]}
        >
          <Demo title="Active leaf (Books): its group is open, the other is closed; click to move">
            <SideNav
              items={nav}
              activeId={active}
              onNavigate={(item, event) => {
                event.preventDefault()
                setActive(item.id)
              }}
              labels={labels}
            />
          </Demo>
          <Demo title="No active item: groups closed (click a group header to open it)">
            <SideNav items={nav} labels={labels} onNavigate={(_, event) => event.preventDefault()} />
          </Demo>
          <Demo title="No active item, defaultExpandedIds: all groups open">
            <SideNav
              items={nav}
              defaultExpandedIds={['media', 'tools']}
              labels={labels}
              onNavigate={(_, event) => event.preventDefault()}
            />
          </Demo>
        </Section>

        <Section
          name="LanguageSelect"
          summary="The language picker: segmented buttons up to three languages, a select above that. Reports a change, stores nothing."
          props={[
            ['value, onChange', 'controlled by the app (its own backend keeps the language)'],
            ['languages', 'code and label of each option, labels in their own language'],
            ['disabled', 'for example while saving'],
          ]}
        >
          <Demo title="Two languages (segments)">
            <Languages count={2} locale={locale} />
          </Demo>
          <Demo title="Three languages (segments)">
            <Languages count={3} locale={locale} />
          </Demo>
          <Demo title="Four languages (select)">
            <Languages count={4} locale={locale} />
          </Demo>
        </Section>

        <Section
          name="SelectRow"
          summary="A grouped-list row: label on the left, a native select on the right with a chevron. The app supplies the options and the card around it."
          props={[
            ['label', 'visible text and the accessible name of the select'],
            ['value, onChange', 'controlled; onChange gets the option value'],
            ['disabled', 'dims the select'],
            ['children', 'the option elements'],
          ]}
        >
          <Demo title="Enabled">
            <Zone />
          </Demo>
          <Demo title="Disabled">
            <Zone disabled />
          </Demo>
        </Section>

        <Section
          name="SettingsPanel"
          summary="A titled settings section: the shared language row plus whatever the app adds below it."
          props={[
            ['title', 'heading, defaults to the Settings label'],
            ['language', 'value, onChange, languages: shows the language row'],
            ['children', 'the app-specific settings'],
          ]}
        >
          <Demo title="Language row and an app-specific card">
            <SettingsPanel
              language={{ value: lang, onChange: setLang, languages: languagesAll.slice(0, 3) }}
              labels={labels}
            >
              <label className="pw-card pw-row">
                <span>App setting (the app owns it)</span>
                <input type="checkbox" />
              </label>
            </SettingsPanel>
          </Demo>
        </Section>
      </main>
    </div>
  )
}
