# Moving the planner to Google (Firebase): your steps

GitHub does the rest of the setup automatically (sign-in, database, photo storage, the web app, deploys)
once it has these. About 10 minutes, on a computer.

## 1. Create the project and turn on billing (5 min)
1. Go to https://console.firebase.google.com → **Create a project** → name it `family-trip-planner` → Google Analytics **off** → **Create**.
2. Bottom of the left sidebar: **Upgrade** → **Blaze** → add your card. Set a **$5 budget alert** when it asks.
   (Pay-as-you-go; a family's use should stay in the free allowance. It's required for sign-in emails at scale, the Claude function and photos.)

## 2. Make a key GitHub can use (3 min)
1. In Firebase: **gear icon → Project settings → Service accounts → Generate new private key → Generate key**. A `.json` file downloads.
2. Open https://console.cloud.google.com/iam-admin/iam (check the project at the top is `family-trip-planner`).
   Find the row `firebase-adminsdk-…`, click its **pencil**, **Add another role → Owner**, **Save**.

## 3. Add 3 secrets in GitHub (2 min)
At https://github.com/oneofusisdead69/family-trip-planner/settings/secrets/actions, click **New repository secret** three times:

| Name | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | the whole contents of the `.json` file (open it in a text editor, copy everything). Then delete the file. |
| `OWNER_EMAIL` | the email you'll sign in with |
| `ANTHROPIC_API_KEY` | a key from https://console.anthropic.com/settings/keys (set a monthly limit under Billing) |

## 4. Tell Claude "done"
Claude starts the deploy, watches it and fixes anything that fails. When it's live, the flyer's QR code opens
the Google version: you sign in with your email, add the family's emails in **Planner settings → Family list**,
and import the current planner's data.
