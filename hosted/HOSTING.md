# Hosting the planner on GitHub Pages + Firebase

## What you fill in
`hosted/config.js` (then commit; the build copies it into the site):

| Key | Where to find it |
|---|---|
| `ownerEmail` | Your email: the organizer account. |
| `firebase.apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` | Firebase console > Project settings > General > Your apps > Web app > config. |
| `functionsRegion` | Leave `us-central1` unless you change the function's region. |
| `dailyClaudeCap` | Claude searches per person per day (default 40). |

The Firebase web config is not secret; access is controlled by the rules.

GitHub repo secrets (Settings > Secrets and variables > Actions):
- `FIREBASE_SERVICE_ACCOUNT`: JSON key of a service account with roles Firebase Admin, Cloud Functions Admin,
  Service Account User, Secret Manager Admin and Firebase Rules Admin (Firebase console > Project settings >
  Service accounts > Generate new private key gives a key for the Admin SDK account; add the missing roles in Google Cloud IAM).
- `ANTHROPIC_API_KEY`: your Anthropic API key (Claude Console > API keys), on a separate pay-per-use account.

## One-time setup
1. Create a Firebase project and upgrade it to the **Blaze** plan (Cloud Functions and secrets need it; a family's
   use stays within the free allowance apart from Claude itself). Set a budget alert.
2. Add a Web app; copy its config into `hosted/config.js`.
3. **Authentication** > Sign-in method: enable **Email/Password** and its **Email link (passwordless sign-in)** option.
   Authentication > Settings > Authorized domains: add `<your-github-user>.github.io`.
4. **Firestore**: create the database (production mode). **Storage**: get started (default bucket).
   The first time storage rules deploy, Firebase asks to let Storage rules read Firestore (they check the family
   list). If the GitHub deploy fails on this, deploy once by hand (`cd hosted && npx firebase-tools deploy --only storage`)
   or accept the prompt shown in the Firebase console under Storage > Rules.
5. GitHub: Settings > Pages > Source: **GitHub Actions**. Add the two secrets above.
6. Push to `main`. The workflow builds `hosted/dist`, publishes it to Pages, and deploys rules, the function and
   the API key secret. The site is at `https://<user>.github.io/<repo>/`.
7. Open the site, sign in with `ownerEmail` (this creates the family list), then add everyone in
   **Planner settings > Family list**.

## Moving the current data over
The current planner data export (from the claude.ai artifact) will be provided by the owner as a JSON file shaped
`{"collection": {"docId": {...}}}`. To load it:
1. Sign in to the new site as the organizer once.
2. Open `https://<user>.github.io/<repo>/import-data.html`, choose the file, type each person's sign-in email next to
   their name (this keeps their votes, dates and profile theirs, and adds them to the family list), and press Import.
   Do this before the family starts using the new site, so nobody ends up with two entries.
3. `lib`/`libx` are skipped (the library ships with the site). Photos uploaded on claude.ai are not in the export;
   cards that had one show no picture until a photo is added again.
4. Regenerate `share-qr.png` for the new address.

## Local build and test
```
python3 tools/buildhosted.py      # writes hosted/dist, hosted/build, hosted/functions/.env, hosted/.firebaserc
node tests/hosted.js              # Playwright, fake Firebase; no network needed
```
To preview against the real project: `cd hosted/dist && python3 -m http.server 8080`, and add `localhost`
to the Authorized domains (it is there by default).

## Notes
- The Firebase JS SDK is pinned to 13.5.1 (gstatic CDN) in `firebase-shim.js` and `import-data.html`.
- The function runs on Node 22 (`firebase-admin` 14 requires Node 22, and Node 20 reached end of life in April 2026).
- Each deploy stores the API key as a new secret version; `npx firebase-tools functions:secrets:prune` cleans up old ones.
- Signing out: Planner settings > Family list > Sign out (organizer). Others can clear site data in the browser.
