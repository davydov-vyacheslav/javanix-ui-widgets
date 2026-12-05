# widgets

Shared React UI for the sibling PWAs (`proj-rwx`, `proj-skill`): an app header with an **app switcher** and a **profile menu**, a **left navigation** shell (sidebar from `md` up, drawer below), and a **language** setting. UI only: no backend, no shared state, no iframes. Every app stays isolated; the only thing the apps share at runtime is a public static `apps.json` listing the apps.

The package is `@davydov-vyacheslav/widgets`.

**Live demo of every component: <https://davydov-vyacheslav.github.io/javanix-ui-widgets/>**

## Install (GitHub Packages)

The package lives on GitHub Packages, not on npmjs.org. npm needs two things, both in the `.npmrc` it reads (the project `.npmrc` next to `package.json`, or `~/.npmrc`):

```ini
# see .npmrc.example (no token in it, NODE_AUTH_TOKEN comes from the environment)
@davydov-vyacheslav:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

The first line maps the scope to the registry. It is what stops npm asking registry.npmjs.org. If it is missing from the `.npmrc` npm reads, the install fails with `404 Not Found - GET https://registry.npmjs.org/@davydov-vyacheslav%2fwidgets`. The second line hands the token to the registry.

```bash
export NODE_AUTH_TOKEN=<token>   # in the shell; do not write it into the repository
npm install @davydov-vyacheslav/widgets
```

**The token.** GitHub Packages (npm) accepts a classic personal access token with the `read:packages` scope; fine-grained tokens are not supported by the npm registry there (stated in the GitHub Packages docs, "Working with the npm registry"). Any existing classic token with that scope can be reused. Instead of the environment variable you can put the line `//npm.pkg.github.com/:_authToken=<token>` into `~/.npmrc` (your home directory, never the repository). The account behind the token needs read access to the package.

**GitHub CLI token.** `gh auth refresh -s read:packages` and then `export NODE_AUTH_TOKEN=$(gh auth token)`. Unverified: whether this works for a token of a fine-grained or other non-classic kind; the OAuth token of `gh` with the added scope is expected to behave like a classic one.

**GitHub Actions.** `secrets.GITHUB_TOKEN` works as `NODE_AUTH_TOKEN` only if the consuming repository is granted access under the package's settings (Package settings, Manage Actions access). Without that grant the install fails with 403 or 404.

React 19 and `react-dom` are peer dependencies (`Dialog` renders into `body` with a portal). When the package moves to a private registry only the registry URL in that `.npmrc` changes.

## Use

```tsx
import '@davydov-vyacheslav/widgets/styles.css' // once, in the app entry
import { AppShell, SettingsPanel, labelsByLocale } from '@davydov-vyacheslav/widgets'

;<AppShell
  appName="RWX"
  nav={[
    { id: 'books', label: 'Books', href: '/books' },
    { id: 'media', label: 'Media', children: [{ id: 'movies', label: 'Movies', href: '/movies' }] },
  ]}
  activeNavId="books"
  onNavigate={(item, event) => {
    event.preventDefault()
    router.navigate(item.href)
  }}
  appsUrl="https://auth.example.com/apps.json"
  appsFallback={[{ id: 'rwx', name: 'RWX', url: 'https://rwx.example.com/' }]}
  currentAppId="rwx"
  user={{ name: me.name, avatarUrl: me.avatarUrl }}
  onLogout={signOut}
  labels={labelsByLocale[locale]}
>
  <SettingsPanel language={{ value: locale, onChange: saveLocale, languages }} />
</AppShell>
```

| Component            | What it is                                                                                                                                                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AppShell`           | Page frame: skip link, header, sidebar (`md` and up) or modal drawer (below), `main`. `hideChrome` renders only `children` in `main`; `layout` (`auto`, `wide`, `narrow`) forces the sidebar or the drawer. `sidebarCollapsible` lets the wide sidebar collapse to a rail. |
| `AppHeader`          | Top bar: menu button (phone), logo and name, then `actions`, `switcher`, `profile` slots.                                                                                                                                                                                  |
| `AppSwitcher`        | Button and panel with the apps from `apps.json`: stale-while-revalidate list, static fallback, current app marked.                                                                                                                                                         |
| `ProfileMenu`        | Account button with a WAI-ARIA menu: who is signed in, extra entries, sign out. Makes no requests.                                                                                                                                                                         |
| `SideNav`            | Navigation tree: leaves (links or buttons), collapsible groups, `aria-current="page"` on the active leaf.                                                                                                                                                                  |
| `LanguageSelect`     | Segmented buttons for up to three languages, a select for more; reports a change only. Stores nothing.                                                                                                                                                                     |
| `SelectRow`          | Grouped-list row: label left, native `<select>` right (secondary ink, chevron, 44px, named by the label). Props `label`, `value`, `onChange(value)`, `disabled`, `children` (the options). No focus ring after a mouse pick; the keyboard keeps the `:focus-visible` ring. |
| `SettingsPanel`      | Titled section: the language row plus whatever the app puts inside.                                                                                                                                                                                                        |
| `Dialog`             | Modal sheet (bottom sheet on phones, centred from 640px), rendered into `body`; the page behind is `inert`, focus moves in and returns to the opener, Escape calls `onClose`. No strings of its own.                                                                       |
| `ConfirmDialog`      | A `Dialog` that asks before a destructive action: `title`, `body`, `confirmLabel`, `cancelLabel`, `busy`, `error`, `onConfirm`, `onCancel`. Focus starts on Cancel.                                                                                                        |
| `Avatar`             | The user's picture, or a letter tile (1 or 2 letters, any `size`) when there is none or it fails to load. `ProfileMenu` uses it.                                                                                                                                           |
| `Link`               | In-app link: a real anchor, routed through your `onNavigate(to)` on a plain click, left to the browser on a modified one.                                                                                                                                                  |
| `AccountDataSection` | Account data block of a settings screen: export of the user's data and deletion of the account with a confirmation. You give `onExport`, `onDelete`, `deleteBody` (what is lost) and optionally `errorText`; the widget owns the flow.                                     |

Collapsible sidebar (wide layout, default off): `sidebarCollapsible` puts a toggle first in the sidebar (`aria-expanded`, `aria-controls`; expanded it shows its label, in the rail it is icon only; names from the `hideNavigation`/`showNavigation` labels). Collapsed, the sidebar keeps its height (the full region height in both states) and shrinks to a rail of `--pw-sidebar-rail-w` (3rem including the 1px border: 47px of content, so the 44px buttons are centred) and the navigation stays usable: every top-level entry is a 44px icon (`NavItem.icon`; without one, a rounded badge with the first letter of the label), named by its label (`aria-label`). A small tooltip with the label (`aria-hidden`, `position: fixed`) shows on mouse hover and on keyboard focus, not on touch; Escape, blur and leaving hide it. The active leaf's icon is highlighted with `aria-current="page"`; an entry with `children` is a menu button (`aria-haspopup="menu"`) that opens a flyout beside the rail listing its leaves (`role="menu"`, `position: fixed` and placed from the trigger's rect, so a rail taller than the viewport scrolls and nothing is clipped; it closes on resize and scroll; Enter, Space, Arrow keys open it, arrows/Home/End move, Escape or Left returns focus to the group icon, Tab leaves, an outside press closes), the active child has `aria-current="page"` and the group icon of an active child `aria-current="true"`. Nested groups are flattened in the flyout. The sidebar and the rail add `env(safe-area-inset-left)` to their width and `env(safe-area-inset-bottom)` to their bottom padding. The width transition (150ms) is off under reduced motion and nothing waits for it. Uncontrolled: `defaultSidebarCollapsed`; controlled: `sidebarCollapsed` plus `onSidebarCollapsedChange(collapsed)`. The package stores nothing, so the app persists the choice. Below `md` the drawer is unchanged.

`NavItem.icon?: ReactNode` is your own inline SVG or component (the package bundles no icon set). It is decorative (`aria-hidden`) in the tree and the rail; the accessible name is always the label.

`NavItem.badge?: number | boolean` marks an entry: a positive number is a count pill at the end of the row (`99+` above 99), `true` a plain dot (a group with something inside), `0`/`false` nothing; the collapsed rail shows a dot for any mark. `NavItem.badgeLabel` is the spoken text of the mark (added to the accessible name).

Hook `useSidebarCollapsed({ storageKey, breakpoint? })` returns `[collapsed, setCollapsed]` for `sidebarCollapsed` / `onSidebarCollapsedChange`. Until the user toggles, the sidebar is expanded from `breakpoint` (a CSS length, default `80rem`) and a rail below it; after the first toggle the choice wins at every width and is kept in `localStorage` under `storageKey` (`rail` or `expanded`; every access is in `try/catch`, on failure the choice lives in memory). Use a different key per app.

```tsx
const [collapsed, setCollapsed] = useSidebarCollapsed({ storageKey: 'rwx.sidebar' })
;<AppShell sidebarCollapsible sidebarCollapsed={collapsed} onSidebarCollapsedChange={setCollapsed} … />
```

### Dialogs, account data, links and the CSRF middleware (0.3.0)

These come from the sibling apps, where they were copied. Their texts are `Labels` (`cancel`, `dataTitle`, `exportData`, `exporting`, `deleteAccount`, `deleteAccountTitle`, `deleteAccountConfirm`, `genericError`; `en`, `ru`, `uk`); what the app owns is passed in: the calls, the wording of what is lost, the error text and the router.

```tsx
import { AccountDataSection, ConfirmDialog, Dialog, Link, createCsrfMiddleware } from '@davydov-vyacheslav/widgets'

// settings screen: export and delete (the calls and the error text are the app's)
;<AccountDataSection
  labels={labelsByLocale[locale]}
  deleteBody="Your projects, pins and share links are deleted for good."
  onExport={downloadExport} // reject to show the error
  onDelete={deleteAccount} // reject to keep the confirmation open
  errorText={(e) => t(errorKey(e))}
/>

// a form dialog and a confirmation
;<Dialog title="Rename project" onClose={close}>
  …<button className="pw-btn">Save</button>
</Dialog>
;<ConfirmDialog
  title="Delete?"
  body="…"
  confirmLabel="Delete"
  cancelLabel="Cancel"
  busy={busy}
  error={error}
  onConfirm={go}
  onCancel={close}
/>

// in-app link
;<Link to="/projects" onNavigate={navigate}>
  Projects
</Link>

// openapi-fetch: CSRF header on unsafe requests, 401 reported (the package depends neither on openapi-fetch nor on your API types)
api.use(createCsrfMiddleware({ onUnauthorized: () => signOut() }))
```

Button classes for dialog content: `pw-btn`, `pw-btn--danger`, `pw-btn--danger-outline`. Danger colours come from the host tokens `--danger` and `--danger-fg` (neutral fallbacks, light and dark). `Dialog` sits at `z-index: var(--pw-dialog-z, 60)`.

Also exported: `inertOutside`, `isPlainLeftClick`, `initials`, `readCookie`, `CSRF_COOKIE`, `CSRF_HEADER`, `parseApps`, `useApps`, `isCurrentApp`, `defaultLabels`, `labelsByLocale` (`en`, `ru`, `uk`, same wording as the apps), `resolveLabels` and the prop types.

- **Labels.** Every component takes `labels?: Partial<Labels>`; missing keys are English. The apps own their language: the package keeps no locale state.
- **`apps.json`.** Contract, schema and caching rules: `docs/apps-json.md`, `schema/apps.schema.json` (also `@davydov-vyacheslav/widgets/apps.schema.json`).
- **Styling.** One stylesheet (`styles.css`), classes prefixed `pw-`, no Tailwind needed. Colours come from the host app's tokens when it defines them (rwx: `--text`, `--text-2`, `--separator`, `--on-accent`; skill: `--fg`, `--muted`, `--line`, `--accent-fg`; both: `--bg`, `--surface`, `--accent`) and fall back to neutral light and dark values. Dark follows `prefers-color-scheme`, with the apps' `data-theme="light" | "dark"` override on `<html>`. Tokens are read on `:root`.
- **Public CSS variables** (set them on `:root` or on an ancestor of the shell to override): `--pw-header-h` (header height without the top inset, default `3.5rem`), `--pw-sidebar-w` (expanded sidebar width without the left safe-area inset and including its 1px border, `14rem`), `--pw-sidebar-rail-w` (rail width, same rules, `3rem`), `--pw-ease` (the easing of the width transition and popovers). Colour tokens are the `--pw-*` aliases at the top of `styles.css`. The `pw-*` class names are not a stable API.
- **Accessibility.** 44 px targets, `:focus-visible` ring, Escape closes popovers and the drawer and returns focus, arrow keys in the switcher and the profile menu, `aria-expanded`/`aria-controls`/`aria-current`, the drawer is a modal dialog with the page behind it `inert`, reduced motion respected.
- **Security.** `apps.json` entries are rendered as links only for `http:`/`https:` URLs; `javascript:` and `data:` entries are dropped.

## Demo

A gallery of every component, live (light and dark, en/ru/uk, wide and phone width): <https://davydov-vyacheslav.github.io/javanix-ui-widgets/> (published by `.github/workflows/pages.yml` on every push to `main`). Locally: `npm run dev`; the static build is `npm run build:gallery`.

## Develop

Node 24, npm, exact dependency versions (same as the sibling frontends).

```bash
npm ci
npm run dev            # component gallery at http://localhost:5173 (src/ + playground/, sample playground/public/apps.json)
npm run lint
npm run typecheck
npm test -- --run      # Vitest + Testing Library; one file: npx vitest run src/SideNav.test.tsx
npm run build          # dist/: index.js (ESM), styles.css, *.d.ts
npm run format:check   # Prettier (no semicolons, single quotes, 120 columns)
```

## Publish

The git tag is the only source of the version; `version` in `package.json` is the placeholder `0.0.0` and is never edited by hand. Push a tag `vX.Y.Z` (for example `v0.2.0`): `.github/workflows/publish.yml` checks the tag is semver, stamps it into `package.json`, lints, typechecks, tests, builds and runs `npm publish` to GitHub Packages. A tag with a hyphen (`v0.2.0-rc.1`) is a prerelease and is published under the `next` dist-tag, so `npm install` does not pick it up by default. The workflow refuses to run while the package scope is not the lowercase repository owner. Nothing is published from this repository by hand. Add the release's entry to `CHANGELOG.md` before tagging.

## License

GNU Lesser General Public License v3.0 or later (LGPL-3.0-or-later), see `LICENSE`; `COPYING` is the GNU GPL v3 text that the LGPL refers to.
