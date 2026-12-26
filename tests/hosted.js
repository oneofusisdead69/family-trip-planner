// Browser test for the self-hosted build (hosted/dist) with a fake, in-memory Firebase.
// Run from the repo root:  FVP_NO_REDIRECT=1 python3 tools/buildhosted.py && node tests/hosted.js
//
// The gstatic Firebase SDK URLs are routed to small stub modules (below). The stubs call back into this
// Node process through page.exposeBinding('__fake'), where one shared store plays the Firestore, Storage,
// Auth-link and Cloud Function backends. Its access checks are a JS port of hosted/firestore.rules, using
// the collection lists and owner email parsed from the built rules file.
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');

const DIST = path.resolve('hosted/dist');
const RULES = fs.readFileSync('hosted/build/firestore.rules', 'utf8');
const OWNER = 'mom@example.com';
const CDN = 'https://www.gstatic.com/firebasejs/13.5.1/';
const TEST_CONFIG = `window.FVP_CONFIG=${JSON.stringify({ ownerHash: require('crypto').createHash('sha256').update(OWNER).digest('hex'), functionsRegion: 'us-central1', dailyClaudeCap: 40, firebase: { apiKey: 'fake-key', authDomain: 'demo-fvp.firebaseapp.com', projectId: 'demo-fvp', storageBucket: 'demo-fvp.firebasestorage.app', appId: 'fake' } })};`;
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');

// ---------- rules port ----------
const list = name => { const m = new RegExp(`function ${name}\\(\\) \\{ return \\[([^\\]]*)\\]`).exec(RULES); if (!m) throw new Error('rules: no ' + name); return m[1].split(',').map(s => s.trim().replace(/'/g, '')); };
const PER_USER = list('perUser'), SHARED = list('shared');
const RULES_OWNER = /function ownerConst\(\) \{ return '([^']*)'/.exec(RULES)[1];
const lc = s => String(s || '').trim().toLowerCase();
const store = {};
const cfg = () => (store.meta && store.meta.config) || {};
const signedIn = a => !!(a && a.email && a.email_verified === true);
const isOwner = a => signedIn(a) && (lc(a.email) === OWNER || lc(a.email) === lc(cfg().ownerEmail));
const allowed = a => isOwner(a) || (signedIn(a) && (cfg().members || []).includes(lc(a.email)));
const myId = a => (cfg().ids || {})[lc(a.email)] || a.uid;
const canRead = (a, col) => col !== 'usage' && allowed(a);
const canWrite = (a, col, id) => col !== 'usage' && (isOwner(a) || (allowed(a) && (SHARED.includes(col) || (PER_USER.includes(col) && id === myId(a)))));
const clone = v => JSON.parse(JSON.stringify(v));
const links = [], uploads = {}, calls = [];
let PORT;

function fake(op, a) {
  if (op === 'sendLink') { const code = 'c' + links.length; links.push({ ...a, code }); return {}; }
  if (op === 'useLink') { const l = links.find(x => x.code === a.code); if (!l) return { error: 'auth/invalid-action-code' }; if (lc(l.email) !== lc(a.email)) return { error: 'auth/invalid-email' }; return { uid: 'u-' + lc(a.email).split('@')[0] }; }
  if (op === 'fs') {
    const { auth, col, id } = a;
    if (a.op === 'list') return canRead(auth, col) ? { docs: Object.entries(store[col] || {}).map(([k, v]) => [k, clone(v)]) } : { error: 'permission-denied' };
    if (a.op === 'get') { if (!canRead(auth, col)) return { error: 'permission-denied' }; const d = (store[col] || {})[id]; return d ? { exists: true, data: clone(d) } : { exists: false }; }
    if (!canWrite(auth, col, id)) return { error: 'permission-denied' };
    const c = store[col] || (store[col] = {});
    if (a.op === 'set') c[id] = a.merge ? { ...(c[id] || {}), ...clone(a.data) } : clone(a.data);
    else if (a.op === 'update') { if (!c[id]) return { error: 'not-found' }; c[id] = { ...c[id], ...clone(a.data) }; }
    else if (a.op === 'delete') delete c[id];
    return {};
  }
  if (op === 'upload') {
    const id = a.path.split('/')[1];
    if (!allowed(a.auth) || !/^photos\/[A-Za-z0-9_-]{1,80}$/.test(a.path) || a.size >= 8 * 1024 * 1024 || !/^image\/(jpeg|png|webp|gif)$/.test(a.type)) return { error: 'unauthorized' };
    uploads[id] = a; return {};
  }
  if (op === 'url') { const id = a.path.split('/')[1]; if (!allowed(a.auth)) return { error: 'unauthorized' }; return uploads[id] ? { url: `http://127.0.0.1:${PORT}/__fake/photo/${id}.png` } : { error: 'object-not-found' }; }
  if (op === 'call') {
    if (!signedIn(a.auth)) return { error: 'unauthenticated' };
    if (!allowed(a.auth)) return { error: 'permission-denied' };
    if (a.name === 'signinLink') { if (lc(a.auth.email) !== OWNER) return { error: 'permission-denied' }; if (!(cfg().members || []).includes(lc(a.data.email))) return { error: 'invalid-argument' }; const code = 'L' + (links.length + 1); links.push({ email: lc(a.data.email), url: a.data.url, code }); return { data: { link: `${a.data.url}?apiKey=fake-key&oobCode=${code}&mode=signIn&lang=en` } }; }
    calls.push(a.data);
    return { data: a.data.json ? { json: { items: [{ name: 'Fake idea', why: 'from the fake function' }] } } : { text: 'hello' } };
  }
  return { error: 'unknown-op' };
}

// ---------- stub SDK modules (run in the page) ----------
const authOf = 'const authOf=x=>{const u=x&&x._auth&&x._auth.currentUser;return u?{uid:u.uid,email:u.email,email_verified:!!u.emailVerified}:null};';
const STUBS = {
  'firebase-app.js': `export function initializeApp(options){return {options,name:'[DEFAULT]'}}`,
  'firebase-auth.js': `
const KEY='fakeAuthUser',subs=new Set();
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))}catch(e){return null}};
export function getAuth(app){if(!app._auth){const a=app._auth={app,currentUser:load()};addEventListener('storage',e=>{if(e.key===KEY){a.currentUser=load();subs.forEach(f=>f(a.currentUser))}})}return app._auth}
export function onAuthStateChanged(auth,cb){const f=u=>cb(u);subs.add(f);setTimeout(()=>{if(subs.has(f))cb(auth.currentUser)},0);return()=>subs.delete(f)}
const setUser=(auth,u)=>{auth.currentUser=u;if(u)localStorage.setItem(KEY,JSON.stringify(u));else localStorage.removeItem(KEY);subs.forEach(f=>f(u))};
export async function sendSignInLinkToEmail(auth,email,s){if(!s||!s.handleCodeInApp)throw Object.assign(new Error('x'),{code:'auth/argument-error'});await window.__fake('sendLink',{email,url:s.url})}
export function isSignInWithEmailLink(auth,href){return /[?&]oobCode=/.test(href)}
export async function signInWithEmailLink(auth,email,href){const r=await window.__fake('useLink',{email,code:new URL(href).searchParams.get('oobCode')});if(r.error)throw Object.assign(new Error(r.error),{code:r.error});setUser(auth,{uid:r.uid,email,emailVerified:true});return{user:auth.currentUser}}
export async function signOut(auth){setUser(auth,null)}
export const browserLocalPersistence={};`,
  'firebase-firestore.js': `${authOf}
class FirestoreError extends Error{constructor(code,m){super(m||code);this.code=code}}
export function initializeFirestore(app,settings){return app._fs=app._fs||{app,settings,subs:new Set()}}
export function getFirestore(app){return app._fs||initializeFirestore(app,{})}
export const persistentLocalCache=o=>({kind:'persistent',...o}),persistentMultipleTabManager=()=>({kind:'multi'});export const memoryLocalCache=()=>({kind:'memory'});
export class FieldPath{constructor(...s){this.segs=s}}
export const collection=(db,p)=>({db,path:p});
export function doc(db,...s){const p=s.join('/').split('/');if(p.length!==2)throw new FirestoreError('invalid-argument','bad path');return{db,col:p[0],id:p[1]}}
const call=async(db,op,a)=>{const r=await window.__fake('fs',{op,auth:authOf(db.app),...a});if(r&&r.error)throw new FirestoreError(r.error);return r};
const notify=(db,col)=>db.subs.forEach(l=>{if(l.col===col)l.refresh()});
function check(v,inArr){if(v===undefined&&!inArr)return;if(Array.isArray(v)){if(inArr)throw new FirestoreError('invalid-argument','Nested arrays are not supported');v.forEach(x=>check(x,true))}else if(v&&typeof v==='object')Object.values(v).forEach(x=>check(x,false))}
export function onSnapshot(q,opts,next,error){if(typeof opts==='function'){error=next;next=opts}
  const l={col:q.path,live:true,refresh:async()=>{try{const r=await call(q.db,'list',{col:q.path});if(l.live)next({docs:r.docs.map(([id,d])=>({id,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}})}catch(e){if(l.live&&error)error(e)}}};
  q.db.subs.add(l);setTimeout(l.refresh,0);return()=>{l.live=false;q.db.subs.delete(l)}}
export async function getDoc(r){const x=await call(r.db,'get',{col:r.col,id:r.id});return{id:r.id,exists:()=>!!x.exists,data:()=>x.exists?JSON.parse(JSON.stringify(x.data)):undefined}}
export async function setDoc(r,d,o){check(d);await call(r.db,'set',{col:r.col,id:r.id,data:d,merge:!!(o&&o.merge)});notify(r.db,r.col)}
export async function updateDoc(r,a,...rest){let p={};if(a instanceof FieldPath){const all=[a,...rest];for(let i=0;i<all.length;i+=2)p[all[i].segs.join('.')]=all[i+1]}else p=a;check(p);await call(r.db,'update',{col:r.col,id:r.id,data:p});notify(r.db,r.col)}
export async function deleteDoc(r){await call(r.db,'delete',{col:r.col,id:r.id});notify(r.db,r.col)}
export function writeBatch(){const ops=[];return{set(r,d){ops.push(()=>setDoc(r,d))},delete(r){ops.push(()=>deleteDoc(r))},async commit(){for(const o of ops)await o()}}}`,
  'firebase-storage.js': `${authOf}
export const getStorage=app=>({app}),ref=(st,p)=>({st,path:p});
export async function uploadBytes(r,blob,meta){const x=await window.__fake('upload',{auth:authOf(r.st.app),path:r.path,size:blob.size,type:(meta&&meta.contentType)||blob.type});if(x.error)throw Object.assign(new Error(x.error),{code:'storage/'+x.error});return{ref:r}}
export async function getDownloadURL(r){const x=await window.__fake('url',{auth:authOf(r.st.app),path:r.path});if(x.error)throw Object.assign(new Error(x.error),{code:'storage/'+x.error});return x.url}`,
  'firebase-functions.js': `${authOf}
export const getFunctions=(app,region)=>({app,region});
export function httpsCallable(f,name){return async data=>{const x=await window.__fake('call',{auth:authOf(f.app),name,data});if(x.error)throw Object.assign(new Error(x.error),{code:'functions/'+x.error});return{data:x.data}}}`,
};

// ---------- static server for hosted/dist ----------
const TYPES = { '.html': 'text/html', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png' };
const requested = [];
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  requested.push(u);
  if (u.startsWith('/__fake/photo/')) { res.writeHead(200, { 'content-type': 'image/png' }); return res.end(PNG); }
  if (u === '/config.js') { res.writeHead(200, { 'content-type': 'application/javascript' }); return res.end(TEST_CONFIG); }
  const p = path.join(DIST, u.endsWith('/') ? u + 'index.html' : u);
  if (!p.startsWith(DIST) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404, { 'content-type': 'text/html' }); return res.end(fs.readFileSync(path.join(DIST, '404.html'))); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

// ---------- test ----------
const results = [];
const errs = [];
function check(name, ok, extra) { results.push([ok ? 'PASS' : 'FAIL', name, extra || '']); console.log(ok ? 'PASS' : 'FAIL', name, extra || ''); }

async function newContext(b, signedInAs) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.exposeBinding('__fake', (src, op, a) => fake(op, a));
  await ctx.route('**/*', route => {
    const url = route.request().url();
    if (url.startsWith(CDN)) { const f = url.slice(CDN.length); return STUBS[f] ? route.fulfill({ status: 200, contentType: 'application/javascript', body: STUBS[f] }) : route.fulfill({ status: 404, body: '' }); }
    if (url.startsWith(`http://127.0.0.1:${PORT}/`)) return route.continue();
    if (/fonts\.(googleapis|gstatic)\.com/.test(url)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    return route.abort();
  });
  if (signedInAs) await ctx.addInitScript(u => { if (!localStorage.getItem('fakeAuthUser')) localStorage.setItem('fakeAuthUser', JSON.stringify(u)); localStorage.setItem('fvp-welcome', '1'); }, signedInAs);
  return ctx;
}
async function newPage(ctx, label) {
  const p = await ctx.newPage();
  p.on('pageerror', e => errs.push(`[${label}] pageerror: ${e.message}`));
  p.on('console', m => { if (m.type() === 'error' && !(label === '404' && /404/.test(m.text()))) errs.push(`[${label}] console: ${m.text()}`); });
  return p;
}
const gone = p => p.waitForSelector('#fvpGate', { state: 'detached', timeout: 8000 }).then(() => true, () => false);
// close any app dialog (welcome, "what should we call you") the way a person would
async function closeDialogs(p) {
  for (let i = 0; i < 4; i++) {
    const open = await p.$$eval('dialog', l => l.filter(d => d.open).map(d => d.id));
    if (!open.length) return;
    await p.keyboard.press('Escape');
    await p.waitForTimeout(200);
  }
}
async function tapDay(p) {
  await p.waitForTimeout(900); // the app asks new people for their name shortly after loading
  await closeDialogs(p);
  await p.evaluate(() => { location.hash = 'dates'; });
  await p.waitForTimeout(300);
  const d = p.locator('#cal button[data-d]:not([disabled])').nth(3);
  await d.scrollIntoViewIfNeeded();
  const day = await d.getAttribute('data-d');
  await d.click();
  await p.waitForTimeout(500);
  return day;
}

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  PORT = server.address().port;
  const BASE = `http://127.0.0.1:${PORT}/`;
  check('built rules owner placeholder is filled in', RULES_OWNER.length > 0 && !RULES_OWNER.includes('__'), RULES_OWNER);
  const b = await chromium.launch();
  try {
    // 0. Unconfigured build (real config.js with FILL_ME) shows the setup note
    {
      const ctx = await newContext(b);
      await ctx.route(BASE + 'config.js*', r => r.fulfill({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(path.join(DIST, 'config.js')) }));
      const p = await newPage(ctx, 'unconfigured');
      await p.goto(BASE);
      await p.waitForTimeout(500);
      check('unconfigured build shows "Almost there"', /Almost there/.test(await p.textContent('#fvpGate')));
      await ctx.close();
    }

    // 1. Owner, signed out: sign-in screen, email link, return link
    const owner = await newContext(b);
    const p = await newPage(owner, 'owner');
    await p.goto(BASE);
    const emailBox = await p.waitForSelector('#fvpGate input[type=email]', { timeout: 5000 }).then(() => true, () => false);
    check('signed out: sign-in screen appears', emailBox);
    await p.waitForTimeout(500);
    check('signed out: app dialogs (welcome) are held back', !(await p.$eval('#welcome', d => d.open)));
    check('signed out: no planner services yet', await p.evaluate(() => Promise.race([self.claude.use('db').then(() => 'db'), new Promise(r => setTimeout(() => r('waiting'), 300))])) === 'waiting');
    await p.fill('#fvpGate input[type=email]', 'Mom@Example.com');
    await p.click('#fvpGate button[type=submit]');
    await p.waitForSelector('text=Check your email', { timeout: 3000 });
    check('sign-in link requested for the typed email', links.length === 1 && links[0].email === OWNER && links[0].url === BASE, JSON.stringify(links[0]));
    check('email remembered in localStorage', (await p.evaluate(() => localStorage.getItem('fvp-signin-email'))) === OWNER);

    await p.goto(`${links[0].url}?apiKey=fake-key&oobCode=${links[0].code}&mode=signIn&lang=en#dates`);
    check('return link signs in and opens the planner', await gone(p));
    check('return link query is removed from the address bar', !/oobCode/.test(p.url()) && /#dates$/.test(p.url()), p.url());
    check('owner first visit creates meta/config', cfg().ownerEmail === OWNER && Array.isArray(cfg().members), JSON.stringify(cfg()));
    await p.waitForTimeout(600);
    check('held welcome dialog shows after sign-in', await p.$eval('#welcome', d => d.open));
    if (await p.$eval('#welcome', d => d.open)) await p.click('#wGo');
    await p.waitForSelector('#cfgBtn', { state: 'attached', timeout: 5000 }).catch(() => {});
    check('planner loads as owner (Planner settings button shown)', !!(await p.$('#cfgBtn')));
    check('who/<uid> records email and name', store.who && store.who['u-mom'] && store.who['u-mom'].name === 'mom');

    // 2. Calendar tap saves avail/<uid>
    const day = await tapDay(p);
    const av = (store.avail || {})['u-mom'];
    check('calendar tap saves avail/<uid>', !!av && JSON.stringify(av).includes(day), JSON.stringify(av));

    // 3. Library from static JSON
    await p.waitForTimeout(300);
    check('libx index served from libdocs/libx-index.json', requested.includes('/libdocs/libx-index.json'));
    const bCount = await p.textContent('#bCount').catch(() => '');
    check('library browse lists all 63 destinations', bCount.includes('63'), bCount);
    const lib = await p.evaluate(async () => { const db = await self.claude.use('db'); const a = await db.doc('lib/maui').get(); const z = await db.doc('lib/nowhere').get(); return { e: a.exists, name: a.exists && a.data().name, stays: a.exists && a.data().stays.length, z: z.exists }; });
    check('lib/<slug> get() reads libdocs/lib-<slug>.json', lib.e && lib.name === 'Maui' && lib.stays > 0 && lib.z === false && requested.includes('/libdocs/lib-maui.json'), JSON.stringify(lib));
    const libw = await p.evaluate(async () => { const db = await self.claude.use('db'); try { await db.doc('lib/maui').set({}); return 'wrote'; } catch (e) { return e.code; } });
    check('lib is read-only', libw === 'permission_denied', libw);

    // 4. db contract details
    const upd = await p.evaluate(async () => {
      const db = await self.claude.use('db');
      let r; try { await db.doc('places/zz').update({ a: 1 }); r = 'ok'; } catch (e) { r = e.code; }
      await db.doc('places/zz').set({ name: 'Z', grid: [[1, 2], [3]], 'a.b': 1, skip: undefined });
      return r;
    });
    check('update on a missing doc throws code not-found', upd === 'not-found', upd);
    check('nested arrays are stored wrapped (Firestore-safe)', JSON.stringify(store.places.zz.grid) === '[{"__arr":[1,2]},{"__arr":[3]}]', JSON.stringify(store.places.zz));
    const dbc = await p.evaluate(async () => {
      const db = await self.claude.use('db'); const out = {};
      await db.doc('places/zz').update({ 'x.y': 2, name: 'Z2' });
      out.data = (await db.doc('places/zz').get()).data();
      await db.doc('places/zz').delete(); out.after = (await db.doc('places/zz').get()).exists;
      return out;
    });
    check('set/update/get/delete round-trip (nested arrays, dotted keys, top-level merge)', JSON.stringify(dbc.data) === JSON.stringify({ name: 'Z2', grid: [[1, 2], [3]], 'a.b': 1, 'x.y': 2 }) && dbc.after === false, JSON.stringify(dbc));

    // 5. user service
    const us = await p.evaluate(async () => { const u = await self.claude.use('user'); return { id: await u.id(), owner: await u.isOwner(), can: await u.can('data.write'), prof: await u.profiles(['u-mom', 'u-unknown']) }; });
    check('user.id/isOwner/can/profiles', us.id === 'u-mom' && us.owner === true && us.can === true && us.prof['u-mom'].name === 'mom' && us.prof['u-unknown'].name === '', JSON.stringify(us));
    check('use("ui") resolves to null', (await p.evaluate(() => self.claude.use('ui'))) === null);

    // 6. Claude through the callable function
    const sm = await p.evaluate(async () => { const s = await self.claude.use('sample'); return { lim: await s.limits(), r: await s.json('Suggest things. JSON: {"items":[]}', { modelTier: 'default', webSearch: true }), t: await s('hi') }; });
    check('sample.limits() and sample.json() through the claude function', sm.lim.webSearch === true && sm.r.items[0].name === 'Fake idea' && sm.t.text === 'hello' && calls[0].webSearch === true && calls[0].json === true, JSON.stringify(sm));

    // 7. Owner adds a family member in Planner settings
    await p.click('#menuBtn').then(()=>p.click('#menuList #cfgBtn'));
    await p.waitForSelector('#fvpFam', { state: 'visible', timeout: 3000 }).catch(() => {});
    check('Planner settings has the owner-only Family list', await p.isVisible('#fvpFam'));
    await p.fill('#fvpFamEmail', 'Kid@Example.com');
    await p.click('#fvpFamAdd');
    await p.waitForTimeout(400);
    check('adding an email saves meta/config.members', (cfg().members || []).includes('kid@example.com'), JSON.stringify(cfg().members));
    check('Family list shows the new member', (await p.textContent('#fvpFam')).includes('kid@example.com'));
    await p.click('#cfgForm button[value=cancel]');

    // 8. Photos: upload to Storage, /_blob/ swapped for the download URL
    const ph = await p.evaluate(async () => {
      const a = await self.claude.use('assets');
      const bytes = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='), c => c.charCodeAt(0));
      const r = await a.upload(new Blob([bytes], { type: 'image/png' }));
      let bad; try { await a.upload(new Blob(['x'], { type: 'text/plain' })); } catch (e) { bad = e.code; }
      const img = document.createElement('img'); img.id = 'tblob'; img.src = 'data:,_blob/' + r.id; document.body.append(img);
      for (let i = 0; i < 40 && !img.src.startsWith('http'); i++) await new Promise(res => setTimeout(res, 50));
      await new Promise(res => img.complete ? res() : (img.onload = img.onerror = res));
      return { id: r.id, src: img.src, w: img.naturalWidth, bad };
    });
    check('assets.upload stores photos/<id> and returns {id}', /^[A-Za-z0-9]{20}$/.test(ph.id) && !!uploads[ph.id], ph.id);
    check('assets.upload rejects non-images with unsupported_type', ph.bad === 'unsupported_type', ph.bad);
    check('data:,_blob/<id> img is swapped to the Storage URL and loads', ph.src.includes('/__fake/photo/' + ph.id) && ph.w === 1, ph.src);
    check('build rewrote the app\'s /_blob/ references', !fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').includes('"/_blob/') && fs.readFileSync(path.join(DIST, 'index.html'), 'utf8').includes('data:,_blob/'));

    // 9. Non-owner member
    const kidCtx = await newContext(b, { uid: 'u-kid', email: 'kid@example.com', emailVerified: true });
    const k = await newPage(kidCtx, 'kid');
    await k.goto(BASE + '#dates');
    check('family member signs in and the planner loads', await gone(k));
    await k.waitForTimeout(800);
    check('member does not see Planner settings', !(await k.$('#cfgBtn')));
    const kday = await tapDay(k);
    check('member calendar tap saves avail/<their uid>', JSON.stringify((store.avail || {})['u-kid'] || {}).includes(kday), JSON.stringify(store.avail['u-kid']));
    const before = JSON.stringify(store.cfg || {});
    const kw = await k.evaluate(async () => {
      const db = await self.claude.use('db'); const r = {};
      const tryIt = async (path, d) => { try { await db.doc(path).set(d); return 'ok'; } catch (e) { return e.code; } };
      r.cfg = await tryIt('cfg/main', { style: 'value' });
      r.otherAvail = await tryIt('avail/u-mom', { ideal: [] });
      r.meta = await tryIt('meta/config', { ownerEmail: 'kid@example.com' });
      r.shared = await tryIt('places/kidplace', { name: 'Kid idea' });
      r.ownProfile = await tryIt('profiles/u-kid', { nick: 'Sam' });
      return r;
    });
    check('non-owner cannot write cfg (permission_denied)', kw.cfg === 'permission_denied' && JSON.stringify(store.cfg || {}) === before, JSON.stringify(kw));
    check("non-owner cannot write someone else's avail or meta/config", kw.otherAvail === 'permission_denied' && kw.meta === 'permission_denied');
    check('non-owner can write shared places and their own profile', kw.shared === 'ok' && kw.ownProfile === 'ok');
    const kidName = await p.evaluate(async () => (await (await self.claude.use('user')).profiles(['u-kid']))['u-kid'].name);
    check('profiles() prefers the nickname', kidName === 'Sam', kidName);

    // 10. Signed in but not on the list

    // 6b. Profiles persist between sessions: save on one device, sign in again by email link on a new one
    store.meta.config.members.push('aunt@example.com');
    store.cfg = store.cfg || {};
    store.cfg.main = { ...(store.cfg.main || {}), fam: { h1: ['Aunt Bea'] } };
    {
      const c1 = await newContext(b, { uid: 'u-aunt', email: 'aunt@example.com', emailVerified: true });
      const a = await newPage(c1, 'aunt-1');
      await a.goto(BASE);
      await gone(a);
      await a.waitForTimeout(1200);
      check('persist: new member is asked who they are', await a.$eval('#profDlg', d => d.open));
      await a.click('#pWho .chip:has-text("Aunt Bea")');
      check('persist: first-visit profile folds extra preferences', !(await a.$eval('#pMore', d => d.open)));
      await a.click('#pMore summary');
      await a.selectOption('#pSeat', 'Aisle');
      await a.fill('#pFood', 'Tacos');
      await a.click('#profForm button[value=save]');
      await a.waitForTimeout(600);
      const pr = (store.profiles || {})['u-aunt'] || {};
      check('persist: profile saved to Firestore', pr.nick === 'Aunt Bea' && pr.seat === 'Aisle' && pr.food === 'Tacos', JSON.stringify(pr));
      await c1.close();
    }
    {
      const c2 = await newContext(b); // a new phone: nothing stored, not signed in
      const a = await newPage(c2, 'aunt-2');
      await a.goto(BASE);
      await a.waitForSelector('#fvpGate input[type=email]', { timeout: 5000 });
      await a.fill('#fvpGate input[type=email]', 'aunt@example.com');
      await a.click('#fvpGate button[type=submit]');
      await a.waitForSelector('text=Check your email', { timeout: 3000 });
      const L = links[links.length - 1];
      await a.goto(`${L.url}?apiKey=fake-key&oobCode=${L.code}&mode=signIn&lang=en`);
      check('persist: signs in again on a new device', await gone(a));
      await a.waitForTimeout(800);
      if (await a.$eval('#welcome', d => d.open)) await a.click('#wGo');
      await a.waitForTimeout(1000);
      check('persist: not asked for their name again', !(await a.$eval('#profDlg', d => d.open)));
      await a.click('#menuBtn').then(()=>a.click('#menuList #profBtn'));
      await a.waitForTimeout(300);
      const f = await a.evaluate(() => ({ nick: pNick.value, hh: pHh.value, seat: pSeat.value, food: pFood.value }));
      check('persist: profile restored after signing in again', f.nick === 'Aunt Bea' && f.hh === 'h1' && f.seat === 'Aisle' && f.food === 'Tacos', JSON.stringify(f));
      await a.selectOption('#pSeat', 'Window');
      await a.click('#profForm button[value=save]');
      await a.waitForTimeout(500);
      check('persist: edits on the new device are saved', store.profiles['u-aunt'].seat === 'Window');
      await c2.close();
    }


    // 6c. Organizer makes a sign-in link (for when the email doesn't arrive); the member opens it on a new phone
    {
      await p.evaluate(() => location.hash = '');
      await closeDialogs(p);
      await p.click('#menuBtn'); await p.click('#menuList #cfgBtn');
      await p.waitForSelector('#fvpFam [data-fvp-link="aunt@example.com"]', { timeout: 5000 });
      await p.click('#fvpFam [data-fvp-link="aunt@example.com"]');
      await p.waitForSelector('#fvpFam .fvp-linkbox input', { timeout: 5000 });
      const link = await p.$eval('#fvpFam .fvp-linkbox input', i => i.value);
      check('link: organizer gets a sign-in link for a family member', /oobCode=/.test(link), link);
      await p.keyboard.press('Escape');
      const c3 = await newContext(b);
      const a = await newPage(c3, 'aunt-link');
      await a.goto(link);
      await a.waitForSelector('#fvpGate input[type=email]', { timeout: 5000 });
      check('link: new phone asks to confirm the email', /Finish signing in/.test(await a.textContent('#fvpGate')));
      await a.fill('#fvpGate input[type=email]', 'aunt@example.com');
      await a.click('#fvpGate button[type=submit]');
      check('link: opening the texted link signs them in', await gone(a));
      await c3.close();
    }

    const strangerCtx = await newContext(b, { uid: 'u-x', email: 'stranger@example.com', emailVerified: true });
    const s = await newPage(strangerCtx, 'stranger');
    await s.goto(BASE);
    await s.waitForTimeout(800);
    const st = await s.textContent('#fvpGate').catch(() => '');
    check('someone not on the family list sees the not-on-the-list screen', /not on the family list/.test(st) && st.includes('stranger@example.com'));
    check('the stranger got no data', await s.evaluate(() => Promise.race([self.claude.use('db').then(() => 'db'), new Promise(r => setTimeout(() => r('waiting'), 300))])) === 'waiting');

    // 11. Mapped legacy id (after import): user.id() returns the old id and rules follow it
    store.meta.config.ids = { 'kid@example.com': 'legacy-kid' };
    const k2 = await newPage(kidCtx, 'kid-mapped');
    await k2.goto(BASE + '#dates');
    await gone(k2);
    const mapped = await k2.evaluate(async () => { const u = await self.claude.use('user'); const db = await self.claude.use('db'); let w; try { await db.doc('avail/legacy-kid').set({ ideal: [] }); w = 'ok'; } catch (e) { w = e.code; } return { id: await u.id(), w }; });
    check('ids mapping: user.id() is the legacy id and its docs are writable', mapped.id === 'legacy-kid' && mapped.w === 'ok', JSON.stringify(mapped));

    // 12. 404 page
    const nf = await newPage(owner, '404');
    await nf.goto(BASE + 'nope/');
    check('unknown paths show the 404 page', /Wrong turn/.test(await nf.textContent('h1')));

    // 13. Import page (organizer)
    const im = await newPage(owner, 'import');
    im.on('dialog', d => d.accept());
    await im.goto(BASE + 'import-data.html');
    await im.waitForSelector('#pick:not([hidden])', { timeout: 5000 });
    const backup = { avail: { old1: { ideal: ['2027-01-02'], blocked: [] } }, profiles: { old1: { nick: 'Grandpa' } }, places: { px: { name: 'Imported', grid: [[1]] } }, lib: { maui: { name: 'x' } }, libx: { maui: {} } };
    await im.setInputFiles('#file', { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(backup)) });
    await im.waitForSelector('#review:not([hidden])');
    await im.fill('#people input[data-id="old1"]', 'Grandpa@Example.com');
    await im.click('#go');
    await im.waitForSelector('#status.ok', { timeout: 5000 }).catch(() => {});
    check('import page loads backup, skips lib/libx, links people', !!(store.avail.old1 && store.profiles.old1 && store.places.px) && JSON.stringify(store.places.px.grid) === '[{"__arr":[1]}]'
      && !(store.lib && store.lib.maui) && cfg().ids['grandpa@example.com'] === 'old1' && cfg().members.includes('grandpa@example.com') && store.who.old1.email === 'grandpa@example.com', await im.textContent('#status'));
  } catch (e) {
    check('test run finished without an exception', false, String(e && e.message || e).split('\n')[0]);
  } finally {
    check('no page errors or console errors', errs.length === 0, errs.slice(0, 5).join(' | '));
    await b.close();
    server.close();
    const failed = results.filter(r => r[0] === 'FAIL').length;
    console.log(`\n${results.length - failed}/${results.length} passed`);
    process.exitCode = failed ? 1 : 0;
  }
})();
