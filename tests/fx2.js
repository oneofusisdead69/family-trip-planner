const {chromium}=require('playwright');
const mock=(role)=>`(()=>{const ROLE=${JSON.stringify(role)};const K='mockdb';const load=()=>JSON.parse(localStorage.getItem(K)||'{}');const store=()=>localStorage.setItem(K,JSON.stringify(DB));let DB=load();const subs={};
const snap=c=>({docs:Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const fire=c=>(subs[c]||[]).forEach(f=>setTimeout(()=>f(snap(c)),5));
const db={collection:c=>({onSnapshot:(f)=>{(subs[c]=subs[c]||[]).push(f);setTimeout(()=>f(snap(c)),10);return()=>{}}}),doc:path=>{const[c,id]=path.split('/');return{get:async()=>({exists:!!(DB[c]||{})[id],data:()=>JSON.parse(JSON.stringify(DB[c][id]))}),set:async d=>{(window.__ops=window.__ops||[]).push(["set",path,Object.keys(d)]);(DB[c]=DB[c]||{})[id]=d;store();fire(c)},update:async d=>{(window.__ops=window.__ops||[]).push(["update",path,d]);if(!(DB[c]||{})[id])throw{code:"not_found"};DB[c][id]={...DB[c][id],...d};store();fire(c)},delete:async()=>{if(DB[c])delete DB[c][id];store();fire(c)}}}};
const user={id:async()=>ROLE.id,isOwner:async()=>ROLE.owner,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='mom'?'Mom':i==='kid'?'Sam':''}])),can:async()=>true};
const sample=ROLE.sample?Object.assign(async()=>({text:''}),{limits:async()=>({webSearch:true}),json:async(p)=>{const n=+(localStorage.getItem('calls')||0)+1;localStorage.setItem('calls',n);window.__p=p;return{items:Array.from({length:6},(_,i)=>({name:'Act '+n+'-'+i,category:'sights',why:'fun'}))}}}):null;
self.claude={use:async n=>n==='db'?db:n==='user'?user:n==='sample'?sample:null}})()`;
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
const seed=require('fs').readFileSync('tests/seed.json','utf8');
async function as(role,hash){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});await p.addInitScript(mock(role));await p.addInitScript(()=>localStorage.setItem('fvp-welcome','1'));await p.goto('file://'+require('path').resolve('index.html')+hash);await p.waitForTimeout(900);return p}
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s},seed);
const o=await as({id:'mom',owner:true,sample:true},'#destination');
await o.$$eval('[data-popen][aria-expanded=false]',l=>l.forEach(b=>b.click()));await o.waitForTimeout(200);await o.click('text=Make this our destination');await o.waitForTimeout(300);
const k=await as({id:'kid',owner:false,sample:false},'#review');
// freeze kid's view of the trip: stop it hearing new trip snapshots
await k.evaluate(()=>{window.__freeze=true});
await o.evaluate(()=>location.hash='review');await o.waitForTimeout(300);
await o.click('[data-rv="start"]');await o.waitForTimeout(200);await o.click('[data-rv="lock"]');await o.click('[data-rv="lock"]');await o.waitForTimeout(300);
const tr=p=>p.evaluate(()=>Object.values(JSON.parse(localStorage.mockdb).trip)[0]);
console.log('owner locked:',(await tr(o)).status);
// simulate the kid's stale copy: kid page sends a going update as its own code would (field only)
const chip=await k.$('[data-going]');await chip.click();await k.waitForTimeout(300);
const t=await tr(o);console.log('after kid tap -> status',t.status,'lockedAt',!!t.lockedAt,'going',JSON.stringify(t.going));
console.log('kid sent:',JSON.stringify(await k.evaluate(()=>(window.__ops||[]).filter(x=>x[1].startsWith('trip')))));console.log('errs',errs);await b.close()})();
