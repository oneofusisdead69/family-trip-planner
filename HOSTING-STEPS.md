# Getting the planner hosted: your steps

Claude builds the code. These steps need your own accounts, so only you can do them.
About 20 minutes in total.

## 1. GitHub repository (2 min)
- Use the "New repository" form Claude opened, named `family-trip`.
- **Public** is easiest: GitHub Pages is free for public repositories. No passwords or keys go in the code; the family's data lives in Firebase.
- **Private** works too, but GitHub Pages on a private repository needs a paid GitHub plan (Pro, about $4 a month).

## 2. Firebase project (10 min), at https://console.firebase.google.com
1. **Add project**, name it `family-trip` (Google Analytics: off).
2. **Upgrade to the Blaze plan** (bottom-left, "Upgrade").
   - It's pay-as-you-go and needs a card. A family's use should fit the free allowance.
   - Set a budget alert of $5 when it asks.
   - Blaze is required for the server function that calls Claude, and for photo storage.
3. **Build → Authentication → Get started → Sign-in method → Email/Password**:
   - Turn on **Email link (passwordless sign-in)**.
   - Under **Settings → Authorized domains**, add `<your-github-username>.github.io`.
4. **Build → Firestore Database → Create database**: production mode, location `us-west1` (or nearest).
5. **Build → Storage → Get started**: production mode, same location.
6. **Project settings (gear) → General → Your apps → Web (</>)**:
   - Register the app as `family-trip`.
   - Copy the `firebaseConfig` block and paste it to Claude. It isn't secret.

## 3. Keys for automatic deploys (5 min). Never paste these into chat
1. **Firebase key:** in Firebase, go to **Project settings → Service accounts → Generate new private key**. That downloads a JSON file.
   - That key's account needs a few more permissions: at https://console.cloud.google.com/iam-admin/iam (your Firebase project), edit the `firebase-adminsdk` account and add **Cloud Functions Admin**, **Service Account User**, **Secret Manager Admin** and **Firebase Rules Admin**.
2. **Save it in GitHub:** in the repository, go to **Settings → Secrets and variables → Actions → New repository secret**.
   - Name: `FIREBASE_SERVICE_ACCOUNT`
   - Value: the whole JSON file's contents.
3. **Anthropic key:** create an API key at https://console.anthropic.com, then add another repository secret.
   - Name: `ANTHROPIC_API_KEY`
   - Value: the key.
   - Set a monthly spend limit in the Anthropic console.
4. **Turn on Pages:** in the repository, go to **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## 4. Tell Claude
- Your GitHub username.
- The `firebaseConfig` block.
- The family email addresses that should be allowed in. You can change these later in Planner settings.

Claude then pushes the code. GitHub deploys it automatically, and the planner is live at
`https://<your-github-username>.github.io/family-trip/`.
