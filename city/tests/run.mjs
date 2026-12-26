// End-to-end checks for the game. Run after `node city/src/build.mjs`: node city/tests/run.mjs
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
const {chromium,devices}=createRequire(import.meta.url)('playwright');
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),T={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.webmanifest':'application/manifest+json'};
let up=true;const srv=http.createServer((q,r)=>{let p=new URL(q.url,'http://x').pathname;if(p.endsWith('/'))p+='index.html';const f=path.join(ROOT,p.replace('/city',''));if(!up||!f.startsWith(ROOT)||!fs.existsSync(f)){r.writeHead(up?404:503);r.end();return}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
await new Promise(r=>srv.listen(0,r));const U=`http://localhost:${srv.address().port}/city/`,b=await chromium.launch();let bad=0;
const ok=(n,c,i='')=>{console.log(`${c?'ok  ':'FAIL'} ${n}${i?` (${i})`:''}`);if(!c)bad++};
const errs=[];
async function open(o={}){const c=await b.newContext({...devices['Pixel 7'],...o}),p=await c.newPage();p.setDefaultTimeout(5000);p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(/no entry/.test(m.text()))errs.push(m.text())});await p.goto(U);await p.waitForSelector('#load',{state:'detached'});return p}
const g=(p,f)=>p.evaluate(`(()=>{const G=cityTest.G;return ${f}})()`),row=(p,t)=>p.locator('#body .row',{hasText:t}).first().locator('.go').click(),tile=(p,t)=>p.locator('#body .tile',{hasText:new RegExp(`^${t}$`)}).click(),next=p=>p.click('#body [data-next]');
const enter=(p,k)=>p.evaluate(k=>{cityTest.enter(k)},k),set=(p,o)=>p.evaluate(o=>{Object.assign(cityTest.G,o)},o);
const LATER={seenIntro:true,home:true,ate:true,step:5,job:true,friends:{wang:1},opened:['menu2','pharm','line2','menu3'],money:300,t:600,tasks:[]};
const many=Object.fromEntries([...'甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥东南西北春夏秋冬红黄蓝白黑金木水火土日月山川田禾竹石'].map(c=>[c,{n:1,ok:1,lk:0}]));

await Promise.all([
 (async()=>{const p=await open();await p.click('.intro .btn');await p.waitForTimeout(200);ok('the landlord writes first',await g(p,"G.tasks[0]?.k=='home'&&G.msgs.length==1"));
  await p.evaluate(()=>cityTest.walkTo('b2'));await p.waitForSelector('#scene.on',{timeout:15000});ok('walking to a building opens it',true);
  await tile(p,3);await tile(p,302);await next(p);await p.waitForTimeout(200);ok('finding the flat finishes the first errand',await g(p,'G.home&&!G.tasks.length'));await row(p,'出门');
  await p.evaluate(()=>cityTest.pass(30,true));ok('next message arrives',await g(p,"G.tasks[0]?.k=='eat'"));
  const f0=await g(p,'G.food');await enter(p,'noodle');await row(p,'菜单');await row(p,'鸡蛋面');await row(p,'不要辣的');await row(p,'这里吃');await next(p);await next(p);await p.waitForTimeout(200);ok('a meal fills you up',await g(p,'G.food')>f0+30);
  await p.evaluate(()=>cityTest.pass(30,true));ok('Auntie Wang asks for shopping',await g(p,"G.tasks[0]?.k=='buy'"));
  await enter(p,'shop');await row(p,'饮料');await row(p,'牛奶');await row(p,'水果');await row(p,'苹果');await p.click('[data-pay]');await row(p,'不要');await next(p);await p.waitForTimeout(200);ok('shopping lands in the bag',await g(p,"G.bag['牛奶']==1&&G.bag['苹果']==1"));
  const m0=await g(p,'G.money');await enter(p,'b2');await row(p,'电梯');await tile(p,3);await tile(p,301);await next(p);await p.waitForTimeout(200);ok('delivering it pays',await g(p,'G.money')==m0+50&&await g(p,'!G.tasks.length'));
  const n=await g(p,"JSON.stringify([G.d,G.money])");await p.reload();await p.waitForSelector('#load',{state:'detached'});ok('progress survives a reload',await g(p,"JSON.stringify([G.d,G.money])")==n)})(),
 (async()=>{const p=await open();await p.click('.intro .btn');await set(p,LATER);
  const run=async right=>{await enter(p,'noodle');await row(p,'工作');await next(p);await p.waitForTimeout(100);const t=await g(p,"G.tasks.find(t=>t.k=='send')"),m=await g(p,'G.money');await enter(p,t.b);if(t.b=='b2')await row(p,'电梯');await tile(p,t.f);await tile(p,t.n);await row(p,{放:'放在门口',敲:'敲门',打:'打电话'}[right?t.act:t.act=='放'?'敲':'放']);await next(p);await p.waitForTimeout(100);return await g(p,'G.money')-m};
  ok('a correct delivery pays in full',await run(true)>=15);ok('ignoring the note pays less',await run(false)==6);
  await p.evaluate(()=>{cityTest.G.sk['茶']={n:1,ok:0,lk:0}});await enter(p,'noodle');await row(p,'菜单');let t=await g(p,'G.t');await p.locator('.z',{hasText:/^茶$/}).click();ok('first look-up is free',await g(p,'G.t')==t&&await p.locator('#pop .py').innerText()=='chá');
  await set(p,{d:2});await p.locator('.z',{hasText:/^茶$/}).click();ok('a second one costs 5 minutes',await g(p,'G.t')==t+5);await p.click('#leave');
  await set(p,{ill:{i:0},sk:many});await enter(p,'pharm');await row(p,'头疼');await tile(p,2);await row(p,'after');await next(p);await p.waitForTimeout(100);ok('the right dose cures',await g(p,'G.ill===null'));
  await enter(p,'b2');await row(p,'回家');await row(p,'睡觉');await next(p);await p.waitForTimeout(200);ok('sleep starts the next day',await g(p,'G.d==3&&G.t==420'))})(),
 (async()=>{const p=await open();await p.click('.intro .btn');await set(p,{...LATER,sk:many,t:840,tasks:[{k:'meet',who:'li',st:'动物园',ex:1,at:15,day:1,zh:'我 在 动物园 西门 等 你 。',en:'x'}]});
  await enter(p,'metro');await row(p,'买票');await row(p,'动物园');await row(p,'往火车站方向');await row(p,'下车');await row(p,'换乘');await row(p,'往动物园方向');await row(p,'下一站');await next(p);await row(p,'出口');await row(p,'西门');await next(p);await p.locator('#body .go').first().click();await next(p);await next(p);await p.waitForTimeout(100);
  ok('meeting a friend across two metro lines',await g(p,"!G.tasks.length&&G.friends.li==1&&G.t>=900"));await row(p,'出租车');await p.waitForTimeout(100);ok('a taxi brings you home',!await p.locator('#scene.on').count())})(),
 ...[360,412,700].map(async w=>{const p=await open({viewport:{width:w,height:800}});await p.click('.intro .btn');await set(p,{...LATER,sk:many});let wide=0,n=0;const end=Date.now()+14000;
  while(Date.now()<end){n++;const r=await p.evaluate(()=>{const s=document.getElementById('scene').classList.contains('on'),B=document.getElementById('body'),w=document.documentElement.scrollWidth>innerWidth||B.scrollWidth>B.clientWidth+1;const G=cityTest.G;G.money=Math.max(G.money,150);
    if(s){const b=[...B.querySelectorAll('.go,.tile,[data-next]')],l=document.getElementById('leave');if(!l.hidden&&Math.random()<.04)l.click();else b.length?b[Math.random()*b.length|0].click():0;return [w,b.length]}
    const x=document.querySelector('#sheet.on .close');if(x){x.click();return [w,1]}if(cityTest.paused)window.stuck=1;cityTest.pass(20,true);cityTest.tick();if(Math.random()<.08)G.ill={i:Math.random()*4|0};if(!document.getElementById('scene').classList.contains('on')){const k=['b1','b2','b3','noodle','shop','pharm','metro','metro','park'];if(Math.random()<.2)document.getElementById(['bph','bbag','bbk'][Math.random()*3|0]).click();else cityTest.enter(k[Math.random()*k.length|0])}return [w,1]});if(r[0])wide++;await p.waitForTimeout(8)}
  const s=await p.evaluate(()=>[cityTest.G.d,window.stuck||0]);ok(`random play at ${w}px keeps going and fits`,!wide&&s[0]>2,`${n} moves, day ${s[0]}, wide ${wide}`);ok(`time runs again after every place at ${w}px`,!s[1])}),
 (async()=>{const p=await open();await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(800);await p.context().setOffline(true);await p.reload();await p.waitForSelector('#load',{state:'detached'});ok('starts offline',await p.locator('.intro').count()==1);
  const m=await p.evaluate(()=>document.fonts.check('700 20px "City Sans"'));ok('fonts load offline',m)})()]);
ok('no script errors, every word has an entry',!errs.length,[...new Set(errs)].slice(0,5).join(' | '));
await b.close();srv.close();process.exit(bad?1:0);
