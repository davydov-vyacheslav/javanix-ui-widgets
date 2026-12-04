# Changelog

The version of a release is its git tag (`vX.Y.Z`, see Publish in the README); `package.json` keeps the placeholder `0.0.0`.

## 0.3.0 (to be tagged)

Added, extracted from the copies that the sibling apps kept (two apps had identical copies; the third has its own design for dialogs and keeps it, see TODO.md):

- `Dialog`: modal sheet (bottom sheet on phones, centred from 640px), rendered into `body`, page behind inert, focus in and back to the opener, Escape.
- `ConfirmDialog`: a `Dialog` for destructive actions (Cancel first, busy, error).
- `inertOutside` (reference counted), the helper behind `Dialog`.
- `Avatar` (picture or letter tile, falls back when the picture fails to load) and `initials`; `ProfileMenu` uses it, which answers the open ask "avatar `onError` fallback".
- `Link` and `isPlainLeftClick`: an anchor routed through the app's `onNavigate`.
- `createCsrfMiddleware`, `readCookie`, `CSRF_COOKIE`, `CSRF_HEADER`: the CSRF header on unsafe requests and the 401 hook for `openapi-fetch`, with no dependency on it.
- `AccountDataSection`: export and delete-account block with a confirmation, texts from `Labels`.
- `Labels`: `cancel`, `dataTitle`, `exportData`, `exporting`, `deleteAccount`, `deleteAccountTitle`, `deleteAccountConfirm`, `genericError` (en, ru, uk).
- Styles: `pw-btn`, `pw-btn--danger`, `pw-btn--danger-outline`, the dialog classes, the tokens `--pw-danger` and `--pw-on-danger` (from `--danger` and `--danger-fg`).

Changed: `ProfileMenu` shows the letter tile when its picture fails to load.

Nothing is removed or renamed. The new `Labels` keys have English defaults.
