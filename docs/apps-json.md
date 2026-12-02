# The `apps.json` contract

The app switcher shows the apps listed in one public JSON file. There is no service behind it: the file is static,
served from any origin (for example next to the auth server's static assets or from an object store), and edited by
hand when an app is added or removed.

```json
{
  "version": 1,
  "apps": [
    {
      "id": "rwx",
      "name": "RWX",
      "url": "https://rwx.example.com/",
      "icon": "https://rwx.example.com/icon-192.png",
      "description": "Books, films, reminders"
    },
    { "id": "skill", "name": "Skill Tree", "url": "https://skill.example.com/" }
  ]
}
```

The same example lives in `docs/apps.example.json` (a test reads it), the schema in `schema/apps.schema.json`
(also exported by the package as `@scope/widgets/apps.schema.json`).

## Fields

| Field                | Required | Notes                                                                                             |
| -------------------- | -------- | ------------------------------------------------------------------------------------------------- |
| `version`            | yes      | `1`. A document with another version is ignored as a whole.                                       |
| `apps`               | yes      | Array; the array order is the display order.                                                      |
| `apps[].id`          | yes      | Non-empty and unique; the first of a repeated id wins. Matched by the switcher's `currentId`.     |
| `apps[].name`        | yes      | Shown in the switcher.                                                                            |
| `apps[].url`         | yes      | `http:` or `https:` only. A relative value resolves against the URL `apps.json` was fetched from. |
| `apps[].icon`        | no       | `http:`/`https:` URL of a square icon (shown at 32 px). A letter tile replaces a missing icon.    |
| `apps[].description` | no       | One short line under the name.                                                                    |

## How the reader treats the document

`parseApps(document, base)` is the reference reader:

- It returns `null` when the input is not a version 1 document at all (not an object, no `apps` array, other version);
  the caller then keeps what it already shows.
- It drops bad entries one by one (missing id or name, repeated id, a `url` that is not http(s) such as `javascript:`
  or `data:`), so one typo in the file does not empty the switcher. A bad `icon` is dropped, the entry stays.

## Fetching and caching

- The browser fetches the file with `GET`, `Accept: application/json`, `credentials: 'omit'`. It must therefore be
  public (no cookies) and, when it is on another origin than the app, served with `Access-Control-Allow-Origin`
  (`*` is fine).
- Stale-while-revalidate: the last good list is kept in `localStorage` (key `widgets:apps:v1`, changeable with the
  `cacheKey` prop) and shown immediately; the file is fetched on mount and a good response replaces the list and the
  cache. A failed, non-2xx or invalid response changes nothing.
- When there is neither a cache nor a response, the `fallback` list passed to the component is shown (a static list
  baked into the app is a reasonable value).
- Every storage access is wrapped in `try/catch`; without storage the list is simply fetched again.
- In an installed PWA add the file to the service worker with a network-first or stale-while-revalidate strategy if you
  want it to survive being offline before the first cache fill; the component's own cache already covers later visits.
