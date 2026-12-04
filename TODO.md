# TODO

Open items for the package, most important first. Nothing here is decided unless it says so.

## Integration (later, in the siblings)

- [ ] Integrate into `proj-rwx` and `proj-skill`: each has its own tokens, shell and routing (rwx has a bottom tab bar below `md` and a sidebar from it, skill a tree view); decide how the header, the drawer and the sidebar replace or coexist with the existing shell. Needs an OpenSpec change in each app (app-shell spec) first; their `CLAUDE.md` asks for that.
- [ ] Decide where `apps.json` is hosted (static file next to the auth server? object storage?), who edits it, CORS headers, and whether the apps' service workers cache it (network-first).
- [ ] Which apps show the switcher in which auth mode (the apps have `standalone` and a planned `sso` mode); the profile menu's sign out must call each app's own sign-out.
- [ ] Standalone vs embedded look: `hideChrome` exists for a lean mode, but nothing decides when an installed PWA should use it.

## Design and a11y

- [ ] Visual design review in both apps (rwx orange accent, skill blue accent): spacing, header height, icon set (inline SVG placeholders), the letter tile for apps without an icon.
- [ ] Accessibility audit with real assistive tech (VoiceOver on iOS and macOS, TalkBack, NVDA): the switcher disclosure, the profile menu, the modal drawer and focus return, contrast of `--pw-fg-2` on `--pw-surface` in both themes, RTL (the CSS uses logical properties in places but RTL was not checked).
- [ ] Safari/WebKit behaviour: the popover closes on `focusout`; buttons do not take focus on click there, which was reasoned about but not tested on a device.
- [ ] The drawer has no focus trap beyond `inert` on the page behind it and no swipe-to-close (the siblings' design system says swipe is not reliable in a PWA, so a text/icon close button exists).

## i18n

- [ ] Only the package's own strings are translated (`en`, `ru`, `uk`, taken from the apps' wording; plural and number formatting are not needed yet). Review the `ru`/`uk` strings with the owner; add locales only when an app needs one.
- [ ] The language names in `languages` come from the app; decide whether the package should offer a ready list (`English`, `Русский`, `Українська`).

## API and scope

- [ ] The API is a first cut: `AppShell` props are many and flat; the nav tree has no icons set, badges or a bottom tab bar variant. Collect what the apps actually need during integration before freezing it at 1.0.
- [ ] Collapsible sidebar (`sidebarCollapsible`): icon rail with group flyouts (menu pattern), a custom tooltip and a fixed-position flyout are covered by tests but not checked on real devices or with screen readers (the tooltip must not be announced twice); the flyout closes on scroll or resize instead of following; nested groups are flattened in the flyout; the collapsed state is not remembered by the package (apps persist it). The expanded nav items now start 4px from the sidebar padding (icon column shared with the rail): needs a look in rwx.
- [x] `SettingsPanel` only has the language row; app settings (timezone) stay in the apps. A shared export and delete-account block now exists as `AccountDataSection` (0.3.0), used inside or beside `SettingsPanel`. Still open: whether a shared sign-out row belongs here.
- [ ] No Storybook; the playground is the only visual check. Add visual regression only if reviews keep finding regressions.

## Shared components (decided 2026-12-04, 0.3.0)

- [x] `Dialog`, `ConfirmDialog`, `Avatar`, `Link`, `createCsrfMiddleware`, `AccountDataSection` extracted from the apps (two of the apps had identical copies).
- [ ] Release `v0.3.0`; the apps then replace their local copies of these components (tracked in the apps).
- [ ] rwx keeps its own `ConfirmDialog` (centered alert dialog with scrim tap, pending semantics, tone, width, its own scroll lock) and its own settings look: decide with the owner whether rwx adopts `Dialog` for its sheets, or the widgets grow the missing options. Not done on purpose: the copies are not the same behaviour.
- [ ] `FormFooter` and the field and button class names of the apps (Tailwind) stay per app; the `pw-btn` classes cover dialogs only.
- [ ] The i18n frame (`useT`, plural rules, formatting) is not shared: the copies differ from app to app and the texts are the apps'.

## Assumptions made (not confirmed)

- A single package with one stylesheet, not a monorepo, and no Tailwind in the library.
- `localStorage` key `widgets:apps:v1` for the apps cache; `apps.json` format `version: 1` (contract in `docs/apps-json.md`).
- The app switcher is a disclosure of links, not an ARIA menu; the profile menu is an ARIA menu.
- A language group is shown as segments up to three languages and a select above that.
- The current app is detected by `currentId`, else by matching the origin of the app's `url`.
- `labelsByLocale` wording for `ru`/`uk` copies the apps' existing settings strings where they exist and is otherwise written by the assistant.

## Asks from proj-rwx (added 2026-12-02, from its shell design `docs/design/shell-portal.md` in proj-rwx)

proj-rwx mounts `AppShell` from 768px up; phones keep its own tab bar and do not use the widgets. Priorities are proj-rwx's; none blocks it starting against a local tarball, only the second one has no workaround.

- [ ] High: contained scroll mode, e.g. `scroll="main"` (default `"page"`) plus a `mainRef`. RWX scrolls an inner container with sticky table headers; the widgets scroll the page. Until then RWX overrides three rules under a class passed through `className`.
- [ ] High: pass `defaultExpandedIds` (or an `expandAll`) from `AppShell` to `SideNav`. Without it the inactive group starts collapsed and the second list is two activations away. No workaround.
- [ ] High: scope `.pw :focus-visible` to the chrome and ship `styles.css` in a named cascade layer; today it overrides the host app's own focus rules for everything inside the shell.
- [ ] Medium: left, right and bottom safe-area insets on the sidebar and `main` (iPhone landscape, installed PWA).
- [ ] Medium: the skip link should be a button that focuses `main` and leaves the URL alone (it writes `#<id>`, which hash routers misread).
- [ ] Medium: document `--pw-header-h`, `--pw-sidebar-w` and the overridable `pw-*` class names as public API.
- [ ] Low: a `--pw-hairline` width variable (RWX uses 0.5px, the widgets 1px); sub-item indent aligned under the parent label.
- [x] Low to medium: an avatar `onError` fallback to the letter tile (done in 0.3.0: `Avatar`, used by `ProfileMenu`).
- [ ] Low: keep one tree when `hideChrome` toggles; export `useWide`.
- [ ] Prerequisite A1 for proj-rwx: publish `@davydov-vyacheslav/widgets` (done: name, `repository.url`, README `.npmrc` snippet; left: grant the `rwx` repository read access under the package's Manage Actions access). Until then proj-rwx's CI cannot install it.
