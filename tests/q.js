const {chromium}=require('playwright');
const mock=(role)=>`(()=>{const ROLE=${JSON.stringify(role)};const K='mockdb';const load=()=>JSON.parse(localStorage.getItem(K)||'{}');const store=()=>localStorage.setItem(K,JSON.stringify(DB));let DB=load();const subs={};
const snap=c=>({docs:Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const fire=c=>(subs[c]||[]).forEach(f=>setTimeout(()=>f(snap(c)),5));
const db={collection:c=>({onSnapshot:(f)=>{(subs[c]=subs[c]||[]).push(f);setTimeout(()=>f(snap(c)),10);return()=>{}}}),doc:path=>{const[c,id]=path.split('/');return{get:async()=>({exists:!!(DB[c]||{})[id],data:()=>JSON.parse(JSON.stringify(DB[c][id]))}),set:async d=>{(DB[c]=DB[c]||{})[id]=d;store();fire(c)},update:async d=>{if(!(DB[c]||{})[id])throw{code:"not_found"};DB[c][id]={...DB[c][id],...d};store();fire(c)},delete:async()=>{if(DB[c])delete DB[c][id];store();fire(c)}}}};
const user={id:async()=>ROLE.id,isOwner:async()=>ROLE.owner,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='mom'?'Mom':i==='kid'?'Sam':''}])),can:async()=>true};
const sample=ROLE.sample?Object.assign(async()=>({text:''}),{limits:async()=>({webSearch:true}),json:async(p)=>{const n=+(localStorage.getItem('calls')||0)+1;localStorage.setItem('calls',n);window.__p=p;return{items:Array.from({length:6},(_,i)=>({name:'Act '+n+'-'+i,category:'sights',why:'fun'}))}}}):null;
self.claude={use:async n=>n==='db'?db:n==='user'?user:n==='sample'?sample:null}})()`;
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
async function as(role,hash){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(mock(role));await p.addInitScript(()=>localStorage.setItem('fvp-welcome','1'));await p.goto('file://'+require('path').resolve('index.html')+hash);await p.waitForTimeout(900);if(await p.isVisible('#profDlg'))await p.click('#profForm .btn.ghost');return p}
const kid={id:'kid',owner:false,sample:false},mom={id:'mom',owner:true,sample:true};
// mom sets up profile + destination
let p=await as(mom,'#destination');await p.fill('#placeName','Maui');await p.click('#placeForm button');await p.waitForTimeout(200);(await p.$$eval('[data-popen][aria-expanded=false]',l=>l.forEach(b=>b.click())),await p.waitForTimeout(200),await p.locator('[data-choose^=dest]').first().click());await p.waitForTimeout(300);
console.log('mom owner flag',await p.evaluate(()=>JSON.stringify([JSON.parse(localStorage.mockdb).profiles?.mom,JSON.parse(localStorage.mockdb).trip,JSON.parse(localStorage.mockdb).places])));await p.close();
// kid requests activities
p=await as(kid,'#activities');console.log('kid btn disabled?',await p.isDisabled('#suggestActs'));await p.click('#suggestActs');await p.waitForTimeout(300);
console.log('kid status:',await p.textContent('#aStatus'));console.log('toast:',await p.textContent('#toast'));
await p.click('#suggestActs');await p.waitForTimeout(200);console.log('again toast:',await p.textContent('#toast'));await p.close();
// mom opens -> queue runs
p=await as(mom,'#dates');await p.waitForTimeout(1500);console.log('mom toast:',await p.textContent('#toast'));
let d=await p.evaluate(()=>{const x=JSON.parse(localStorage.mockdb);return{acts:Object.keys(x.acts||{}).length,req:Object.values(x.req||{}),found:Object.values(x.found||{}).map(f=>[f.kind,f.items.length]),calls:localStorage.calls}});console.log(d);await p.close();
// kid deletes 2 acts, then suggests again -> served from cache, no call
p=await as(kid,'#activities');await p.locator('[data-del^="acts|"]').first().click();await p.waitForTimeout(100);await p.locator('[data-del^="acts|"]').first().click();await p.waitForTimeout(200);
await p.click('#suggestActs');await p.waitForTimeout(300);console.log('kid cache status:',await p.textContent('#aStatus'));
d=await p.evaluate(()=>{const x=JSON.parse(localStorage.mockdb);return{acts:Object.keys(x.acts||{}).length,req:Object.keys(x.req||{}).length,calls:localStorage.calls}});console.log(d);await p.screenshot({path:'q1.png'});await p.close();
// mom: suggest -> nothing new in cache -> calls Claude w/ exclusion; then fresh link
p=await as(mom,'#activities');await p.click('#suggestActs');await p.waitForTimeout(500);console.log('mom status:',await p.textContent('#aStatus'),'calls',await p.evaluate(()=>localStorage.calls),'excl?',await p.evaluate(()=>/earlier search/.test(window.__p||'')));
console.log(errs);await b.close()})();
