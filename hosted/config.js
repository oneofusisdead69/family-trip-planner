// Site settings for the hosted planner. Fill in the values marked FILL_ME (see HOSTING.md).
// Leave ownerEmail empty: the organizer's email is the OWNER_EMAIL GitHub secret, so it stays private.
// Keep the part between the outer braces strict JSON: tools/buildhosted.py reads it.
window.FVP_CONFIG = {
  "ownerEmail": "",
  "functionsRegion": "us-central1",
  "dailyClaudeCap": 15,
  "live": false,
  "untilReadyUrl": "https://claude.ai/artifact/7cd2GvvEnd8KNMgHD3NpRL",
  "firebase": {
    "apiKey": "FILL_ME",
    "authDomain": "FILL_ME_PROJECT_ID.firebaseapp.com",
    "projectId": "FILL_ME_PROJECT_ID",
    "storageBucket": "FILL_ME_PROJECT_ID.firebasestorage.app",
    "messagingSenderId": "FILL_ME",
    "appId": "FILL_ME"
  }
};
