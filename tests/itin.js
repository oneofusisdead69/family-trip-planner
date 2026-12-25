// Itinerary + decluttered destination screen. node tests/itin.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));
seed.trip={main:{name:'Maui 2027',dates:{start:'2027-06-12',end:'2027-06-18'},dest:{id:'p1',name:'Maui',region:'Hawaii'},stay:{id:'s1',name:'Four Seasons Resort Maui at Wailea'},at:1}};
seed.stays={s1:{name:'Four Seasons Resort Maui at Wailea',area:'Wailea',price:'$1,500+/night',url:'https://www.fourseasons.com/maui/',at:1}};
const A=[['Sunrise at Haleakalā','sights','4 hours'],['Snorkel Molokini Crater','water','Half day'],['Road to Hana private tour','sights','Full day'],['Old Lahaina Luau','shows','3 hours'],['Spa day at the resort','relax','3 hours'],['Helicopter over West Maui','adventure','1 hour'],['Maui Ocean Center','animals','2 hours'],['Wine tasting at MauiWine','food','2 hours']];
seed.acts=Object.fromEntries(A.map(([n,c,d],i)=>['a'+i,{name:n,category:c,duration:d,why:'',at:100-i}]));
seed.av={mom:{v:Object.fromEntries(A.map((_,i)=>['a'+i,i<7?2:1]))},kid:{v:{a0:2,a1:2,a3:2}}};
seed.act={mom:{byTrip:{main:{pace:2}}},kid:{byTrip:{main:{pace:1}}}};
const E=[['Kihei Caffe','breakfast','Breakfast','Kihei'],['Island Vintage Coffee','breakfast','Cafe','Wailea'],['Paia Fish Market','lunch','Seafood','Paia'],['Mama\u2019s Fish House','dinner','Seafood','Paia'],['Ka\u2019ana Kitchen','dinner','Hawaiian','Wailea'],['Merriman\u2019s Kapalua','dinner','Farm to table','Kapalua'],['Ululani\u2019s Shave Ice','treats','Shave ice','Lahaina']];
seed.eats=Object.fromEntries(E.map(([n,m,c,a],i)=>['e'+i,{name:n,meal:m,cuisine:c,area:a,picked:true,at:50-i}]));
const src=fs.readFileSync('tests/stress.js','utf8');const m=src.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
const mock=new Function('role','OWNC','OWNERC','return `'+m[1]+'`');
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,tag] of [[390,844,'phone'],[320,640,'small']]){
const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1});
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mock({id:'mom',level:'owner',names:{mom:'Mom',kid:'Sam'}},['avail','themes','pv','sv','act','av','profiles','ev','ok'],['libx','lib','cfg']));
await p.goto('file://'+path.resolve('index.html')+'#destination');await p.waitForTimeout(1300);if(tag==='phone')console.log('DEBUG',await p.evaluate(()=>{try{return JSON.stringify({acts:Object.keys(S.acts).length,av:Object.keys(S.av),top:topActs().length,days:tripDays?.()})}catch(e){return e.message}}));
console.log(tag,'destination page height:',await p.evaluate(()=>document.documentElement.scrollHeight),'| fab:',await p.$eval('#fab',e=>!e.hidden&&e.innerText.replace(/\s+/g,' ')));
await p.screenshot({path:`tests/out/itin-dest-${tag}.png`,fullPage:true});
await p.click('[data-popen="p1"]');await p.waitForTimeout(300);console.log(tag,'expanded card has choose button:',!!await p.$('[data-choose="dest|p1"]'));
await p.evaluate(()=>location.hash='#itinerary');await p.waitForTimeout(600);
console.log(tag,'itinerary days:',await p.$$eval('.iday:not(.spare)',l=>l.length),'| more picks:',await p.$$eval('.iday.spare .it',l=>l.length));
if(tag==='phone'){console.log((await p.$eval('#itin',e=>e.innerText)).split('\n').filter(Boolean).slice(0,60).join('\n'));
 await p.click('#itinEd');await p.waitForTimeout(300);console.log('selects after Rearrange:',await p.$$eval('select[data-mv]',l=>l.map(x=>x.dataset.mv).join(',')));const sel=await p.$('select[data-mv="a:a3"]');if(sel){await sel.selectOption('5');await p.waitForTimeout(500);console.log('moved luau -> plan:',await p.evaluate(()=>JSON.stringify(JSON.parse(localStorage.mockdb).trip.main.plan)))}}
await p.screenshot({path:`tests/out/itin-${tag}.png`,fullPage:true});
console.log(tag,'overflow:',await p.evaluate(()=>{const W=document.documentElement.clientWidth;return[...document.querySelectorAll('#itin *')].filter(e=>e.getBoundingClientRect().right>W+1).map(e=>e.className||e.tagName).slice(0,4)}));
await ctx.close()}
console.log('errs',errs);await b.close()})();
