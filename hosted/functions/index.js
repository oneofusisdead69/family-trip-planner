// Callable Cloud Function `claude` (2nd gen): the planner's Claude research, done server-side so the
// Anthropic API key never reaches the browser.
//
// Request  (from firebase-shim.js sample/sample.json): { prompt: string, json: boolean, webSearch: boolean, modelTier?: string }
// Response: { text } when json is false, { json } (the parsed JSON value) when json is true.
// Errors (HttpsError codes the shim maps for the app):
//   unauthenticated / permission-denied -> not signed in or not on the family list   (app: "turned off")
//   resource-exhausted                  -> daily cap reached or Anthropic rate limit   (app: "too many requests")
//   anything else                       -> app: "something went wrong"
const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const logger = require('firebase-functions/logger');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');
const { getAuth } = require('firebase-admin/auth');
const Anthropic = require('@anthropic-ai/sdk');

initializeApp();
const db = getFirestore();

const ANTHROPIC_API_KEY = defineSecret('ANTHROPIC_API_KEY');
const MODEL = 'claude-sonnet-5-6';
// OWNER_EMAIL and DAILY_CAP come from functions/.env, written by tools/buildhosted.py from hosted/config.js.
const OWNER_EMAIL = String(process.env.OWNER_EMAIL || '').trim().toLowerCase();
const DAILY_CAP = Number(process.env.DAILY_CAP) || 15;
// Whole family, per day: a backstop on Anthropic spend.
const FAMILY_CAP = Number(process.env.FAMILY_CAP) || 100;
const MAX_PROMPT = 20000;

const lc = s => String(s || '').trim().toLowerCase();

async function checkMember(auth) {
  if (!auth || !auth.token || !auth.token.email || auth.token.email_verified !== true) {
    throw new HttpsError('unauthenticated', 'Sign in first.');
  }
  const email = lc(auth.token.email);
  const snap = await db.doc('meta/config').get();
  const cfg = snap.exists ? snap.data() : {};
  const isOwner = (OWNER_EMAIL && email === OWNER_EMAIL) || email === lc(cfg.ownerEmail);
  const members = Array.isArray(cfg.members) ? cfg.members.map(lc) : [];
  if (!isOwner && !members.includes(email)) throw new HttpsError('permission-denied', 'Not on the family list.');
  return email;
}

// signinLink: the organizer gets a family member's sign-in link to send by text, for when the
// sign-in email doesn't arrive (some providers, such as Cox/Yahoo, filter it). Organizer only, family list only.
const LINK_URL = /^https:\/\/(mf-vacation-planner\.com|www\.mf-vacation-planner\.com|[a-z0-9-]+\.github\.io)\/[^\s]*$/;
exports.signinLink = onCall({ maxInstances: 2 }, async req => {
  const email = await checkMember(req.auth);
  const snap = await db.doc('meta/config').get();
  const cfg = snap.exists ? snap.data() : {};
  const isOwner = (OWNER_EMAIL && email === OWNER_EMAIL) || email === lc(cfg.ownerEmail);
  if (!isOwner) throw new HttpsError('permission-denied', 'Only the organizer can make sign-in links.');
  const target = lc(req.data && req.data.email);
  const members = Array.isArray(cfg.members) ? cfg.members.map(lc) : [];
  if (!members.includes(target)) throw new HttpsError('invalid-argument', 'That email is not on the family list.');
  const url = req.data && typeof req.data.url === 'string' && LINK_URL.test(req.data.url) ? req.data.url.split('?')[0].split('#')[0] : 'https://mf-vacation-planner.com/';
  try {
    const link = await getAuth().generateSignInWithEmailLink(target, { url, handleCodeInApp: true });
    return { link };
  } catch (e) {
    logger.error('signinLink failed', { code: e && e.code, message: e && e.message });
    throw new HttpsError('internal', 'Could not make a sign-in link.');
  }
});

// One counter document per person per day (UTC): usage/<uid>_<YYYY-MM-DD>. Clients cannot read or write it.
async function countCall(uid, email) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.doc(`usage/${uid}_${day}`);
  const fam = db.doc(`usage/_family_${day}`);
  await db.runTransaction(async tx => {
    const [s, f] = await Promise.all([tx.get(ref), tx.get(fam)]);
    const n = s.exists ? Number(s.data().n) || 0 : 0;
    const fn = f.exists ? Number(f.data().n) || 0 : 0;
    if (n >= DAILY_CAP) throw new HttpsError('resource-exhausted', `Daily limit of ${DAILY_CAP} Claude searches reached. Try again tomorrow.`);
    if (fn >= FAMILY_CAP) throw new HttpsError('resource-exhausted', `The family's daily limit of ${FAMILY_CAP} Claude searches is reached. Try again tomorrow.`);
    tx.set(ref, { n: n + 1, email, day, at: Date.now() }, { merge: true });
    tx.set(fam, { n: fn + 1, day, at: Date.now() }, { merge: true });
  });
  return { ref, fam };
}

// A call that failed before Claude answered should not use up the day's allowance.
async function refundCall(refs) {
  if (!refs) return;
  const { FieldValue } = require('firebase-admin/firestore');
  await Promise.all([refs.ref, refs.fam].map(r => r.update({ n: FieldValue.increment(-1) }).catch(() => {})));
}

const SYSTEM_JSON = 'You research family vacations: destinations, places to stay, activities, restaurants and costs. '
  + 'Prefer current, verifiable facts. Reply with only the JSON value the user asks for: no prose before or after it, and no markdown code fences.';
const SYSTEM_TEXT = 'You research family vacations: destinations, places to stay, activities, restaurants and costs. Prefer current, verifiable facts.';

async function askClaude(prompt, { json, webSearch }) {
  const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY.value() });
  const messages = [{ role: 'user', content: prompt }];
  const params = {
    model: MODEL,
    max_tokens: 16000,
    system: json ? SYSTEM_JSON : SYSTEM_TEXT,
    output_config: { effort: 'medium' },
    // If Claude declines on a safety classifier, the API re-runs the request on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
  };
  if (webSearch) params.tools = [{ type: 'web_search_20260318', name: 'web_search', max_uses: 8 }];

  let resp;
  let container;
  // A long server-side search turn can stop with pause_turn: send it back unchanged to let it continue.
  for (let i = 0; i < 5; i++) {
    resp = await client.beta.messages.create({ ...params, messages, ...(container ? { container } : {}) });
    if (resp.container && resp.container.id) container = resp.container.id;
    if (resp.stop_reason !== 'pause_turn') break;
    messages.push({ role: 'assistant', content: resp.content });
  }
  if (resp.stop_reason === 'pause_turn') throw new HttpsError('deadline-exceeded', 'The search took too long. Try again.');
  if (resp.stop_reason === 'refusal') throw new HttpsError('failed-precondition', 'Claude could not help with that request.');
  const text = resp.content.filter(b => b.type === 'text').map(b => b.text).join('');
  if (resp.stop_reason === 'max_tokens') logger.warn('claude: hit max_tokens', { len: text.length });
  return text;
}

// Find the JSON value in the reply: the whole text, a fenced block, or the outermost {...} / [...].
function parseJson(text) {
  const t = String(text || '').trim();
  const tries = [t];
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(t);
  if (fence) tries.push(fence[1].trim());
  for (const [open, close] of [['{', '}'], ['[', ']']]) {
    const a = t.indexOf(open);
    const z = t.lastIndexOf(close);
    if (a >= 0 && z > a) tries.push(t.slice(a, z + 1));
  }
  for (const s of tries) {
    try { return JSON.parse(s); } catch (e) { /* try the next candidate */ }
  }
  return undefined;
}

exports.claude = onCall(
  { secrets: [ANTHROPIC_API_KEY], timeoutSeconds: 300, memory: '512MiB', maxInstances: 5, concurrency: 20 },
  async req => {
    const email = await checkMember(req.auth);
    const { prompt, json = false, webSearch = false } = req.data || {};
    if (typeof prompt !== 'string' || !prompt.trim()) throw new HttpsError('invalid-argument', 'Missing prompt.');
    if (prompt.length > MAX_PROMPT) throw new HttpsError('invalid-argument', 'Prompt is too long.');
    const refs = await countCall(req.auth.uid, email);

    let text;
    try {
      text = await askClaude(prompt, { json: !!json, webSearch: !!webSearch });
    } catch (e) {
      await refundCall(refs);
      if (e instanceof HttpsError) throw e;
      if (e instanceof Anthropic.RateLimitError) throw new HttpsError('resource-exhausted', 'Claude is busy. Try again in a minute.');
      if (e instanceof Anthropic.APIError) {
        logger.error('claude: API error', { status: e.status, message: e.message });
        throw new HttpsError('unavailable', 'Claude is not available right now. Try again.');
      }
      logger.error('claude: failed', e);
      throw new HttpsError('internal', 'Something went wrong.');
    }
    if (!json) return { text };
    const value = parseJson(text);
    if (value === undefined) {
      logger.warn('claude: reply was not JSON', { start: text.slice(0, 200) });
      throw new HttpsError('internal', 'Claude did not return a usable answer. Try again.');
    }
    return { json: value };
  },
);

