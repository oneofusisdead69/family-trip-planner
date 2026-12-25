# Hosted planner: architecture

The planner (`../index.html`) is a single-file app that gets every platform service through
`await self.claude.use(name)`. On claude.ai the platform provides those. Here, `firebase-shim.js`
provides the same services on Firebase, so the app file is used unchanged.

```
GitHub Pages (hosted/dist)                         Firebase project
  index.html  = ../index.html + 3 script tags  -->  Auth (email link)
  config.js, fvp-codec.js, firebase-shim.js    -->  Firestore (planner data, meta/config)
  libdocs/*.json  (destination library)        -->  Storage (photos/<id>)
  pc/*.svg        (postcards)                  -->  Cloud Function `claude` --> Anthropic API
```

## Files
| File | What it is |
|---|---|
| `config.js` | Firebase web config, owner email, function region, daily Claude cap. Strict JSON inside `window.FVP_CONFIG = {...}`. |
| `firebase-shim.js` | Sign-in card, family-list check, and the `self.claude.use()` services. Classic script; loads the Firebase SDK 13.5.1 from gstatic with `import()`. |
| `fvp-codec.js` | Wraps arrays-inside-arrays as `{__arr:[...]}` (Firestore cannot store them) and drops `undefined`. |
| `import-data.html` | Organizer-only page: loads a JSON backup into Firestore and links old member ids to emails. |
| `firestore.rules`, `storage.rules` | Rule templates. The build fills in `__OWNER_EMAIL__` and writes `build/*.rules`, which `firebase.json` deploys. |
| `functions/` | The `claude` callable function (Node 22, 2nd gen). |
| `../tools/buildhosted.py` | Builds `dist/`, `build/`, `functions/.env`, `.firebaserc`. |
| `../tests/hosted.js` | Playwright test with a fake in-memory Firebase. |

## Service contract (what the app relies on)
- **`use('db')`**: `collection(c).onSnapshot(fn, errFn)` (snapshots carry `metadata.fromCache`; the shim
  listens with `includeMetadataChanges` so the app always gets its server-confirmed snapshot);
  `doc('c/id').get() / set(obj) (replace) / update(obj) (top-level merge, `not-found` if missing) / delete()`.
  Firestore error codes are mapped: `permission-denied` -> `permission_denied` (the app undoes the change and
  says so), `resource-exhausted` or doc-too-large -> `quota_exceeded`, `unavailable`. `invalid_argument` is never
  produced, because the app reads it as "this person is view-only".
  `lib/<slug>` and the `libx` collection come from `dist/libdocs/` (static, read-only), not Firestore.
- **`use('user')`**: `id()` is the member id: `meta/config.ids[email]` when an imported member was linked to
  their old id, else the Firebase uid. `isOwner()`, `can()` (always true: everyone on the list edits),
  `profiles(ids)` -> `{id: {name}}` from `profiles/<id>.nick`, else the email's local part (from `who/<id>`).
- **`use('sample')`**: `sample.json(prompt, {modelTier, webSearch})` returns the parsed JSON;
  `sample(prompt)` returns `{text}`; `sample.limits()` returns `{webSearch: true, perDay}`. Function errors map to
  the app's codes: daily cap or rate limit -> `rate_limited`, not on the list -> `not_granted`.
  As before, only the organizer's browser runs searches; other members' requests queue in `req`.
- **`use('assets')`**: `upload(blob)` stores `photos/<id>` in Storage and returns `{id}`.
- Anything else (e.g. `ui`): `null`.

## Photos (`/_blob/<id>`)
The app writes `<img src="/_blob/<id>">` itself. The build rewrites the prefix `/_blob/` to `data:,_blob/`
(2 places), so the browser makes no request for it, and a MutationObserver in the shim replaces any `img` whose
src is `data:,_blob/<id>` (or `/_blob/<id>`) with the Storage download URL. URLs are cached in localStorage, so
re-renders swap instantly. CSS hides the image until then.

## Sign-in and access
1. Not signed in: the sign-in card asks for an email and sends a Firebase email link (email kept in
   localStorage, so opening the link on the same device signs in without asking again).
2. Signed in: the shim reads `meta/config` `{ownerEmail, members: [emails], ids: {email: memberId}}`.
   The owner (config.js `ownerEmail`) creates it on first visit. Anyone else must be in `members`,
   or they see "You're not on the family list yet".
3. While the card is up, the app's dialogs are held back (`showModal` is deferred) and no service resolves,
   so the app simply waits.

The organizer manages `members` in **Planner settings > Family list** (added by the shim, owner only).

## Rules summary
- Allowed = verified email in `meta/config.members`, or the owner.
- Per-user (`avail themes pv sv act av profiles ev ok who`): all members read; each writes only `<their id>`; owner writes all.
- Owner-only writes: `lib libx cfg meta`. Shared (`trip places stays acts eats costs req found`): members read/write.
- `usage` (Claude call counters): Cloud Function only.
- Storage `photos/<id>`: members read and create images under 8 MB; owner may delete.

## Claude function
`functions/index.js`: checks the caller is on the list, counts calls in `usage/<uid>_<date>` (cap from
config.js, default 40/day), calls `claude-sonnet-5-6` with the `web_search_20260318` tool when asked, resumes
`pause_turn`, and returns `{json}` or `{text}`. Server-side refusal fallback (`fallbacks: "default"`) is on.
The API key is the `ANTHROPIC_API_KEY` Cloud Functions secret.
