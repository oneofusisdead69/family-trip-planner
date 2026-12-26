#!/usr/bin/env bash
# One-time (and safe to re-run) Firebase setup, run by GitHub Actions with the FIREBASE_SERVICE_ACCOUNT key.
# The project, its Blaze plan and the key itself are made by the owner in the Firebase console; this does the rest:
#   APIs, Firestore, email-link sign-in, authorized domain, default Storage bucket, the web app.
# Writes the web app's (public) settings to $OUT_WEB_CONFIG.
# Needs: SA_FILE (service-account JSON), PAGES_DOMAIN, OUT_WEB_CONFIG. Uses gcloud, curl, python3, npx.
set -uo pipefail
P=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['project_id'])" "$SA_FILE")
REGION=${REGION:-us-west1}
FB="npx --yes firebase-tools@16"
echo "Project: $P"

gcloud auth activate-service-account --key-file="$SA_FILE" --project "$P" --quiet
TOKEN=$(gcloud auth print-access-token)
api() { curl -sS -H "Authorization: Bearer $TOKEN" -H "x-goog-user-project: $P" -H 'content-type: application/json' "$@"; echo; }

echo "::group::Enable APIs"
gcloud services enable --project "$P" \
  firebase.googleapis.com firestore.googleapis.com firebaserules.googleapis.com identitytoolkit.googleapis.com \
  iam.googleapis.com cloudbilling.googleapis.com || { echo "::error::Could not enable the basic Firebase services"; exit 1; }
if gcloud services enable --project "$P" firebasestorage.googleapis.com storage.googleapis.com cloudfunctions.googleapis.com \
  cloudbuild.googleapis.com run.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com \
  eventarc.googleapis.com pubsub.googleapis.com; then BILLING=1; else BILLING=0
  echo "::warning::Billing (Blaze plan) is not on yet, so photos and Claude searches are not set up. Upgrade the project in the Firebase console."; fi
echo "BILLING=$BILLING" >> "${GITHUB_ENV:-/dev/null}"
echo "::endgroup::"

echo "::group::Firestore"
if gcloud firestore databases describe --database='(default)' --project "$P" >/dev/null 2>&1; then echo "Firestore exists"
else gcloud firestore databases create --location="$REGION" --project "$P" --quiet || { echo "::error::Firestore could not be created"; exit 1; }; fi
echo "::endgroup::"

echo "::group::Sign-in: email link"
echo "initializeAuth:"; api -X POST "https://identitytoolkit.googleapis.com/v2/projects/$P/identityPlatform:initializeAuth" -d '{}' | head -c 600
CUR=$(api "https://identitytoolkit.googleapis.com/admin/v2/projects/$P/config")
BODY=$(python3 - "$CUR" "$PAGES_DOMAIN" "$P" <<'PY'
import json, sys
cur = json.loads(sys.argv[1] or '{}'); dom = sys.argv[2]; p = sys.argv[3]
ds = cur.get('authorizedDomains') or ['localhost', f'{p}.firebaseapp.com', f'{p}.web.app']
for dom in dom.split():
    if dom not in ds: ds.append(dom)
print(json.dumps({'signIn': {'email': {'enabled': True, 'passwordRequired': False}}, 'authorizedDomains': ds}))
PY
)
api -X PATCH "https://identitytoolkit.googleapis.com/admin/v2/projects/$P/config?updateMask=signIn.email.enabled,signIn.email.passwordRequired,authorizedDomains" -d "$BODY" \
  | python3 -c "import json,sys;d=json.load(sys.stdin);print('email sign-in:',d.get('signIn',{}).get('email'),'| domains:',d.get('authorizedDomains'),'| error:',d.get('error',{}).get('message'));sys.exit(0 if d.get('signIn',{}).get('email',{}).get('enabled') else 1)" \
  || { echo "::error::Could not turn on email sign-in"; exit 1; }
echo "::endgroup::"

echo "::group::Storage bucket"
api -X POST "https://firebasestorage.googleapis.com/v1alpha/projects/$P/defaultBucket" -d "{\"location\":\"$REGION\"}"
api "https://firebasestorage.googleapis.com/v1beta/projects/$P/buckets"
echo "::endgroup::"

echo "::group::Web app"
APPS=$($FB apps:list WEB --project "$P" --json 2>/dev/null || echo '{}')
APP=$(python3 -c "import json,sys;r=json.loads(sys.argv[1] or '{}').get('result') or [];print(r[0]['appId'] if r else '')" "$APPS")
if [ -z "$APP" ]; then
  OUT=$($FB apps:create WEB family-trip-planner --project "$P" --json)
  APP=$(python3 -c "import json,sys;print(json.loads(sys.argv[1])['result']['appId'])" "$OUT")
fi
echo "Web app: $APP"
$FB apps:sdkconfig WEB "$APP" --project "$P" --json > "$RUNNER_TEMP/sdk.json"
python3 - "$RUNNER_TEMP/sdk.json" "$OUT_WEB_CONFIG" <<'PY'
import json, re, sys
d = json.load(open(sys.argv[1]))
def find(o):
    if isinstance(o, dict):
        if 'apiKey' in o and 'appId' in o: return o
        for v in o.values():
            r = find(v)
            if r: return r
    if isinstance(o, str) and 'apiKey' in o:
        m = re.search(r'\{[\s\S]*\}', o)
        if m:
            try: return json.loads(m.group(0))
            except Exception: pass
    return None
c = find(d)
if not c: sys.exit('could not read the web app settings: ' + json.dumps(d)[:400])
json.dump(c, open(sys.argv[2], 'w'))
print('web config for', c.get('projectId'), 'bucket', c.get('storageBucket'))
PY
echo "::endgroup::"
