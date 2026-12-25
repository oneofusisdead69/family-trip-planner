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
const p=await as({id:'mom',owner:true,sample:true},'#destination');
const over=async v=>{const w=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,wide:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1&&getComputedStyle(e).position!=='fixed'&&!e.closest('.scroll,.chips,dialog:not([open])')}).slice(0,3).map(e=>e.tagName+'.'+e.className+'#'+e.id)}));console.log(v,'overflow',w.sw>w.cw?`YES ${w.sw}>${w.cw}`:'no',w.wide.join(' '))};
// choose Maui
const choose=await p.$('[data-choose], [data-pick]');console.log('choose btn',!!choose);
await over('destination');await p.screenshot({path:'tests/out/destination.png',fullPage:false});
await p.click('#browse summary');await p.waitForTimeout(150);console.log('browse items',await p.$$eval('#bList .bi',l=>l.length));
await p.click('#hist summary');
for(const v of ['dates','stay','activities','food','review']){await p.evaluate(v=>location.hash=v,v);await p.waitForTimeout(500);await over(v);await p.screenshot({path:`tests/out/${v}.png`})}
await p.evaluate(()=>location.hash='destination');await p.waitForTimeout(400);
const cb=await p.$$('#places button');console.log('place buttons',await Promise.all(cb.slice(0,6).map(b=>b.textContent())));
console.log('errs',errs);await b.close()})();
