# Moving the planner to Google (Firebase): your steps

GitHub is done: the repository is public and Pages is on. These steps need your Google login and card, so only you can do them.
About 20 minutes. Do them on a computer, not a phone.

## 1. Create the Firebase project (10 min), at https://console.firebase.google.com
1. **Create a project**, name it `family-trip-planner`. Turn Google Analytics **off**.
2. **Upgrade to the Blaze plan** (bottom-left of the sidebar, "Upgrade").
   - It's pay-as-you-go and needs a card. A family's use should fit the free allowance.
   - When it offers a budget alert, set it to $5.
   - Blaze is required for the server function that calls Claude, and for photo storage.
3. **Build → Authentication → Get started**:
   - On **Sign-in method**, choose **Email/Password**, turn on **Email link (passwordless sign-in)**, then **Save**.
   - On **Settings → Authorized domains**, click **Add domain** and enter `oneofusisdead69.github.io`.
4. **Build → Firestore Database → Create database**: production mode, location `us-west1`.
5. **Build → Storage → Get started**: production mode, same location.
6. **Project settings (gear icon, top left) → General → Your apps**:
   - Click the **Web** icon (`</>`) and register the app as `family-trip-planner`. Skip Hosting.
   - Copy the `firebaseConfig = { ... }` block and paste it to Claude. It isn't secret.

## 2. Add 3 secrets in GitHub (8 min). Never paste these into chat
They all go here: https://github.com/oneofusisdead69/family-trip-planner/settings/secrets/actions → **New repository secret**.

1. **`OWNER_EMAIL`**: the email you'll sign in with. It stays private; the public site only has a scrambled fingerprint of it.
2. **`FIREBASE_SERVICE_ACCOUNT`**: lets GitHub deploy the database rules and server function.
   - In Firebase, go to **Project settings → Service accounts → Generate new private key**. That downloads a JSON file.
   - That account needs four more permissions. Open https://console.cloud.google.com/iam-admin/iam (pick the project at the top) and click the pencil next to `firebase-adminsdk-…`. Add these roles, then **Save**:
     - **Cloud Functions Admin**
     - **Service Account User**
     - **Secret Manager Admin**
     - **Firebase Rules Admin**
   - Paste the whole JSON file's contents as the secret's value, then delete the downloaded file.
3. **`ANTHROPIC_API_KEY`**: for Claude searches.
   - Create a key at https://console.anthropic.com/settings/keys and paste it as the value.
   - Set a monthly spend limit under Billing ($20 is plenty).

## 3. Tell Claude "done" and paste the firebaseConfig block
Claude fills in the settings and pushes. GitHub then deploys everything, and the flyer's QR code starts opening the Firebase version.

## 4. Then, on the planner
1. Open the planner from the flyer link and sign in with your `OWNER_EMAIL` address.
2. Open **Planner settings → Family list** and add the other five people's email addresses. They live only in the database, never in the code.
3. Claude will give you a backup file of the current planner; import it at `…/family-trip-planner/import-data.html`.
