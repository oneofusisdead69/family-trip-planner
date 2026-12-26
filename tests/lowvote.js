// Voted-down places are hidden. node tests/lowvote.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const e2e=fs.readFileSync('tests/e2e.js','utf8');const m=e2e.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);const mock=new Function('role','return `'+m[1]+'`');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));
seed.places={a:{trip:'main',name:'Good',by:'mom',at:3},b:{trip:'main',name:'Meh',by:'mom',at:2},c:{trip:'main',name:'Bad',by:'mom',at:1},d:{trip:'main',name:'Chosen',by:'mom',at:0}};
seed.pv={mom:{v:{a:2,b:-1,c:-1,d:-1}},kid:{v:{b:1,c:-1}}};seed.trip={main:{name:'T',dest:{id:'d',name:'Chosen'}}};
(async()=>{const b=await chromium.launch();const errs=[],out=[];const ok=(n,c,x='')=>out.push(`${c?'PASS':'FAIL'} ${n} ${x}`);
const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(s=>{localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(mock({id:'mom',owner:true}));
await p.goto('file://'+path.resolve('index.html')+'#destination');await p.waitForTimeout(1500);
const names=()=>p.$$eval('#places article .mtx b, #places article h3',l=>l.map(x=>x.textContent.trim()));
let n=await names();ok('hides score -2, keeps 0, +2 and chosen',n.includes('Good')&&n.includes('Meh')&&n.includes('Chosen')&&!n.includes('Bad'),n.join(','));
ok('note shows count',/1 place hidden/.test(await p.textContent('#places')));
await p.click('[data-lowt]');await p.waitForTimeout(200);n=await names();ok('Show them brings it back',n.includes('Bad'),n.join(','));
await p.click('[data-lowt]');await p.waitForTimeout(200);ok('Hide them hides again',!(await names()).includes('Bad'));
ok('no page errors',!errs.length,errs.join('|'));console.log(out.join('\n'));await b.close()})();
