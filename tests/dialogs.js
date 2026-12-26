// First-login pop-ups on iPhone sizes: fit, scroll, close. node tests/dialogs.js
const {chromium,devices}=require('playwright');const fs=require('fs'),path=require('path');
const src=fs.readFileSync('tests/stress.js','utf8');const m=src.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
const mock=new Function('role','OWNC','OWNERC','return `'+m[1]+'`');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));
seed.cfg.main.fam={h1:['Alex','Bea'],h2:['Cam','Dee'],h3:['Riley','Jesse']};seed.cfg.main.gift='Merry Christmas!\nOne place for all six of us to plan our next trip together.';seed.cfg.main.sign='Love, A & B';
(async()=>{const b=await chromium.launch();const errs=[];const out=[];const ok=(n,c,x='')=>out.push(`${c?'PASS':'FAIL'} ${n} ${x}`);
for(const dev of ['iPhone SE','iPhone 13']){
  const ctx=await b.newContext({...devices[dev]});
  await ctx.addInitScript(s=>{localStorage.mockdb=s},JSON.stringify(seed));
  const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(mock({id:'new1',level:'interact',names:{}},['avail','themes','pv','sv','act','av','profiles','ev','ok'],['libx','lib','cfg']));
  await p.goto('file://'+path.resolve('index.html'));await p.waitForTimeout(1500);
  const vh=await p.evaluate(()=>innerHeight);
  const w=await p.$eval('#welcome',d=>{const r=d.getBoundingClientRect(),x=d.querySelector('.dlgx').getBoundingClientRect(),g=document.querySelector('#wGo').getBoundingClientRect();return{open:d.open,top:r.top,bottom:r.bottom,x:[x.top,x.right,x.width],go:[g.top,g.bottom]}});
  ok(`${dev}: welcome fits screen`,w.open&&w.top>=0&&w.bottom<=vh,JSON.stringify(w)+' vh='+vh);
  ok(`${dev}: close × visible`,w.x[0]>=0&&w.x[2]>=40);
  ok(`${dev}: "Let's start" visible without scrolling`,w.go[1]<=vh&&w.go[0]>0);
  await p.screenshot({path:`tests/out/dlg-welcome-${dev.replace(' ','')}.png`});
  await p.tap('#welcome .dlgx');await p.waitForTimeout(900);
  ok(`${dev}: × closes welcome`,!(await p.$eval('#welcome',d=>d.open)));
  const pr=await p.$eval('#profDlg',d=>{const r=d.getBoundingClientRect(),s=d.querySelector('.pin button').getBoundingClientRect();return{open:d.open,bottom:r.bottom,save:[s.top,s.bottom],more:document.querySelector('#pMore').open,h:d.scrollHeight}});
  ok(`${dev}: "Who are you?" opens after`,pr.open);
  ok(`${dev}: Save visible without scrolling`,pr.save[1]<=vh&&pr.save[0]>0,JSON.stringify(pr));
  ok(`${dev}: extra preferences folded on first visit`,pr.more===false);
  await p.screenshot({path:`tests/out/dlg-profile-${dev.replace(' ','')}.png`});
  await p.mouse.click(5,5);await p.waitForTimeout(300);
  ok(`${dev}: tapping outside closes it`,!(await p.$eval('#profDlg',d=>d.open)));
  // reopen and save via pinned button
  await p.evaluate(()=>document.querySelector('[data-prof],#profBtn')?.click());await p.waitForTimeout(300);
  await p.tap('#pWho .chip >> nth=0');await p.tap('[data-pemo="🌴"]');await p.tap('#profForm .pin button[value=save]');await p.waitForTimeout(500);
  ok(`${dev}: saving still works`,!!JSON.parse(await p.evaluate(()=>localStorage.mockdb)).profiles.new1?.emoji);
  await ctx.close()}
ok('no page errors',!errs.length,errs.join('|'));console.log(out.join('\n'));await b.close()})();
