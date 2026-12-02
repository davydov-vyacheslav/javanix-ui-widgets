# TODO

Open items for the package, most important first. Nothing here is decided unless it says so.

## Repository

- [ ] `git init` is done (branch `main`), but **nothing is committed yet**. Review `git status`, make the first commit.
- [ ] Create the GitHub repository, add `origin`, push `main`. The package scope (below) must then be set to the lowercase GitHub owner.
- [ ] Enable GitHub Actions and run `ci.yml` once; then make it a required check and protect `main`.
- [ ] Add a `.gitattributes` (line endings) if the siblings use one.

## Before the first publish

- [ ] **Real package scope and registry.** `@todo-scope` (name and `repository.url` in `package.json`, `.npmrc.example`, README) is a placeholder; use the lowercase GitHub owner of the repository. The publish workflow fails while the scope differs from the repository owner. Decide GitHub Packages vs a private registry (only the registry URL changes). Remove the `"//"` note from `package.json` afterwards.
- [ ] License: `UNLICENSED` is a stand-in; decide (the siblings are private).
- [ ] Release process: versioning policy (semver, 0.x while the API settles), changelog, tag-then-publish as in `publish.yml`, who may tag. Consumers need a token with `read:packages` locally and in their CI/Docker builds (the apps build into one image, so the Docker build needs the token as a build secret).
- [ ] Check `publish.yml` and `ci.yml` on GitHub: they were written but never run (nothing was run against GitHub). Action versions (`checkout@v4`, `setup-node@v4`) were not looked up.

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
- [ ] `SettingsPanel` only has the language row; app settings (timezone, export, delete) stay in the apps. Decide whether a shared sign-out/account section belongs here.
- [ ] No Storybook; the playground is the only visual check. Add visual regression only if reviews keep finding regressions.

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
- [ ] Low to medium: an avatar `onError` fallback to the letter tile (a failed avatar load leaves a blank circle).
- [ ] Low: keep one tree when `hideChrome` toggles; export `useWide`.
- [ ] Prerequisite A1 for proj-rwx: publish `@davydov-vyacheslav/widgets` (rename in `package.json`, real `repository.url`, remove the `//` note, README `.npmrc` snippet, grant the `rwx` repository read access to the package). Until then proj-rwx's CI cannot install it.
