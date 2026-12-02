# widgets

Shared React UI for the sibling PWAs (`proj-rwx`, `proj-skill`): an app header with an **app switcher** and a **profile menu**, a **left navigation** shell (sidebar from `md` up, drawer below), and a **language** setting. UI only: no backend, no shared state, no iframes. Every app stays isolated; the only thing the apps share at runtime is a public static `apps.json` listing the apps.

The package is `@todo-scope/widgets`. **TODO: `todo-scope` is a placeholder** for the lowercase GitHub owner; see `TODO.md`.

## Install (GitHub Packages)

```ini
# .npmrc of the consuming app: see .npmrc.example (no token in it, NODE_AUTH_TOKEN comes from the environment)
@todo-scope:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

```bash
NODE_AUTH_TOKEN=<token with read:packages> npm install @todo-scope/widgets
```

React 19 is a peer dependency. When the package moves to a private registry only the registry URL in that `.npmrc` changes.

## Use

```tsx
import '@todo-scope/widgets/styles.css' // once, in the app entry
import { AppShell, SettingsPanel, labelsByLocale } from '@todo-scope/widgets'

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

| Component        | What it is                                                                                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `AppShell`       | Page frame: skip link, header, sidebar (`md` and up) or modal drawer (below), `main`. `hideChrome` renders only `children` in `main`. |
| `AppHeader`      | Top bar: menu button (phone), logo and name, then `actions`, `switcher`, `profile` slots.                                             |
| `AppSwitcher`    | Button and panel with the apps from `apps.json`: stale-while-revalidate list, static fallback, current app marked.                    |
| `ProfileMenu`    | Account button with a WAI-ARIA menu: who is signed in, extra entries, sign out. Makes no requests.                                    |
| `SideNav`        | Navigation tree: leaves (links or buttons), collapsible groups, `aria-current="page"` on the active leaf.                             |
| `LanguageSelect` | Segmented buttons for up to three languages, a select for more; reports a change only. Stores nothing.                                |
| `SettingsPanel`  | Titled section: the language row plus whatever the app puts inside.                                                                   |

Also exported: `parseApps`, `useApps`, `isCurrentApp`, `defaultLabels`, `labelsByLocale` (`en`, `ru`, `uk`, same wording as the apps), `resolveLabels` and the prop types.

- **Labels.** Every component takes `labels?: Partial<Labels>`; missing keys are English. The apps own their language: the package keeps no locale state.
- **`apps.json`.** Contract, schema and caching rules: `docs/apps-json.md`, `schema/apps.schema.json` (also `@todo-scope/widgets/apps.schema.json`).
- **Styling.** One stylesheet (`styles.css`), classes prefixed `pw-`, no Tailwind needed. Colours come from the host app's tokens when it defines them (rwx: `--text`, `--text-2`, `--separator`, `--on-accent`; skill: `--fg`, `--muted`, `--line`, `--accent-fg`; both: `--bg`, `--surface`, `--accent`) and fall back to neutral light and dark values. Dark follows `prefers-color-scheme`, with the apps' `data-theme="light" | "dark"` override on `<html>`. Tokens are read on `:root`.
- **Accessibility.** 44 px targets, `:focus-visible` ring, Escape closes popovers and the drawer and returns focus, arrow keys in the switcher and the profile menu, `aria-expanded`/`aria-controls`/`aria-current`, the drawer is a modal dialog with the page behind it `inert`, reduced motion respected.
- **Security.** `apps.json` entries are rendered as links only for `http:`/`https:` URLs; `javascript:` and `data:` entries are dropped.

## Develop

Node 24, npm, exact dependency versions (same as the sibling frontends).

```bash
npm ci
npm run dev            # playground at http://localhost:5173 (src/ + playground/, sample playground/public/apps.json)
npm run lint
npm run typecheck
npm test -- --run      # Vitest + Testing Library; one file: npx vitest run src/SideNav.test.tsx
npm run build          # dist/: index.js (ESM), styles.css, *.d.ts
npm run format:check   # Prettier (no semicolons, single quotes, 120 columns)
```

## Publish

Tag `v<version>` (it must equal `version` in `package.json`) and push the tag: `.github/workflows/publish.yml` lints, typechecks, tests, builds and runs `npm publish` to GitHub Packages. It refuses to run while the package scope is not the lowercase repository owner. Nothing is published from this repository by hand.
