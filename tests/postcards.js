// Postcards for added ideas. node tests/postcards.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const e2e=fs.readFileSync('tests/e2e.js','utf8');const m=e2e.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);const mock=new Function('role','return `'+m[1]+'`');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));seed.places={
 a:{trip:'main',name:'Maldives',by:'mom',at:3,region:'Indian Ocean',theme:'island',why:'Overwater villas.',research:'done',src:1},
 b:{trip:'main',name:'Thailand',by:'mom',at:2,region:'Southeast Asia',theme:'beach',research:'done',src:1},
 c:{trip:'main',name:'Lake Como',by:'mom',at:1,region:'Italy',theme:'lake',research:'done',src:1},
 d:{trip:'main',name:'Somewhere Unresearched',by:'mom',at:0}};
(async()=>{const b=await chromium.launch();const errs=[],out=[];const ok=(n,c,x='')=>out.push(`${c?'PASS':'FAIL'} ${n} ${x}`);
const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2});
await ctx.addInitScript(s=>{localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('requestfailed',r=>{if(/pc\//.test(r.url()))errs.push('missing '+r.url())});
await p.addInitScript(mock({id:'mom',owner:true}));
await p.goto('file://'+path.resolve('index.html')+'#destination');await p.waitForTimeout(1500);
for(const [id,want] of [['a','pc/maldives.svg'],['b','pc/thailand.svg'],['c','pc/t-lake.svg']]){
  const art=p.locator('#v-destination article').filter({has:p.locator(`[data-popen="${id}"]`)});
  await art.locator(`[data-popen="${id}"]`).click();await p.waitForTimeout(400);
  const src=await art.locator('figure.pic img').first().getAttribute('src').catch(()=>null);
  ok(`${id} uses ${want}`,src&&src.endsWith(want),String(src));
  await art.locator('figure.pic').screenshot({path:`tests/out/pc-${id}.png`});
}
const c=await p.locator('#v-destination article').filter({has:p.locator('[data-popen="c"]')}).locator('.pcg').innerText().catch(()=>'');
ok('themed card is labelled',/Greetings from\s*LAKE COMO/.test(c),JSON.stringify(c));
const dart=p.locator('#v-destination article').filter({has:p.locator('[data-popen="d"]')});await dart.locator('[data-popen="d"]').click();await p.waitForTimeout(300);
ok('unresearched idea shows no postcard yet',!(await dart.locator('figure.pic').count()));
ok('no page errors',!errs.length,errs.join('|'));console.log(out.join('\n'));await b.close()})();
