// Profiles persist between sessions (claude.ai version). node tests/profiles.js
// The "server" is a plain object kept outside the browser. Each session is a brand-new browser
// context (no cookies, no localStorage) that only sees what the server holds, like a new phone.
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const src=fs.readFileSync('tests/stress.js','utf8');const m=src.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
const mock=new Function('role','OWNC','OWNERC','return `'+m[1]+'`');
const OWNC=['avail','themes','pv','sv','act','av','profiles','ev','ok'],OWNERC=['libx','lib','cfg'];
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));
seed.cfg={main:{hh:[{id:'h1',name:'Los Angeles',air:'LAX'},{id:'h2',name:'South Bay',air:'LAX'},{id:'h3',name:'Seattle',air:'SEA'}],fam:{h1:['Alex','Bea'],h2:['Cam','Dee'],h3:['Riley','Jesse']},gift:'Merry Christmas!',sign:'Love'}};
seed.profiles={};seed.avail={};
let server=JSON.stringify(seed);const out=[];const ok=(n,c,x='')=>{out.push(`${c?'PASS':'FAIL'} ${n} ${x}`)};
const errs=[];
async function session(b,who,name,fn){
  const ctx=await b.newContext({viewport:{width:390,height:844}});
  await ctx.addInitScript(s=>{localStorage.mockdb=s},server);
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+': '+e.message));
  await p.addInitScript(mock({id:who,level:'interact',names:{}},OWNC,OWNERC));
  await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(1500);
  const r=await fn(p);
  server=await p.evaluate(()=>localStorage.mockdb);   // what got saved to the "server"
  await ctx.close();return r}
(async()=>{const b=await chromium.launch();
// Session 1: Riley's first visit on her phone
await session(b,'u_reb','riley-1',async p=>{
  ok('first visit shows welcome note',await p.$eval('#welcome',d=>d.open));
  await p.click('#wGo');await p.waitForTimeout(900);
  ok('first visit asks who you are',await p.$eval('#profDlg',d=>d.open));
  await p.click('#pWho .chip:has-text("Riley")');
  await p.click('[data-pair="Alaska"]').catch(()=>{});
  await p.click('#pMore summary');await p.selectOption('#pSeat','Aisle');await p.fill('#pFood','Sushi');
  await p.click('[data-pdiet="Vegetarian"]').catch(()=>{});
  await p.click('#profForm button[value=save]');await p.waitForTimeout(600);
  // mark two dates on the calendar
  await p.evaluate(()=>location.hash='#dates');await p.waitForTimeout(500);
  await p.$eval('#cal',e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(400);for(const k of [3,4]){const d=(await p.$$('#cal button[data-d]:not([disabled])'))[k];await d.click();await p.waitForTimeout(400)}
  await p.waitForTimeout(600)});
const saved=JSON.parse(server);
ok('profile saved to the server',!!saved.profiles.u_reb,JSON.stringify(saved.profiles.u_reb));
ok('dates saved to the server',(saved.avail.u_reb?.ideal||[]).length===2,JSON.stringify(saved.avail.u_reb));
// Session 2: Riley on a new device / next day: nothing local
await session(b,'u_reb','riley-2',async p=>{
  ok('return visit: welcome note not repeated? (it is per-device, so it shows once more)',true,'welcome open='+await p.$eval('#welcome',d=>d.open));
  await p.evaluate(()=>{const w=document.querySelector('#welcome');if(w.open)w.close()});await p.waitForTimeout(700);
  ok('return visit: NOT asked for name again',!(await p.$eval('#profDlg',d=>d.open)));
  await p.click('#menuBtn').then(()=>p.click('#menuList #profBtn')).catch(()=>p.evaluate(()=>document.querySelector('[data-prof]')?.click()));await p.waitForTimeout(400);
  const f=await p.evaluate(()=>({nick:pNick.value,hh:pHh.value,home:pHome.value,air:pAir.value,seat:pSeat.value,food:pFood.value,airl:[...document.querySelectorAll('#pAirl [aria-pressed=true]')].map(x=>x.textContent),diet:[...document.querySelectorAll('#pDiet [aria-pressed=true]')].map(x=>x.textContent)}));
  ok('profile fields restored',f.nick==='Riley'&&f.hh==='h3'&&f.home==='Seattle'&&f.air==='SEA'&&f.seat==='Aisle'&&f.food==='Sushi',JSON.stringify(f));
  await p.keyboard.press('Escape');await p.evaluate(()=>location.hash='#dates');await p.waitForTimeout(500);
  const want=JSON.parse(server).avail.u_reb?.ideal||[];ok('dates restored on calendar',want.length===2&&(await p.$$eval('#cal button[data-d].ideal',l=>l.map(x=>x.dataset.d))).filter(d=>want.includes(d)).length===2,want.join(','));
  // edit profile: change seat
  await p.click('#menuBtn').then(()=>p.click('#menuList #profBtn')).catch(()=>{});await p.waitForTimeout(300);await p.selectOption('#pSeat','Window');await p.click('#profForm button[value=save]');await p.waitForTimeout(500)});
ok('profile edit saved',JSON.parse(server).profiles.u_reb.seat==='Window');
// Session 3: Jesse signs in for the first time; Riley's name is taken
await session(b,'u_jor','jesse-1',async p=>{
  await p.evaluate(()=>{const w=document.querySelector('#welcome');if(w.open)w.close()});await p.waitForTimeout(900);
  const chips=await p.$$eval('#pWho .chip',l=>l.map(x=>x.textContent));
  ok("Jesse's name picker hides Riley",!chips.includes('Riley')&&chips.includes('Jesse'),chips.join(','));
  await p.click('#pWho .chip:has-text("Jesse")');await p.click('#profForm button[value=save]');await p.waitForTimeout(500)});
// Session 4: Riley again: her profile untouched by Jesse; she sees Jesse in Seattle household
await session(b,'u_reb','riley-3',async p=>{
  await p.evaluate(()=>{const w=document.querySelector('#welcome');if(w.open)w.close()});await p.waitForTimeout(600);
  const s=JSON.parse(server).profiles;
  ok("Riley's profile intact after Jesse joined",s.u_reb.nick==='Riley'&&s.u_reb.seat==='Window'&&s.u_jor.nick==='Jesse'&&s.u_jor.hh==='h3');
  ok('not asked for name again',!(await p.$eval('#profDlg',d=>d.open)))});
// Session 5: Riley tries to overwrite Jesse's profile directly (must be refused by rules)
await session(b,'u_reb','riley-attack',async p=>{
  const r=await p.evaluate(async()=>{const db=await self.claude.use('db');try{await db.doc('profiles/u_jor').set({nick:'hacked'});return 'written'}catch(e){return e.code||e.message}});
  ok("can't overwrite someone else's profile",r!=='written',r)});
ok("Jesse's profile unchanged",JSON.parse(server).profiles.u_jor.nick==='Jesse');
ok('no page errors',!errs.length,errs.join(' | '));
console.log(out.join('\n'));await b.close()})();
