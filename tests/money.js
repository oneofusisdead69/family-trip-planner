// Settle-up with unpaid estimates, group size, and "who's going" for late joiners. node tests/money.js
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
const seed=JSON.parse(fs.readFileSync('tests/seed.json','utf8'));
seed.cfg={main:{fam:{h1:['Ann','Bob'],h2:['Cat','Dan'],h3:['Eve','Fay']}}};
seed.profiles={ann:{nick:'Ann',hh:'h1'},bob:{nick:'Bob',hh:'h1'},cat:{nick:'Cat',hh:'h2'}};
seed.trip={main:{name:'T',dates:{start:'2027-06-12',end:'2027-06-18'},dest:{id:'p1',name:'Maui',region:'Hawaii'}}};
seed.costs={c1:{label:'Flights',amount:300,cat:'flights',split:'all',who:[],paidBy:'ann'},c2:{label:'Hotel estimate',amount:3000,cat:'stay',split:'all',who:[],paidBy:'',est:true}};
const src=fs.readFileSync('tests/stress.js','utf8');const m=src.match(/const mock=\(role\)=>`([\s\S]*?)`;\n/);
const mock=new Function('role','OWNC','OWNERC','return `'+m[1]+'`');
(async()=>{const b=await chromium.launch();const errs=[];const ctx=await b.newContext({viewport:{width:390,height:844}});
await ctx.addInitScript(s=>{if(!localStorage.mockdb)localStorage.mockdb=s;localStorage.setItem('fvp-welcome','1')},JSON.stringify(seed));
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(mock({id:'ann',level:'owner',names:{ann:'Ann',bob:'Bob',cat:'Cat',dan:'Dan'}},['avail','themes','pv','sv','act','av','profiles','ev','ok'],['libx','lib','cfg']));
await p.goto('file://'+path.resolve('index.html')+'#review');await p.waitForTimeout(1500);
const settle=()=>p.evaluate(()=>{const b=budget();return JSON.stringify({total:b.total,unpaid:b.unpaid,settle:settleUp(b).map(([a,c,x])=>`${a}->${c} ${Math.round(x)}`)})});
console.log('3 people, $300 paid + $3000 unpaid:',await settle());
console.log('trip basics summary:',await p.$eval('#bSum',e=>e.textContent));
await p.evaluate(()=>{const ds={going:'bob'};document.querySelector('[data-going="bob"]')?.click()});await p.waitForTimeout(400);
console.log('after Bob opts out, going:',await p.evaluate(()=>budget().going.join(',')));
// Dan joins later
await p.evaluate(()=>{const d=JSON.parse(localStorage.mockdb);d.profiles.dan={nick:'Dan',hh:'h2'};localStorage.mockdb=JSON.stringify(d)});
await p.reload();await p.waitForTimeout(1500);
console.log('after Dan joins, going:',await p.evaluate(()=>budget().going.join(',')),'| settle:',await settle());
console.log('rateOk G4.7/2000+Y3.8:',await p.evaluate(()=>rateOk({google:4.7,googleN:2000,yelp:3.8,yelpN:300})),'G4.6/20+Y4.5/300:',await p.evaluate(()=>rateOk({google:4.6,googleN:20,yelp:4.5,yelpN:300})),'G4.6 no count:',await p.evaluate(()=>rateOk({google:4.6})));
console.log('errs',errs);await b.close()})();
