const {chromium}=require('playwright');
const mock=(role)=>`(()=>{const ROLE=${JSON.stringify(role)};const K='mockdb';const load=()=>JSON.parse(localStorage.getItem(K)||'{}');const store=()=>localStorage.setItem(K,JSON.stringify(DB));let DB=load();const subs={};
const snap=c=>({docs:Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const fire=c=>(subs[c]||[]).forEach(f=>setTimeout(()=>f(snap(c)),5));
const db={collection:c=>({onSnapshot:(f)=>{(subs[c]=subs[c]||[]).push(f);setTimeout(()=>f(snap(c)),10);return()=>{}}}),doc:path=>{const[c,id]=path.split('/');return{get:async()=>({exists:!!(DB[c]||{})[id],data:()=>JSON.parse(JSON.stringify(DB[c][id]))}),set:async d=>{(DB[c]=DB[c]||{})[id]=d;store();fire(c)},update:async d=>{if(!(DB[c]||{})[id])throw{code:"not_found"};DB[c][id]={...DB[c][id],...d};store();fire(c)},delete:async()=>{if(DB[c])delete DB[c][id];store();fire(c)}}}};
const user={id:async()=>ROLE.id,isOwner:async()=>ROLE.owner,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='mom'?'Mom':i==='kid'?'Sam':''}])),can:async()=>true};
const sample=ROLE.sample?Object.assign(async()=>({text:''}),{limits:async()=>({webSearch:true}),json:async(p)=>{const n=+(localStorage.getItem('calls')||0)+1;localStorage.setItem('calls',n);window.__p=p;return{items:Array.from({length:6},(_,i)=>({name:'Act '+n+'-'+i,category:'sights',why:'fun'}))}}}):null;
self.claude={use:async n=>n==='db'?db:n==='user'?user:n==='sample'?sample:null}})()`;
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
const seed=require('fs').readFileSync('tests/seed.json','utf8');
async function as(role,hash){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});await p.addInitScript(mock(role));await p.addInitScript(()=>localStorage.setItem('fvp-welcome','1'));await p.goto('file://'+require('path').resolve('index.html')+hash);await p.waitForTimeout(900);return p}
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s},seed);
const o=await as({id:'mom',owner:true,sample:true},'#destination');await o.waitForTimeout(500);
console.log('postcards on place cards',await o.$$eval('#places .pic.pc img',l=>l.map(i=>i.getAttribute('src')+' '+(i.naturalWidth>0))));
await o.locator('#places .card',{hasText:'Paris'}).locator('[data-popen]').first().click();await o.waitForTimeout(200);await o.locator('#places .card',{hasText:'Paris'}).locator('[data-choose]').click();await o.waitForTimeout(300);
for(const [v,b,s] of [['stay','suggestStays','#stays'],['food','suggestEats','#eats'],['activities','suggestActs','#acts']]){await o.evaluate(v=>location.hash=v,v);await o.waitForTimeout(300);await o.click('#'+b);await o.waitForTimeout(1200);console.log(v,await o.$$eval(s+' article h3',l=>l.slice(0,3).map(h=>h.textContent.trim())))}
console.log('errs',errs);await b.close()})();
