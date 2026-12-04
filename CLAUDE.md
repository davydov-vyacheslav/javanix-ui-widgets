# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## State

A React component library, built and verified (lint, typecheck, 143 tests, library build, `npm pack` contents). Published to GitHub Packages as `@davydov-vyacheslav/widgets`; the version exists only as a git tag `vX.Y.Z` (`git tag -l`, see Publish in the README); no document states the current number. Open items: `TODO.md`.

## What this is

Shared UI for the sibling PWAs `proj-rwx` (RWX) and `proj-skill` (Skill Tree) in `/Users/davs/dev/temp/`; read their `CLAUDE.md` before changing anything that must fit them, and do not edit them from here without being asked. Decisions (owner, conversation of 2026-12-01):

- UI only. No dashboard service, no iframes, no micro-frontends, no shared backend, no shared user settings: each app is isolated. The only runtime sharing is a public static `apps.json` (contract in `docs/apps-json.md`).
- The language is stored by each app's own backend (the scheduler and server messages use it), so `LanguageSelect`/`SettingsPanel` only take a value and report a change.
- Each app renders the same header and the same left navigation component itself (the Google "one bar" pattern); the apps' own screens, routes and nav items stay theirs. Persistent cross-app navigation inside one page is not a goal.
- Published as an npm package, first to GitHub Packages, possibly to a private registry later. The scope is `@davydov-vyacheslav`.

## Commands

Node 24, npm, exact dependency versions, `legacy-peer-deps=true` in `.npmrc` (all as in the sibling frontends).

- `npm ci`; `npm run dev` (component gallery, :5173); `npm run build:gallery` (static gallery in `gallery-dist/`, `-- --base /<repo>/`; deployed by `pages.yml`); `npm run lint`; `npm run typecheck` (`tsc -b`, includes tests and playground); `npm test -- --run`; one file `npx vitest run src/SideNav.test.tsx`; `npm run build` (`vite build && tsc -p tsconfig.build.json`); `npm run check:dist` (guards that `react` and `react-dom` are imported by `dist/index.js`, not bundled; also part of `prepublishOnly`); `npm run format:check` / `npm run format`.
- `npm pack --dry-run` shows what would be published (`dist/`, `schema/`, `package.json`, README; check the count after a change).
- Never `npm publish` by hand, never put a token in a file: `.npmrc` holds only `legacy-peer-deps`, `.npmrc.example` references `${NODE_AUTH_TOKEN}`.

## Layout

`src/` components and hooks (`AppShell`, `AppHeader`, `AppSwitcher`, `ProfileMenu`, `SideNav`, `LanguageSelect`, `SettingsPanel`; `Dialog`, `ConfirmDialog`, `inertOutside`, `Avatar`, `Link`, `AccountDataSection`, `csrf.ts` (the CSRF middleware for openapi-fetch, no dependency on it); `apps.ts` = the `apps.json` reader, cache and `useApps`; `labels.ts`; `usePopover.ts`, `useWide.ts`; `styles.css`; `index.ts` is the typed public API, `lib.ts` the build entry that adds the CSS import), `src/test/` (setup, `setWide`), `playground/` (the component gallery: `Gallery.tsx` page, the AppShell demos are real shells in bordered boxes with `layout="wide"` and `"narrow"`, sample `public/apps.json`, never published), `index.html` (playground entry), `docs/` (`apps-json.md`, `apps.example.json`), `schema/apps.schema.json`, `.github/workflows/` (`ci.yml`, `publish.yml`, `pages.yml`).

## Conventions

- Match the siblings: React 19 + TS 6 + Vite 8 + Vitest 5 + ESLint 10 (react-hooks flat config) + Prettier (no semicolons, single quotes, 120 columns); `strict`, `noUncheckedIndexedAccess`, `verbatimModuleSyntax`; imports without file extensions; no emoji.
- Every user-facing string comes through `Labels` (English defaults; `ru` and `uk` catalogues use the wording of the apps' settings screens). Adding a string means adding it to all three catalogues (a test checks the keys).
- One stylesheet, classes prefixed `pw-`, no Tailwind (a library must not require consumers to scan it). Colours are `--pw-*` aliases of the host tokens (rwx and skill name them differently, see `styles.css`) with neutral fallbacks, light and dark, and the apps' `data-theme` override. Breakpoint 768px (`md`), sidebar 14rem, 44px targets, 2px `:focus-visible` outline, reduced motion respected.
- `react` and `react-dom` are peers and external in the build (`vite.config.ts`): a bundled copy of either breaks every consumer (`Dialog` uses `createPortal`).
- The only network call is `useApps` (GET `apps.json`, `credentials: 'omit'`); `ProfileMenu` and everything else make none. Every `localStorage` access is in `try/catch`. Entries from `apps.json` become links only for http(s) URLs.
- Tests: Vitest + Testing Library with `fireEvent` (no user-event, as in the siblings). jsdom has no `matchMedia`: the setup stub is narrow, use `setWide(true)` from `src/test/viewport.ts` for the sidebar layout. Inject `fetchImpl` into `AppSwitcher` instead of stubbing the global where possible.
- The ARIA patterns are deliberate: the app switcher is a disclosure (button plus a nav of links), the profile menu is a menu button (`role="menu"`, roving focus, Escape, Tab closes), the drawer is a modal dialog with the rest of the page `inert`.

## Gotchas

- In library mode Vite emits `dist/styles.css` only because the build entry `src/lib.ts` imports `./styles.css`; the JS does not import it, so consumers must `import '@scope/widgets/styles.css'` themselves. Keep the CSS import out of `src/index.ts`: `tsc` copies side-effect imports into `dist/index.d.ts`, where consumers (without `skipLibCheck`) fail with TS2882. `tsconfig.build.json` excludes `lib.ts`; the playground imports the stylesheet itself.
- Types are emitted by `tsc -p tsconfig.build.json` after `vite build` (no `vite-plugin-dts`); `tsconfig.build.json` excludes tests.
- Testing Library does not treat `inert` as hidden: with the drawer open there are two "...navigation" buttons (header and drawer), so scope queries (`within(banner)`, `within(dialog)`).
- A click on an `href` link in jsdom logs "Not implemented: navigation"; call `event.preventDefault()` in the `onNavigate` of the test.
- `SideNav` resets the user's open/close choices when `activeId` changes (the active item is never hidden); that is done with state adjusted during render, because the react-hooks lint rules forbid setting state in an effect.
- `version` in `package.json` is the placeholder `0.0.0`; `publish.yml` stamps the version from the tag. Do not bump it by hand.
