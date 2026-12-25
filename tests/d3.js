const {chromium}=require('playwright');
const mock=(role)=>`(()=>{const ROLE=${JSON.stringify(role)};const K='mockdb';const load=()=>JSON.parse(localStorage.getItem(K)||'{}');const store=()=>localStorage.setItem(K,JSON.stringify(DB));let DB=load();const subs={};
const snap=c=>({docs:Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const fire=c=>(subs[c]||[]).forEach(f=>setTimeout(()=>f(snap(c)),5));
const db={collection:c=>({onSnapshot:(f)=>{(subs[c]=subs[c]||[]).push(f);setTimeout(()=>f(snap(c)),10);return()=>{}}}),doc:path=>{const[c,id]=path.split('/');return{get:async()=>({exists:!!(DB[c]||{})[id],data:()=>JSON.parse(JSON.stringify(DB[c][id]))}),set:async d=>{(DB[c]=DB[c]||{})[id]=d;store();fire(c)},update:async d=>{if(!(DB[c]||{})[id])throw{code:"not_found"};DB[c][id]={...DB[c][id],...d};store();fire(c)},delete:async()=>{if(DB[c])delete DB[c][id];store();fire(c)}}}};
const user={id:async()=>ROLE.id,isOwner:async()=>ROLE.owner,profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:i==='mom'?'Mom':i==='kid'?'Sam':''}])),can:async()=>true};
const sample=ROLE.sample?Object.assign(async()=>({text:''}),{limits:async()=>({webSearch:true}),json:async(p)=>{const n=+(localStorage.getItem('calls')||0)+1;localStorage.setItem('calls',n);window.__p=p;return{items:Array.from({length:6},(_,i)=>({name:'Act '+n+'-'+i,category:'sights',why:'fun'}))}}}):null;
self.claude={use:async n=>n==='db'?db:n==='user'?user:n==='sample'?sample:null}})()`;
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
async function as(role,hash){const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(mock(role));await p.addInitScript(()=>localStorage.setItem('fvp-welcome','1'));await p.goto('file://'+require('path').resolve('index.html')+hash);await p.waitForTimeout(600);return p}
await ctx.addInitScript(()=>{if(!localStorage.mockdb)localStorage.mockdb=JSON.stringify({profiles:{mom:{owner:true,nick:'Mom',hh:'h1'}}})});
const p=await as({id:'mom',owner:true,sample:true},'#activities');await p.waitForTimeout(1000);
const names=()=>p.$$eval('#rank li .nm',l=>l.map(x=>x.textContent).slice(0,4));
console.log('before',await names());
await p.$eval('#rank',e=>e.scrollIntoView({block:'start'}));await p.waitForTimeout(200);const g=await p.$$('#rank .grip');const a=await g[0].boundingBox(),c=await (await p.$$('#rank li'))[3].boundingBox();
const x=a.x+a.width/2,y=a.y+a.height/2;
console.log('hit',await p.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.className+'|'+e.tagName+'|'+!!e.closest('dialog[open]')+'|'+document.querySelector('dialog[open]')?.id},[x,y]));
await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(50);
console.log('dragging',await p.$$eval('#rank li.drag',l=>l.length));
for(let i=1;i<=10;i++){await p.mouse.move(x,y+(c.y+c.height*0.75-a.y)*i/10);await p.waitForTimeout(20)}
await p.mouse.up();await p.waitForTimeout(400);
console.log('after',await names());
console.log('errs',errs);await b.close()})();
