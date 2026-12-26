// Added ideas get researched, with a spinner meanwhile. node tests/research.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const e2e=fs.readFileSync('tests/e2e.js','utf8');const m=e2e.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
let body=m[1].replace(/const sample=ROLE\.sample\?[^\n]*\n/,`const sample=ROLE.sample?Object.assign(async()=>({text:''}),{direct:true,limits:async()=>({webSearch:true}),json:async(p)=>{await new Promise(r=>setTimeout(r,ROLE.delay||2500));if(ROLE.fail)throw Object.assign(new Error('x'),{code:'boom'});window.__p=p;return{name:'Lake Como',region:'Italy',theme:'lake',why:'Grand villas and boat days. Best May to September.',bestFor:'Romantic lake luxury',travel:'LAX 14h one stop; SEA 13h one stop'}}}):null;\n`);
const mock=new Function('role','return `'+body+'`');
(async()=>{const b=await chromium.launch();const errs=[];const out=[];const ok=(n,c,x='')=>out.push(`${c?'PASS':'FAIL'} ${n} ${x}`);
for(const fail of [false,true]){
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},fs.readFileSync('tests/seed.json','utf8'));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mock({id:'mom',owner:true,sample:true,fail}));
await p.goto('file://'+path.resolve('index.html')+'#destination');await p.waitForTimeout(1500);
await p.evaluate(()=>{const f=document.querySelector('#placeForm');f.closest('details')&&(f.closest('details').open=true)});
await p.fill('#placeName','lake como');await p.press('#placeName','Enter');await p.waitForTimeout(600);
const card=()=>p.$$eval('#v-destination article',l=>l.map(a=>a.innerText).find(t=>/lake como/i.test(t))||'');
if(!fail){
  ok('spinner shows while researching',/Researching/.test(await card()),JSON.stringify(await card()));
  await p.locator('#v-destination article',{hasText:/lake como/i}).screenshot({path:'tests/out/research-running.png'});
  await p.waitForTimeout(3000);
  const t=await card();ok('details fill in after research',/Italy/.test(t)&&!/Researching/.test(t),JSON.stringify(t));
  const d=await p.evaluate(()=>Object.values(JSON.parse(localStorage.mockdb).places).find(x=>/como/i.test(x.name)));
  ok('saved research',d.research==='done'&&/Best May/.test(d.why)&&/LAX/.test(d.travel),JSON.stringify(d));
  ok('prompt mentions homes',/LAX|SEA|Los Angeles|Seattle/.test(await p.evaluate(()=>window.__p)));
} else {
  await p.waitForTimeout(3200);const t=await card();
  ok('failure shows Try again',/Try again/.test(t)&&!/Researching/.test(t),JSON.stringify(t));
}
await ctx.close()}
ok('no page errors',!errs.length,errs.join('|'));console.log(out.join('\n'));await b.close()})();
// older idea with no research gets a "Look it up" button that runs it
(async()=>{const b=await chromium.launch();const errs=[];
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));seed.places=seed.places||{};seed.places.old1={trip:'main',name:'Santorini',by:'mom',at:1};
const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mock({id:'mom',owner:true,sample:true,delay:800}));
await p.goto('file://'+path.resolve('index.html')+'#destination');await p.waitForTimeout(1500);
const btn=p.locator('[data-research="old1"]');console.log((await btn.count())?'PASS old idea shows Look it up':'FAIL no Look it up button');
await btn.click();await p.waitForTimeout(200);
console.log(/Researching/.test(await p.locator('#v-destination article',{hasText:'Santorini'}).innerText())?'PASS spinner after tapping':'FAIL no spinner');
await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>JSON.parse(localStorage.mockdb).places.old1.research)==='done'?'PASS researched':'FAIL not researched');
console.log('errs',errs);await b.close()})();
