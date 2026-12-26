// Top-right dropdown menu. node tests/menu.js
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const src=fs.readFileSync('tests/stress.js','utf8');const m=src.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
const mock=new Function('role','OWNC','OWNERC','return `'+m[1]+'`');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));seed.profiles.mom.emoji='🌴';
(async()=>{const b=await chromium.launch();const errs=[];const out=[];const ok=(n,c,x='')=>out.push(`${c?'PASS':'FAIL'} ${n} ${x}`);
for(const [who,level] of [['mom','owner'],['kid','interact']]){
  const ctx=await b.newContext({...devices['iPhone 13']});
  await ctx.addInitScript(s=>{localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(mock({id:who,level,names:{mom:'Alex',kid:'Sam'}},['avail','themes','pv','sv','act','av','profiles','ev','ok'],['libx','lib','cfg']));
  await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(1500);
  const r=await p.$eval('#menuBtn',e=>{const x=e.getBoundingClientRect();return{right:innerWidth-x.right,top:x.top,txt:e.innerText}});
  ok(`${who}: menu button top right`,r.right<30&&r.top<30,JSON.stringify(r));
  ok(`${who}: old link row gone`,!(await p.$('#mineProg #profBtn')));
  await p.tap('#menuBtn');await p.waitForTimeout(200);
  const items=await p.$$eval('#menuList button',l=>l.map(x=>x.textContent.trim()));
  ok(`${who}: menu items`,items.includes('Your profile')&&items.includes('Households')&&items.includes('How it works')&&(level==='owner')===items.includes('Planner settings'),items.join(' | '));
  if(who==='mom')await p.screenshot({path:'tests/out/menu-open.png'});
  await p.tap('#menuList #profBtn');await p.waitForTimeout(400);
  ok(`${who}: Your profile opens, menu closes`,await p.$eval('#profDlg',d=>d.open)&&await p.$eval('#menuList',e=>e.hidden));
  await p.tap('#profDlg .dlgx');await p.waitForTimeout(200);
  await p.tap('#menuBtn');await p.tap('#menuList #hhBtn');await p.waitForTimeout(300);
  ok(`${who}: Households opens`,await p.$eval('#hhDlg',d=>d.open));await p.tap('#hhDlg .dlgx');
  if(level==='owner'){await p.tap('#menuBtn');await p.tap('#menuList #cfgBtn');await p.waitForTimeout(300);ok('owner: Planner settings opens',await p.$eval('#cfgDlg',d=>d.open));await p.tap('#cfgDlg .dlgx')}
  await p.tap('#menuBtn');await p.tap('#menuList #help');await p.waitForTimeout(300);ok(`${who}: How it works opens`,await p.$eval('#welcome',d=>d.open));await p.tap('#welcome .dlgx');
  await p.tap('#menuBtn');await p.waitForTimeout(100);await p.mouse.click(100,500);await p.waitForTimeout(200);
  ok(`${who}: tapping elsewhere closes the menu`,await p.$eval('#menuList',e=>e.hidden));
  await ctx.close()}
ok('no page errors',!errs.length,errs.join('|'));console.log(out.join('\n'));await b.close()})();
