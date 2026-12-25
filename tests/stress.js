// Stress test: several family members at once, with the real server rules enforced.
// node tests/stress.js   (screenshots in tests/out/stress-*.png)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const OWNC=['avail','themes','pv','sv','act','av','profiles','ev','ok'],OWNERC=['libx','lib','cfg'];
const mock=(role)=>`(()=>{const ROLE=${JSON.stringify(role)};const OWNC=${JSON.stringify(OWNC)},OWNERC=${JSON.stringify(OWNERC)};
const K='mockdb';const load=()=>JSON.parse(localStorage.getItem(K)||'{}');let DB=load();const subs={};window.__refused=[];window.__writes=0;
const lat=()=>new Promise(r=>setTimeout(r,ROLE.lat||0));
const snap=c=>({docs:Object.entries(DB[c]||{}).map(([id,d])=>({id,exists:true,data:()=>JSON.parse(JSON.stringify(d))})),metadata:{fromCache:false}});
const fire=c=>(subs[c]||[]).forEach(f=>setTimeout(()=>f(snap(c)),5));
const store=()=>{localStorage.setItem(K,JSON.stringify(DB))};
addEventListener('storage',e=>{if(e.key===K){const old=DB;DB=load();for(const c of new Set([...Object.keys(old),...Object.keys(DB)]))if(JSON.stringify(old[c])!==JSON.stringify(DB[c]))fire(c)}});
const allowed=(c,id)=>{if(ROLE.level==='view')return false;if(ROLE.level==='owner')return true;if(OWNERC.includes(c))return false;if(OWNC.includes(c))return id===ROLE.id;return true};
const guard=async(c,id,op)=>{await lat();if(ROLE.offline)throw{code:'unavailable'};window.__writes++;if(!allowed(c,id)){window.__refused.push(op+' '+c+'/'+id);throw{code:'not-found',message:'not found'}}};
const db={collection:c=>({onSnapshot:(f)=>{(subs[c]=subs[c]||[]).push(f);setTimeout(()=>f(snap(c)),10+(ROLE.lat||0));return()=>{}}}),doc:p=>{const[c,id]=p.split('/');return{
 get:async()=>{await lat();if(ROLE.offline)throw{code:'unavailable'};const d=(DB[c]||{})[id];return{exists:!!d,data:()=>JSON.parse(JSON.stringify(d))}},
 set:async d=>{await guard(c,id,'set');DB=load();(DB[c]=DB[c]||{})[id]=JSON.parse(JSON.stringify(d));store();fire(c)},
 update:async d=>{await guard(c,id,'update');DB=load();if(!(DB[c]||{})[id])throw{code:'not-found'};DB[c][id]={...DB[c][id],...JSON.parse(JSON.stringify(d))};store();fire(c)},
 delete:async()=>{await guard(c,id,'delete');DB=load();if(DB[c])delete DB[c][id];store();fire(c)}}}};
const user={id:async()=>ROLE.id,isOwner:async()=>ROLE.level==='owner',can:async()=>ROLE.level!=='view',profiles:async ids=>Object.fromEntries(ids.map(i=>[i,{name:ROLE.names?.[i]||''}]))};
const assets=ROLE.level==='view'?null:{upload:async()=>({id:'asset_x'})};
self.claude={use:async n=>n==='db'?db:n==='user'?user:n==='assets'?assets:null}})()`;
const NASTY=['<img src=x onerror="window.__xss=1">','"><script>window.__xss=1</script>','🎄👵🏽 Grandma Rosé','A'.repeat(300),"O'Brien & \"Sons\"",'   ','٩(◕‿◕)۶ مرحبا','-1','99999999999','javascript:window.__xss=1'];
const out=[];const log=(...a)=>{console.log(...a);out.push(a.join(' '))};
(async()=>{const b=await chromium.launch();const seed=fs.readFileSync('tests/seed.json','utf8');
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s},seed);
const pages=[];
async function person(name,role,vp){const p=await ctx.newPage();if(vp)await p.setViewportSize(vp);p.errs=[];p.nm=name;
 p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/_blob|ERR_FILE/.test(m.text()))p.errs.push('console: '+m.text())});
 p.on('dialog',d=>{p.errs.push('DIALOG '+d.message());d.dismiss()});
 await p.addInitScript(mock(role));if(role.seenWelcome)await p.addInitScript(()=>localStorage.setItem('fvp-welcome','1'));
 await p.goto('file://'+path.resolve('index.html')+'#dates');await p.waitForTimeout(role.lat?900:1200);pages.push(p);return p}
const closeDlg=async p=>{for(let i=0;i<3;i++){const o=await p.$$eval('dialog',l=>l.filter(d=>d.open).map(d=>d.id)).catch(()=>[]);if(!o.length)return;if(o.includes('welcome')&&await vis(p,'#wGo'))await p.click('#wGo').catch(()=>{});else await p.keyboard.press('Escape');await p.waitForTimeout(250)}};
const shot=(p,n)=>p.screenshot({path:`tests/out/stress-${n}.png`});
const vis=async(p,sel)=>p.$$eval(sel,l=>l.filter(e=>e.offsetParent&&!e.disabled).length).catch(()=>0);
const toast=p=>p.$eval('#toast',e=>e.textContent).catch(()=>'');
const go=async(p,h)=>{await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(400)};
const overflow=p=>p.evaluate(()=>{const w=document.documentElement.clientWidth;return [...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return e.offsetParent&&r.width>0&&r.right>w+2&&getComputedStyle(e).position!=='fixed'}).slice(0,5).map(e=>(e.id||e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().right))});

// 1. Organizer
const mom=await person('Organizer',{id:'mom',level:'owner',seenWelcome:true,names:{mom:'Mom'}});
log('[organizer] opened; trips:',await mom.$$eval('#trips button, #trips option',l=>l.length).catch(()=>'?'));

// 2. Grandma: first open, welcome + name prompt, types nasty names
const gma=await person('Grandma',{id:'gma',level:'interact'},{width:320,height:568});
log('[grandma] welcome shown:',await gma.$eval('#welcome',e=>e.open||!!e.offsetParent).catch(()=>false));
if(await vis(gma,'#wGo'))await gma.click('#wGo');await gma.waitForTimeout(500);
const profOpen=await gma.$eval('#profDlg',e=>e.open).catch(()=>false);log('[grandma] name prompt opened:',profOpen);
if(profOpen){await gma.fill('#pNick',NASTY[0]+NASTY[2]);const opts=await gma.$$eval('#pHh option',l=>l.map(o=>o.value));if(opts[1])await gma.selectOption('#pHh',opts[1]);
 await gma.click('#profForm button[type=submit], #profForm .btn.sun').catch(e=>log('  save click failed',e.message.slice(0,80)));await gma.waitForTimeout(600)}
log('[grandma] profile saved:',await gma.evaluate(()=>JSON.stringify(JSON.parse(localStorage.mockdb).profiles?.gma||null).slice(0,160)));
// taps on calendar days
await gma.$eval('#cal',e=>e.scrollIntoView({block:'center'}));await gma.waitForTimeout(400);for(let k=1;k<7;k++){const d=(await gma.$$('#cal button[data-d]:not([disabled])'))[k];await d.tap().catch(()=>{});await gma.waitForTimeout(150)}
await gma.waitForTimeout(500);log('[grandma] avail after 6 taps:',await gma.evaluate(()=>JSON.stringify(JSON.parse(localStorage.mockdb).avail?.gma||null).slice(0,200)));
log('[grandma] overflow at 320px (dates):',JSON.stringify(await overflow(gma)));await shot(gma,'grandma-dates');

// 3. Guest with view-only access
const guest=await person('Guest',{id:'guest',level:'view',seenWelcome:true});
const before=await guest.evaluate(()=>localStorage.mockdb);
await guest.$eval('#cal',e=>e.scrollIntoView({block:'center'}));await guest.waitForTimeout(400);const gdays=await guest.$$('#cal button[data-d]:not([disabled])');for(const d of gdays.slice(3,6))await d.tap().catch(()=>{});await guest.waitForTimeout(300);
log('[guest] toast after tapping days:',await toast(guest),'| writes attempted:',await guest.evaluate(()=>window.__writes),'| db unchanged:',before===await guest.evaluate(()=>localStorage.mockdb));
log('[guest] name prompt opened (should not):',await guest.$eval('#profDlg',e=>e.open).catch(()=>false));

// 4. Two cousins at once: both add places and vote at the same time
const c1=await person('Cousin A',{id:'ca',level:'interact',seenWelcome:true,names:{ca:'Alex'}});
const c2=await person('Cousin B',{id:'cb',level:'interact',seenWelcome:true,names:{cb:'Bea'},lat:300});
for(const p of [c1,c2]){if(await p.$eval('#profDlg',e=>e.open).catch(()=>false)){await p.fill('#pNick',p.nm);const o=await p.$$eval('#pHh option',l=>l.map(o=>o.value));if(o[2])await p.selectOption('#pHh',o[2]);await p.click('#profForm .btn.sun').catch(()=>{});await p.waitForTimeout(300)}}
await closeDlg(c1);await closeDlg(c2);await go(c1,'#destination');await go(c2,'#destination');log('[cousins] add box visible:',await vis(c1,'#placeName'),await vis(c2,'#placeName'));
await Promise.all([c1,c2].map(async(p,i)=>{for(let k=0;k<3;k++){await p.fill('#placeName',`Place ${p.nm} ${k}`).catch(()=>{});await p.press('#placeName','Enter').catch(()=>{});await p.waitForTimeout(50)}}));
await c1.waitForTimeout(1500);log('[cousins] toasts:',await toast(c1),'|',await toast(c2),'| dialogs:',JSON.stringify(await c1.$$eval('dialog',l=>l.filter(d=>d.open).map(d=>d.id))),JSON.stringify(await c2.$$eval('dialog',l=>l.filter(d=>d.open).map(d=>d.id))));
const pl=await mom.evaluate(()=>Object.values(JSON.parse(localStorage.mockdb).places||{}).map(x=>x.name).filter(n=>/^Place Cousin/.test(n)));
log('[cousins] places saved after simultaneous adds:',pl.length,'of 6');
await go(mom,'#destination');await mom.waitForTimeout(800);
log('[organizer] sees cousin places live:',await mom.$$eval('#places article',l=>l.filter(a=>/Place Cousin/.test(a.innerText)).length));

// 5. Teen: fast random tapping everywhere, nasty text in every box
const teen=await person('Teen',{id:'teen',level:'interact',seenWelcome:true,names:{teen:'Sam'}});
if(await teen.$eval('#profDlg',e=>e.open).catch(()=>false)){await teen.fill('#pNick','Sam');await teen.click('#profForm .btn.sun').catch(()=>{})}
let clicks=0;for(const v of ['#dates','#destination','#stay','#activities','#food','#review']){await go(teen,v);
 const inputs=await teen.$$('input[type=text]:visible, input:not([type]):visible, textarea:visible, input[type=number]:visible, input[type=url]:visible');
 for(const [i,inp] of inputs.entries()){await inp.fill(NASTY[(i+clicks)%NASTY.length]).catch(()=>{});await inp.press('Enter').catch(()=>{})}
 for(let r=0;r<25;r++){const bs=await teen.$$('main button:visible, main a[href^="#"]:visible, main input[type=checkbox]:visible, #tabbar a:visible');if(!bs.length)break;
  const x=bs[Math.floor(Math.random()*bs.length)];await x.click({timeout:800,force:false}).catch(()=>{});clicks++;
  for(const dlg of ['#profDlg','#hhDlg','#cfgDlg','#tripDlg'])if(await teen.$eval(dlg,e=>e.open).catch(()=>false))await teen.keyboard.press('Escape');
  if(!teen.url().includes('index.html'))await teen.goBack()}
 if(!(await teen.evaluate(()=>location.hash)).startsWith(v))await go(teen,v)}
log('[teen] random clicks:',clicks,'| page errors:',teen.errs.length,'| refused writes:',JSON.stringify(await teen.evaluate(()=>window.__refused.slice(0,6))));
log('[xss] script ran on any page:',(await Promise.all(pages.map(p=>p.evaluate(()=>!!window.__xss).catch(()=>false)))).some(Boolean));

// 6. Organizer locks the trip; family member tries to change things
await go(mom,'#review');const lb=await mom.$$('main button');let lockBtn=null;const sr=await mom.$('main button:has-text("Start the review")');if(sr){await sr.click();await mom.waitForTimeout(500);log('[lock] after Start the review:',JSON.stringify(await mom.$$eval('main button',l=>l.filter(b=>b.offsetParent).map(b=>b.innerText.trim().slice(0,30)).slice(0,10))))}const lb2=await mom.$$('main button');for(const x of lb2){if(await x.isVisible()&&/lock/i.test(await x.innerText()))lockBtn=x}for(const x of lb){if(await x.isVisible()&&/lock/i.test(await x.innerText()))lockBtn=x}log('[lock] review buttons:',JSON.stringify(await mom.$$eval('main button',l=>l.filter(b=>b.offsetParent).map(b=>b.innerText.trim().slice(0,30)).slice(0,12))));
if(lockBtn){await lockBtn.click();await mom.waitForTimeout(500);let t=await toast(mom);
 const again=(await mom.$$('main button')).length;for(const x of await mom.$$('main button')){if(await x.isVisible()&&/lock|sure|yes/i.test(await x.innerText())&&!/back/i.test(await x.innerText())){const tx=await x.innerText();if(/tap again|sure|yes|confirm lock|lock it/i.test(tx)){await x.click();await mom.waitForTimeout(500)}}}
 t=await toast(mom);log('[lock] organizer toast:',t,'| trip locked in db:',await mom.evaluate(()=>JSON.stringify(Object.values(JSON.parse(localStorage.mockdb).trip||{}).map(x=>x.locked||x.status||null))))}else log('[lock] no Lock button found on review');
await go(c1,'#activities');await c1.waitForTimeout(500);await closeDlg(c1);log('[lock] family member sees locked banner:',await c1.$eval('#rvBanner',e=>e.offsetParent?e.innerText.slice(0,80):'(none)').catch(()=>'?'));const g=await c1.$('#rank .grip');if(g){await g.dispatchEvent('pointerdown');await c1.waitForTimeout(200)}
log('[lock] family member drag toast:',await toast(c1));
await go(c1,'#destination');await c1.fill('#placeName','Sneaky place').catch(()=>{});await c1.press('#placeName','Enter').catch(()=>{});await c1.waitForTimeout(500);
log('[lock] family member adds place on locked trip -> toast:',await toast(c1),'| saved:',await c1.evaluate(()=>Object.values(JSON.parse(localStorage.mockdb).places||{}).some(x=>x.name==='Sneaky place')));

// 7. Slow and offline phones
const slow=await person('Slow phone',{id:'slow',level:'interact',seenWelcome:true,lat:2500,names:{slow:'Uncle'}});
await slow.waitForTimeout(0);await shot(slow,'slow-loading');log('[slow] note while loading:',await slow.$eval('#note',e=>e.offsetParent?e.innerText.slice(0,100):'(hidden)').catch(()=>'?'));
await slow.waitForTimeout(3500);
const off=await person('Offline',{id:'off',level:'interact',seenWelcome:true,offline:true,names:{off:'Aunt'}});
if(await off.$eval('#profDlg',e=>e.open).catch(()=>false))await off.keyboard.press('Escape');
await off.$eval('#cal',e=>e.scrollIntoView({block:'center'}));await off.waitForTimeout(400);const od=await off.$$('#cal button[data-d]:not([disabled])');if(od[5]){await od[5].tap({timeout:3000}).catch(()=>{});await off.waitForTimeout(800)}
log('[offline] toast after tapping a day:',await toast(off));

// 8. Every screen at 320px and with big text
const big=await person('Big text',{id:'big',level:'interact',seenWelcome:true,names:{big:'Pop'}},{width:320,height:640});
await big.addStyleTag({content:'html{font-size:130%!important}'}).catch(()=>{});
if(await big.$eval('#profDlg',e=>e.open).catch(()=>false))await big.keyboard.press('Escape');
for(const v of ['#dates','#destination','#stay','#activities','#food','#review']){await go(big,v);const o=await overflow(big);if(o.length)log('[320px+big text]',v,'overflow:',JSON.stringify(o));await shot(big,'big-'+v.slice(1))}

log('\n== errors by person ==');for(const p of pages)log(p.nm,':',p.errs.length?JSON.stringify([...new Set(p.errs)].slice(0,5)):'none');
log('refused writes (app tried something the server would block):');for(const p of pages){const r=await p.evaluate(()=>window.__refused).catch(()=>[]);if(r.length)log(' ',p.nm,JSON.stringify([...new Set(r)].slice(0,8)))}
fs.writeFileSync('tests/out/stress.txt',out.join('\n'));await b.close()})();
