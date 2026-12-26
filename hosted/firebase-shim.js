// firebase-shim.js: gives the planner (index.html) the same `self.claude.use(name)` services it had on
// claude.ai, built on Firebase. Loaded as a classic script BEFORE the app script, so self.claude exists
// when the app asks for it; the Firebase SDK itself is loaded with dynamic import() from the gstatic CDN.
//
// Services (see hosted/README.md for the contract):
//   use('db')      Firestore, wrapped to the app's tiny API (collection().onSnapshot, doc().get/set/update/delete).
//                  lib/<slug> and libx are read from static JSON in libdocs/, not Firestore.
//   use('user')    id(), isOwner(), can(), profiles(ids), email(), signOut()
//   use('sample')  Claude through the `claude` Cloud Function: sample(prompt), sample.json(prompt, opts), sample.limits()
//   use('assets')  photo upload to Firebase Storage photos/<id>; returns {id}
//   anything else  null (the app tolerates it)
//
// Before any service resolves, the visitor must be signed in (email link) and on the family list.
// Until then a sign-in card covers the page and the app's dialogs are held back.
//
// Photos: the app writes <img src="/_blob/<id>">. tools/buildhosted.py rewrites that prefix to
// "data:,_blob/" (so the browser makes no network request for it), and a MutationObserver below swaps
// any such src for the Storage download URL (cached in localStorage).
(() => {
  'use strict';
  const CFG = window.FVP_CONFIG || {};
  const SDK_VERSION = '13.5.1';
  const CDN = `https://www.gstatic.com/firebasejs/${SDK_VERSION}/`;
  const LIB = 'libdocs/';
  const EMAIL_KEY = 'fvp-signin-email';
  const URL_KEY = 'fvp-blob-urls';
  const codec = window.FVPCodec;
  const lc = s => String(s || '').trim().toLowerCase();
  const ownerConst = lc(CFG.ownerEmail);
  // The public config carries only a SHA-256 of the organizer's email (ownerHash), never the email itself.
  const sha256 = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map(b => b.toString(16).padStart(2, '0')).join('');

  // ---------- errors in the shapes the app understands ----------
  const err = (code, message) => Object.assign(new Error(message || code), { code });
  function mapFsErr(e) {
    const c = String(e && e.code || '').replace(/^firestore\//, '');
    const m = String(e && e.message || '');
    if (c === 'not-found') return err('not-found', m);
    if (c === 'permission-denied' || c === 'unauthenticated') return err('permission_denied', m);
    if (c === 'resource-exhausted') return err('quota_exceeded', m);
    if (c === 'invalid-argument' && /size|too large|exceeds/i.test(m)) return err('quota_exceeded', m);
    if (c === 'invalid-argument') return err('invalid_data', m); // not 'invalid_argument': the app reads that as "view only"
    if (c === 'unavailable' || c === 'deadline-exceeded') return err('unavailable', m);
    return err(c || 'unknown', m);
  }

  // ---------- hold back the app's dialogs while the sign-in card is up ----------
  let gated = true;
  const heldDialogs = [];
  const realShowModal = HTMLDialogElement.prototype.showModal;
  HTMLDialogElement.prototype.showModal = function () {
    if (gated) { if (!heldDialogs.includes(this)) heldDialogs.push(this); return; }
    return realShowModal.call(this);
  };

  // ---------- sign-in card ----------
  const css = document.createElement('style');
  css.textContent = `
html.fvp-gated,html.fvp-gated body{overflow:hidden}
#fvpGate{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:var(--bg,#e6d7bb);color:var(--ink,#2d2a26);overflow:auto}
#fvpGate .fvp-card{background:var(--paper,#fffdf7);box-shadow:var(--shadow,0 6px 18px rgba(0,0,0,.18));border-radius:4px;padding:26px 24px 22px;max-width:420px;width:100%;transform:rotate(-1deg);font:16px/1.5 Nunito,Outfit,system-ui,sans-serif}
#fvpGate h1{font-family:Caveat,cursive;font-weight:700;font-size:42px;line-height:1;margin:0 0 6px}
#fvpGate h2{font-family:Caveat,cursive;font-weight:700;font-size:30px;line-height:1.1;margin:10px 0 4px}
#fvpGate p{margin:.4em 0}#fvpGate .meta{color:var(--mut,#5f5547);font-size:14px}
#fvpGate input{width:100%;font:inherit;font-size:17px;padding:11px 12px;border-radius:10px;border:1.5px solid var(--line,#b9a684);background:var(--card,#fff);color:inherit;margin:8px 0}
#fvpGate button{font:inherit;font-weight:700;border:0;border-radius:12px;min-height:46px;padding:10px 18px;cursor:pointer;background:var(--sun,#ffe066);color:#2d2a26}
#fvpGate button.ghost{background:transparent;color:inherit;text-decoration:underline;padding:6px 0;min-height:36px;font-weight:600}
#fvpGate .row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;margin-top:8px}
#fvpGate .err{color:var(--coral,#c0392b);font-weight:600}
img[src^="data:,_blob/"]{visibility:hidden}
#fvpFam ul{list-style:none;padding:0;margin:6px 0}#fvpFam li{display:flex;gap:8px;align-items:center;justify-content:space-between;padding:4px 0;border-bottom:1px dashed var(--line,#b9a684)}
#fvpFam li span{overflow-wrap:anywhere}#fvpFam .fvp-linkbox{background:#fff3b8;border-radius:10px;padding:10px 12px;margin:8px 0}#fvpFam .fvp-linkbox input{width:100%;box-sizing:border-box;font:inherit;font-size:14px;padding:8px;border-radius:8px;border:1px solid #c9b98f;margin:4px 0 8px}#fvpFam .fvp-linkbox .row{display:flex;gap:8px;flex-wrap:wrap}#fvpFam .fvp-add{display:flex;gap:8px;flex-wrap:wrap}#fvpFam .fvp-add input{flex:1 1 200px;font:inherit;font-size:16px;padding:9px 10px;border-radius:10px;border:1.5px solid var(--line,#b9a684);background:var(--paper,#fffdf7);color:inherit}`;
  document.head.appendChild(css);
  document.documentElement.classList.add('fvp-gated');
  const gate = document.createElement('div');
  gate.id = 'fvpGate';
  gate.setAttribute('role', 'dialog');
  gate.setAttribute('aria-modal', 'true');
  gate.setAttribute('aria-labelledby', 'fvpTitle');
  gate.innerHTML = '<div class="fvp-card"><h1 id="fvpTitle">Family vacation planner</h1><div id="fvpBody"><p class="meta">Loading…</p></div></div>';
  (document.body || document.documentElement).appendChild(gate);
  const gbody = gate.querySelector('#fvpBody');

  // Small DOM helper: h('p', {class:'meta'}, 'text', childNode)
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v);
    }
    for (const k of kids) if (k != null) el.append(k);
    return el;
  }
  function showCard(...nodes) { gbody.replaceChildren(...nodes); const f = gbody.querySelector('input,button'); if (f) f.focus(); }
  function showMessage(title, text) { showCard(h('h2', {}, title), h('p', {}, text)); }

  function ungate() {
    gated = false;
    gate.remove();
    document.documentElement.classList.remove('fvp-gated');
    for (const d of heldDialogs.splice(0)) if (d.isConnected && !d.open) realShowModal.call(d);
  }

  // Ask for an email address; resolves with it.
  function askEmail({ title, text, button, error }) {
    return new Promise(resolve => {
      const input = h('input', { type: 'email', autocomplete: 'email', inputmode: 'email', required: '', placeholder: 'you@example.com', 'aria-label': 'Email address' });
      input.value = localStorage.getItem(EMAIL_KEY) || '';
      const form = h('form', { onsubmit: e => { e.preventDefault(); const v = lc(input.value); if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) resolve(v); else input.focus(); } },
        h('h2', {}, title), h('p', {}, text), error ? h('p', { class: 'err', role: 'alert' }, error) : null,
        input, h('div', { class: 'row' }, h('button', { type: 'submit' }, button)));
      showCard(form);
    });
  }

  // ---------- Firebase loading ----------
  const configured = !!(CFG.firebase && CFG.firebase.apiKey && !/FILL_ME/.test(CFG.firebase.apiKey + CFG.firebase.projectId) && ((!!ownerConst && !/fill_me/.test(ownerConst)) || /^[0-9a-f]{64}$/.test(CFG.ownerHash || '')));
  let sdkP = null;
  function sdk() {
    return sdkP || (sdkP = Promise.all(['app', 'auth', 'firestore', 'storage', 'functions'].map(m => import(CDN + 'firebase-' + m + '.js')))
      .then(([app, auth, firestore, storage, functions]) => ({ app, auth, firestore, storage, functions })));
  }

  // Never wait forever: a step that takes too long shows what happened, with a way out.
  const within = (p, ms, what) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error(what + ' timed out'), { code: 'timeout', what })), ms))]);
  function stuck(title, text, A, auth) {
    showCard(h('h2', {}, title), h('p', {}, text),
      h('div', { class: 'row' },
        h('button', { type: 'button', onclick: () => location.reload() }, 'Try again'),
        A && auth ? h('button', { type: 'button', class: 'ghost', onclick: async () => { try { await A.signOut(auth); } catch (e) {} location.reload(); } }, 'Use a different email') : null));
    return new Promise(() => {});
  }
  function firstAuthState(A, auth) {
    return new Promise(resolve => { const off = A.onAuthStateChanged(auth, u => { off(); resolve(u); }); });
  }
  function nextSignedIn(A, auth) {
    return new Promise(resolve => { const off = A.onAuthStateChanged(auth, u => { if (u) { off(); resolve(u); } }); });
  }
  function cleanUrl() {
    const u = new URL(location.href);
    ['apiKey', 'oobCode', 'mode', 'lang', 'continueUrl', 'tenantId'].forEach(k => u.searchParams.delete(k));
    history.replaceState(history.state, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams : '') + u.hash);
  }

  // Sign-in screen loop: resolves once someone is signed in (in this tab or via the link in another tab).
  async function signIn(A, auth, problem) {
    const signedInElsewhere = nextSignedIn(A, auth);
    let error = problem;
    for (;;) {
      const asked = askEmail({ title: 'Sign in', text: "Type your email and we'll send you a sign-in link. No password needed.", button: 'Email me a link', error });
      const email = await Promise.race([asked, signedInElsewhere.then(() => null)]);
      if (email === null) return;
      try {
        const url = new URL(location.href); url.hash = '';
        await A.sendSignInLinkToEmail(auth, email, { url: url.toString(), handleCodeInApp: true });
        localStorage.setItem(EMAIL_KEY, email);
      } catch (e) {
        error = /invalid-email/.test(e && e.code) ? 'That email address does not look right.' : 'Could not send the link. Check your connection and try again.';
        continue;
      }
      const again = new Promise(resolve => showCard(
        h('h2', {}, 'Check your email'),
        h('p', {}, 'We sent a sign-in link to ', h('b', {}, email), '. Open it on this phone or computer. It can take a minute to arrive; check spam too. If the link opens inside your email app, tap the browser icon (or Open in Safari) to finish signing in there.'),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'ghost', onclick: () => resolve(true) }, 'Use a different email'))));
      if (await Promise.race([again, signedInElsewhere.then(() => null)]) === null) return;
      error = null;
    }
  }

  async function notAllowed(A, auth, email, reason) {
    showCard(
      h('h2', {}, reason === 'setup' ? "The planner isn't set up yet" : "You're not on the family list yet"),
      h('p', {}, 'You are signed in as ', h('b', {}, email), '.'),
      h('p', {}, reason === 'setup' ? 'The organizer needs to open the planner once to set it up. Try again after that.' : 'Ask the organizer to add this email address in Planner settings, then reload this page.'),
      h('div', { class: 'row' },
        h('button', { type: 'button', onclick: () => location.reload() }, 'Try again'),
        h('button', { type: 'button', class: 'ghost', onclick: async () => { await A.signOut(auth); location.reload(); } }, 'Use a different email')));
    return new Promise(() => {}); // stays here
  }

  // ---------- boot: sign in, check the family list, then build the services ----------
  async function boot() {
    if (!configured) { showMessage('Almost there', 'This copy of the planner has not been connected to Firebase yet. Fill in hosted/config.js and rebuild.'); return new Promise(() => {}); }
    let F;
    try { F = await within(sdk(), 25000, 'loading'); } catch (e) { return stuck("Can't load the planner", 'The page did not finish loading. Check your internet connection, then tap Try again.'); }
    const app = F.app.initializeApp(CFG.firebase);
    const auth = F.auth.getAuth(app);
    const A = F.auth;
    let problem = null;

    if (A.isSignInWithEmailLink(auth, location.href)) {
      let email = localStorage.getItem(EMAIL_KEY);
      if (!email) email = await askEmail({ title: 'Finish signing in', text: 'Type your email address to finish signing in. It must be the address the link was made for.', button: 'Finish signing in' });
      try { await A.signInWithEmailLink(auth, email, location.href); localStorage.setItem(EMAIL_KEY, email); }
      catch (e) { problem = /expired|invalid-action-code/.test(e && e.code) ? 'That sign-in link has expired or was already used. Send a new one.' : /invalid-email/.test(e && e.code) ? 'That email does not match the link. Send a new link.' : 'Could not finish signing in. Send a new link.'; }
      cleanUrl();
    }

    let u;
    try { u = await within(firstAuthState(A, auth), 15000, 'sign-in check'); } catch (e) { return stuck('Still checking your sign-in', 'This is taking too long. Tap Try again. If it keeps happening, close other tabs of the planner first.', A, auth); }
    if (!u) { await signIn(A, auth, problem); u = auth.currentUser; }
    showCard(h('p', { class: 'meta' }, 'Opening the family plan…'));
    const email = lc(u.email);
    if (!u.emailVerified) return notAllowed(A, auth, email);

    let fs;
    try {
      // Memory cache only: the persistent (IndexedDB) cache can hang on iPhone Safari, especially with two tabs open.
      fs = F.firestore.initializeFirestore(app, {
        ...(F.firestore.memoryLocalCache ? { localCache: F.firestore.memoryLocalCache() } : {}),
        ignoreUndefinedProperties: true,
      });
    } catch (e) { fs = F.firestore.getFirestore(app); }
    const FS = F.firestore;
    const cfgRef = FS.doc(fs, 'meta', 'config');
    let cfg;
    try {
      const s = await within(FS.getDoc(cfgRef), 20000, 'family list');
      cfg = s.exists() ? s.data() : null;
    } catch (e) {
      if (String(e && e.code).includes('permission-denied')) return notAllowed(A, auth, email);
      if (e && e.code === 'timeout') return stuck("Can't reach the family plan", 'The family plan did not answer in time. Check your connection, close any other planner tabs, then tap Try again.', A, auth);
      showMessage("Can't reach the family plan", 'Check your internet connection, then reload the page.');
      throw e;
    }
    const isOwner = (!!ownerConst && email === ownerConst) || (!!CFG.ownerHash && (await sha256(email)) === CFG.ownerHash) || (!!cfg && lc(cfg.ownerEmail) === email);
    if (!cfg) {
      if (!isOwner) return notAllowed(A, auth, email, 'setup');
      cfg = { ownerEmail: email, members: [], ids: {} };
      await FS.setDoc(cfgRef, cfg);
    }
    const members = (cfg.members || []).map(lc);
    if (!isOwner && !members.includes(email)) return notAllowed(A, auth, email);
    const ids = cfg.ids || {};
    const myId = typeof ids[email] === 'string' && ids[email] ? ids[email] : u.uid;

    // who/<id>: lets everyone show a name before someone sets a nickname
    const name = email.split('@')[0];
    FS.getDoc(FS.doc(fs, 'who', myId)).then(s => { if (!s.exists() || s.data().email !== email) return FS.setDoc(FS.doc(fs, 'who', myId), { email, name, at: Date.now() }); }).catch(() => {});

    const ctx = { F, app, auth, fs, FS, email, uid: u.uid, myId, isOwner, cfgRef };
    ctx.storage = F.storage.getStorage(app);
    ungate();
    if (isOwner) familyListUI(ctx);
    return ctx;
  }

  // ---------- use('db') ----------
  const staticCache = new Map();
  function fetchJson(path) {
    if (!staticCache.has(path)) {
      staticCache.set(path, fetch(path).then(r => {
        if (r.status === 404) return null;
        if (!r.ok) throw err('unavailable', 'HTTP ' + r.status);
        return r.json();
      }).catch(e => { staticCache.delete(path); throw e.code ? e : err('unavailable', String(e)); }));
    }
    return staticCache.get(path);
  }
  const readOnly = () => Promise.reject(err('permission_denied', 'The library is read-only here.'));
  function staticDoc(col, id) {
    const ok = /^[a-z0-9-]{1,80}$/.test(id);
    const path = col === 'lib' ? `${LIB}lib-${id}.json` : `${LIB}libx-${id}.json`;
    return {
      get: async () => {
        // Only fetch slugs the index knows, so a missing one is "not found" without a 404 in the console.
        const idx = ok ? await fetchJson(LIB + 'libx-index.json') : null;
        const d = idx && Object.prototype.hasOwnProperty.call(idx, id) ? (col === 'libx' ? idx[id] : await fetchJson(path)) : null;
        return { id, exists: !!d, data: () => d ? JSON.parse(JSON.stringify(d)) : undefined };
      },
      set: readOnly, update: readOnly, delete: readOnly,
    };
  }
  function staticLibx(fn, errFn) {
    let live = true;
    fetchJson(LIB + 'libx-index.json').then(idx => {
      if (!live) return;
      const docs = Object.entries(idx || {}).map(([id, d]) => ({ id, exists: true, data: () => JSON.parse(JSON.stringify(d)) }));
      fn({ docs, metadata: { fromCache: false } });
    }).catch(e => { if (live && errFn) errFn(e); });
    return () => { live = false; };
  }
  function makeDb(ctx) {
    const { fs, FS } = ctx;
    const wrap = d => ({ id: d.id, exists: true, data: () => codec.dec(d.data()) });
    const split = path => {
      const p = String(path).split('/');
      if (p.length !== 2 || !p[0] || !p[1]) throw err('invalid_data', 'Expected collection/id, got ' + path);
      return p;
    };
    return {
      collection(c) {
        return {
          onSnapshot(fn, errFn) {
            if (c === 'libx') return staticLibx(fn, errFn);
            if (c === 'lib') { fn({ docs: [], metadata: { fromCache: false } }); return () => {}; }
            return FS.onSnapshot(FS.collection(fs, c), { includeMetadataChanges: true },
              s => fn({ docs: s.docs.map(wrap), metadata: { fromCache: s.metadata.fromCache } }),
              e => { if (errFn) errFn(mapFsErr(e)); });
          },
        };
      },
      doc(path) {
        const [c, id] = split(path);
        if (c === 'lib' || c === 'libx') return staticDoc(c, id);
        const ref = FS.doc(fs, c, id);
        return {
          async get() {
            try { const s = await FS.getDoc(ref); return { id, exists: s.exists(), data: () => s.exists() ? codec.dec(s.data()) : undefined }; }
            catch (e) { throw mapFsErr(e); }
          },
          async set(obj) { try { await FS.setDoc(ref, codec.enc(obj || {})); } catch (e) { throw mapFsErr(e); } },
          async update(obj) {
            // Top-level merge. FieldPath keeps keys with dots from being read as nested paths.
            const e = codec.enc(obj || {});
            const ks = Object.keys(e);
            if (!ks.length) return;
            const rest = ks.slice(1).flatMap(k => [new FS.FieldPath(k), e[k]]);
            try { await FS.updateDoc(ref, new FS.FieldPath(ks[0]), e[ks[0]], ...rest); } catch (er) { throw mapFsErr(er); }
          },
          async delete() { try { await FS.deleteDoc(ref); } catch (e) { throw mapFsErr(e); } },
        };
      },
    };
  }

  // ---------- use('user') ----------
  function makeUser(ctx) {
    const { fs, FS } = ctx;
    const names = new Map();
    async function nameOf(id) {
      if (!names.has(id)) {
        names.set(id, (async () => {
          try {
            const p = await FS.getDoc(FS.doc(fs, 'profiles', id));
            const nick = p.exists() && typeof p.data().nick === 'string' ? p.data().nick.trim() : '';
            if (nick) return nick;
            const w = await FS.getDoc(FS.doc(fs, 'who', id));
            return w.exists() ? String(w.data().name || '') : '';
          } catch (e) { names.delete(id); return ''; }
        })());
      }
      return names.get(id);
    }
    return {
      id: async () => ctx.myId,
      isOwner: async () => ctx.isOwner,
      can: async () => true, // everyone on the family list can edit; view-only is not used here
      email: async () => ctx.email,
      profiles: async list => {
        const out = {};
        await Promise.all([...new Set(list || [])].filter(id => typeof id === 'string' && id && !id.includes('/')).map(async id => { out[id] = { name: await nameOf(id) }; }));
        return out;
      },
      signOut: async () => { await ctx.F.auth.signOut(ctx.auth); location.reload(); },
    };
  }

  // ---------- use('sample') ----------
  function makeSample(ctx) {
    const fns = ctx.F.functions.getFunctions(ctx.app, CFG.functionsRegion || 'us-central1');
    const call = ctx.F.functions.httpsCallable(fns, 'claude', { timeout: 300000 });
    async function run(prompt, opts, json) {
      try {
        const r = await call({ prompt: String(prompt), json, webSearch: !!(opts && opts.webSearch), modelTier: opts && opts.modelTier || 'default' });
        return r.data || {};
      } catch (e) {
        const c = String(e && e.code || '').replace(/^functions\//, '');
        if (c === 'resource-exhausted') throw err('rate_limited', e.message);
        if (c === 'permission-denied' || c === 'unauthenticated') throw err('not_granted', e.message);
        throw err(c === 'deadline-exceeded' || c === 'unavailable' ? 'unavailable' : 'failed', e && e.message);
      }
    }
    const sample = async (prompt, opts) => ({ text: String((await run(prompt, opts, false)).text || '') });
    sample.json = async (prompt, opts) => (await run(prompt, opts, true)).json;
    sample.limits = async () => ({ webSearch: true, perDay: CFG.dailyClaudeCap || 15 });
    sample.direct = true; // hosted: every member calls Claude through the function (no owner queue)
    return sample;
  }

  // ---------- use('assets') and /_blob/ pictures ----------
  let blobUrls = {};
  try { blobUrls = JSON.parse(localStorage.getItem(URL_KEY) || '{}') || {}; } catch (e) { blobUrls = {}; }
  const blobPending = new Map();
  const BLOB_RE = /^(?:data:,_blob\/|\/_blob\/)([A-Za-z0-9_-]{1,80})$/;
  function blobUrl(id) {
    if (blobUrls[id]) return Promise.resolve(blobUrls[id]);
    if (!blobPending.has(id)) {
      blobPending.set(id, ready.then(ctx => ctx.F.storage.getDownloadURL(ctx.F.storage.ref(ctx.storage, 'photos/' + id))).then(url => {
        blobUrls[id] = url;
        try { localStorage.setItem(URL_KEY, JSON.stringify(blobUrls)); } catch (e) { /* full: keep in memory */ }
        return url;
      }).catch(() => null));
    }
    return blobPending.get(id);
  }
  function fixImg(img) {
    const m = BLOB_RE.exec(img.getAttribute('src') || '');
    if (!m) return;
    const id = m[1];
    if (blobUrls[id]) { img.src = blobUrls[id]; return; }
    blobUrl(id).then(url => { if (url && BLOB_RE.test(img.getAttribute('src') || '')) img.src = url; });
  }
  function scan(node) {
    if (node.nodeType !== 1) return;
    if (node.tagName === 'IMG') fixImg(node);
    else if (node.querySelectorAll) node.querySelectorAll('img').forEach(fixImg);
  }
  new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'attributes') fixImg(r.target);
      else r.addedNodes.forEach(scan);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });

  function makeAssets(ctx) {
    const { F, storage } = ctx;
    const newId = () => { const a = new Uint8Array(20); crypto.getRandomValues(a); return Array.from(a, b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join(''); };
    return {
      async upload(blob) {
        const type = blob && blob.type || '';
        if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) throw err('unsupported_type', 'Please choose a JPEG, PNG, WebP or GIF photo.');
        if (blob.size > 8 * 1024 * 1024) throw err('quota_exceeded', 'That photo is too big.');
        const id = newId();
        try { await F.storage.uploadBytes(F.storage.ref(storage, 'photos/' + id), blob, { contentType: type, customMetadata: { by: ctx.myId } }); }
        catch (e) {
          const c = String(e && e.code || '');
          throw err(/quota/.test(c) ? 'quota_exceeded' : /unauthorized|unauthenticated/.test(c) ? 'permission_denied' : 'unavailable', e && e.message);
        }
        return { id };
      },
      url: blobUrl,
    };
  }

  // ---------- owner-only "Family list" section in Planner settings ----------
  function familyListUI(ctx) {
    const form = document.getElementById('cfgForm');
    if (!form || document.getElementById('fvpFam')) return;
    const { FS, cfgRef } = ctx;
    const list = h('ul', { 'aria-live': 'polite' });
    const input = h('input', { type: 'email', id: 'fvpFamEmail', placeholder: 'their@email.com', 'aria-label': 'Email to add', autocomplete: 'off' });
    const msg = h('p', { class: 'meta', role: 'status' });
    let cur = { members: [] };
    const draw = () => {
      list.replaceChildren(
        h('li', {}, h('span', {}, ctx.email + ' (you, organizer)')),
        ...(cur.members || []).map(m => h('li', {}, h('span', {}, m), h('button', { type: 'button', class: 'link', 'data-fvp-link': m }, 'Sign-in link'), h('button', { type: 'button', class: 'link', 'data-fvp-rm': m }, 'Remove'))));
    };
    const load = async () => { try { const s = await FS.getDoc(cfgRef); cur = s.exists() ? s.data() : { members: [] }; draw(); } catch (e) { msg.textContent = 'Could not load the family list.'; } };
    const saveMembers = async next => {
      try { await FS.updateDoc(cfgRef, { members: next }); cur = { ...cur, members: next }; draw(); return true; }
      catch (e) { msg.textContent = 'That did not save. Check your connection and try again.'; return false; }
    };
    const add = async () => {
      const v = lc(input.value);
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { msg.textContent = 'Type a full email address.'; input.focus(); return; }
      if ((cur.members || []).includes(v) || v === ctx.email) { msg.textContent = v + ' is already on the list.'; return; }
      if (await saveMembers([...(cur.members || []), v].sort())) { input.value = ''; msg.textContent = `Added ${v}. Send them this page's address; they sign in with that email.`; }
    };
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
    // Sign-in link to send by text, for when the email doesn't arrive.
    const linkBox = h('div', { class: 'fvp-linkbox', hidden: '' });
    list.addEventListener('click', async e => {
      const lb = e.target.closest('[data-fvp-link]');
      if (!lb) return;
      const m = lb.dataset.fvpLink;
      linkBox.hidden = false;
      linkBox.replaceChildren(h('p', { class: 'meta' }, `Making a sign-in link for ${m}…`));
      try {
        const fns = ctx.F.functions.getFunctions(ctx.app, CFG.functionsRegion || 'us-central1');
        const r = await ctx.F.functions.httpsCallable(fns, 'signinLink', { timeout: 30000 })({ email: m, url: location.origin + location.pathname });
        const link = r && r.data && r.data.link;
        if (!link) throw new Error('no link');
        const field = h('input', { type: 'text', readonly: '', value: link, 'aria-label': 'Sign-in link', onfocus: ev => ev.target.select() });
        const copy = h('button', { type: 'button', class: 'btn ghost', onclick: async () => { try { await navigator.clipboard.writeText(link); copy.textContent = 'Copied'; } catch (_) { field.focus(); field.select(); copy.textContent = 'Select and copy'; } } }, 'Copy link');
        const share = navigator.share ? h('button', { type: 'button', class: 'btn sun', onclick: () => navigator.share({ title: 'Family vacation planner', text: 'Tap to sign in to our family trip planner:', url: link }).catch(() => {}) }, 'Text it…') : null;
        linkBox.replaceChildren(
          h('p', {}, h('b', {}, `Sign-in link for ${m}`)),
          h('p', { class: 'meta' }, 'Send this to them by text. They open it on their phone and confirm their email address. It works once, so make a new one if it has been used or is old.'),
          field, h('div', { class: 'row' }, share, copy));
      } catch (err) {
        linkBox.replaceChildren(h('p', { class: 'meta' }, "Couldn't make a link right now. Try again in a minute."));
      }
    });
    list.addEventListener('click', async e => {
      const b = e.target.closest('[data-fvp-rm]');
      if (!b) return;
      const m = b.dataset.fvpRm;
      if (!b.dataset.armed) { b.dataset.armed = '1'; b.textContent = 'Tap again to remove'; setTimeout(() => { if (b.isConnected) { delete b.dataset.armed; b.textContent = 'Remove'; } }, 3000); return; }
      if (await saveMembers((cur.members || []).filter(x => x !== m))) msg.textContent = `Removed ${m}.`;
    });
    const fs = h('fieldset', { class: 'pf', id: 'fvpFam' },
      h('legend', {}, 'Family list'),
      h('p', { class: 'meta' }, 'Only these email addresses can open the planner.'),
      list,
      linkBox,
      h('div', { class: 'fvp-add' }, input, h('button', { type: 'button', class: 'btn ghost', id: 'fvpFamAdd', onclick: add }, 'Add')),
      msg,
      h('p', { class: 'meta' }, h('button', { type: 'button', class: 'link', onclick: () => makeUser(ctx).signOut() }, 'Sign out of this device')));
    const rows = form.querySelectorAll(':scope > .row');
    form.insertBefore(fs, rows.length ? rows[rows.length - 1] : null);
    // refresh whenever the settings dialog opens
    const dlg = document.getElementById('cfgDlg');
    if (dlg) new MutationObserver(() => { if (dlg.open) { msg.textContent = ''; load(); } }).observe(dlg, { attributes: true, attributeFilter: ['open'] });
    load();
  }

  // ---------- self.claude ----------
  const ready = boot();
  ready.catch(e => console.error('[planner] could not start', e));
  const services = {};
  const makers = { db: makeDb, user: makeUser, sample: makeSample, assets: makeAssets };
  self.claude = {
    use(name) {
      if (!makers[name]) return Promise.resolve(null);
      return services[name] || (services[name] = ready.then(ctx => makers[name](ctx)));
    },
  };
})();
