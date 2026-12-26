/* ---------- the flat ---------- */
const flat=()=>scene('hall',async()=>{for(;;){drawFlat();const a=await ask(`<div class="plate">${zh('我 的 家','my home')}</div>`,[[zh('睡觉','to sleep'),'sleep'],...(Object.keys(G.bag).length?[[zh('吃 东西','to eat something'),'eat']]:[]),[zh('休息 一会儿','to rest for a while'),'rest'],[zh('出 门','to go out'),'out']],{leave:false});
 if(a=='out'){G.x=16.5;G.y=6;return}if(a=='rest'){pass(60);need('energy',14);need('mood',3+G.room.length);used('休息 一会儿');continue}if(a=='eat'){await bagScene();continue}
 used('睡觉');await night();if(!G.home)return}});
async function bagScene(){const k=await ask('',Object.keys(G.bag).map(k=>[`${zh(k,ITEMS[k][7])}<span class="pr">×${G.bag[k]}</span>`,k]),{}).catch(e=>{if(e===LEFT)return null;throw e});if(!k)return;const t=ITEMS[k][3];if(t!='t')bagTake(k);used(k);await eat(k)}
ARTS.flat=(c,W,H)=>{const n=G.t>18.5*60||G.t<6*60;c.fillStyle=n?'#3b4163':'#f0d9b8';c.fillRect(0,0,W,H);c.save();const s=Math.min(1.15,W/360,H/266);c.translate(W/2,(H-250*s)/2+88*s);c.scale(s,s);const t=(x0,y0,x1,y1,f,z)=>tile(c,x0,y0,x1,y1,f,z);
 t(0,0,5,5,'#c89a68');for(let i=1;i<10;i++){c.strokeStyle='rgba(110,70,35,.25)';c.beginPath();c.moveTo(...iso(0,i/2));c.lineTo(...iso(5,i/2));c.stroke()}
 poly(c,[iso(0,0),iso(5,0),iso(5,0,86),iso(0,0,86)],'#dfe9e4');poly(c,[iso(0,0),iso(0,5),iso(0,5,86),iso(0,0,86)],'#c6d6cf');
 south(c,1.7,0,72,c=>{rr(c,0,0,64,40,0,'#fff');c.fillStyle=n?'#1d2b4a':'#9ed3df';c.fillRect(4,4,26,32);c.fillRect(34,4,26,32);if(n){c.fillStyle='#ffe9a0';c.beginPath();c.arc(48,14,5,0,7);c.fill()}});
 const has=k=>G.room.includes(k);if(has('画'))east(c,0,3.6,74,c=>{rr(c,0,0,54,38,0,'#6b4a32');c.fillStyle='#f2e6c8';c.fillRect(4,4,46,30);c.fillStyle='#5f8f88';c.beginPath();c.moveTo(6,34);c.lineTo(22,12);c.lineTo(36,34);c.fill();c.fillStyle='#c8281f';c.beginPath();c.arc(39,12,5,0,7);c.fill()});
 t(2,2,4.2,4,'#b8463a',.5);t(2.15,2.15,4.05,3.85,'#cf6a55',.6);
 box(c,.2,.3,1.7,2.9,0,14,'#f6f3ea','#8a5d31','#a5733f');box(c,.2,.9,1.7,2.9,14,19,'#4f86c6','#3f6ea6','#456f9f');box(c,.35,.4,1.55,.85,14,20,'#fff','#e5e0d5','#ddd');box(c,3.6,.2,4.6,1,0,56,'#eef1f1','#d5dcdc','#c0c9ca');
 if(has('桌子')){box(c,3,2.5,4.2,3.4,16,19,'#c98f55','#a5733f','#8a5d31');for(const [a,b] of [[3.05,3.3],[4.1,3.3],[4.1,2.6]])box(c,a,b,a+.08,b+.08,0,16,'#8a5d31','#8a5d31','#744d28')}
 if(has('椅子')){box(c,2.2,2.8,2.75,3.35,9,11,'#e0a262','#b98552','#996a3d');box(c,2.2,2.8,2.26,3.35,11,28,'#e0a262','#b98552','#996a3d')}
 if(has('电视')){box(c,2.5,.15,3.5,.5,0,14,'#8a5d31','#7a5230','#694424');box(c,2.55,.25,3.45,.32,16,40,'#222','#20282d','#111')}
 if(has('花')){const p=has('桌子')?iso(3.8,2.9,19):iso(4.4,4.4);rr(c,p[0]-5,p[1]-9,10,10,2,'#fff');for(const [a,b] of [[-6,-18],[0,-23],[6,-17]]){c.strokeStyle='#4b8a43';c.lineWidth=1.5;c.beginPath();c.moveTo(p[0],p[1]-8);c.lineTo(p[0]+a,p[1]+b);c.stroke();c.fillStyle='#e2574c';c.beginPath();c.arc(p[0]+a,p[1]+b,4.5,0,7);c.fill()}}
 if(has('灯')){const p=iso(.5,4.3);c.fillStyle='#444';c.fillRect(p[0]-1,p[1]-52,2,52);poly(c,[[p[0]-8,p[1]-66],[p[0]+8,p[1]-66],[p[0]+13,p[1]-48],[p[0]-13,p[1]-48]],'#ffe3a0');if(n)glow(c,p[0],p[1]-50,80,'255,215,130',.6)}
 person(c,2.6,4.1,LOOKS.me,{dir:1});c.restore()};
const drawFlat=()=>art('flat');

const wordList=ws=>`<div class="wl">${ws.map(w=>`<div><span>${zh(w)}</span><span class="py">${pyHTML(DICT[w][0])}</span><i>${esc(DICT[w][1])}</i></div>`).join('')}</div>`;

/* ---------- days ---------- */
function morning(){G.d++;G.t=7*60;G.food=clamp(G.food-18,5,100);G.wx=G.wx2;G.wx2=any(['晴','晴','阴','下雨','刮风']);if((G.wet||0)>40&&!G.ill)G.ill={i:any([2,3])};else if(!G.ill&&G.d>4&&Math.random()<.12)G.ill={i:0};G.wet=0;
 const e={晴:'sunny',阴:'cloudy',下雨:'rain',刮风:'windy'};G.msgs=G.msgs.filter(m=>m.who!='wx');msg('wx',`${day(G.d)} ， ${G.wx} 。 明天 ${G.wx2} 。${G.wx2=='下雨'?' 带 伞 ！':''}`,`Today: ${e[G.wx]}. Tomorrow: ${e[G.wx2]}.${G.wx2=='下雨'?' Take an umbrella!':''}`);newWish();checkOpen()}
function newWish(){const eatW=menuNow().map(d=>['e'==d[5]?'吃':'喝',d[0],d[8]]),o=choose([...eatW,['去','公园','the park']],1,x=>x[1])[0];G.wish={v:o[0],w:o[1],en:`I want to ${o[0]=='去'?'go to':o[0]=='吃'?'eat':'drink'} ${o[2]}.`}}
/* End of the day: the words met for the first time. */
async function night(){const late=G.t>=24*60,ws=[...new Set(G.newd)].slice(0,24),n=Object.values(G.sk).filter(s=>s.od==G.d).length;art('flat');
 if(ws.length||n)await tell(`<h2>${zh(day(G.d))}</h2><p class="mute">${n} words read without help today</p>${ws.length?`<h3>New today</h3>${wordList(ws)}`:''}`,'Sleep');
 G.newd=[];G.energy=late?75:100;if(G.food>30)need('mood',4+G.room.length*2);morning();G.x=16.5;G.y=6;save();tick(true)}
async function faint(){if(paused)return;G.energy=Math.max(G.energy,5);need('mood',-15);const c=Math.min(G.money,30);G.money-=c;if(!G.home){G.home=true;doneTask('home')}
 await scene('hall',async()=>{art('flat');await tell(`<p class="big">${zh('太 累 了 ！','Too tired!')}</p><p>A taxi took you home. −${c} ${zh('元')}</p>`);await night()})}

/* ---------- story and messages ---------- */
function tick(force){const s=STORY[G.step];if(s&&s.when()&&(G.step==0||G.t>=(G.wait||0))){G.step++;G.wait=G.t+25;if(s.fx)s.fx();const t=s.task&&{...s.task,who:s.who,zh:s.zh,en:s.en,day:G.d};
   if(t&&t.k=='meet'&&G.t>13.5*60){t.day=G.d+1;t.zh=t.zh.replace('今天','明天');t.en=t.en.replace('this afternoon','tomorrow afternoon')}if(t)G.tasks.push(t);msg(s.who,t?t.zh:s.zh,t?t.en:s.en);hud();return}
 if(G.step<4||paused&&!force)return;
 if(G.lastReq<G.d&&G.t>8*60&&G.t<17*60&&!G.tasks.some(t=>t.k=='buy')&&G.step>4){G.lastReq=G.d;const m=isOpen('menu3')?3:isOpen('menu2')?2:1,pool=Object.keys(SHELF).filter(s=>s!='家具').flatMap(s=>SHELF[s]).filter(i=>i[6]<=m),n=1+rnd(2)+(m>2),it=choose(pool,n,i=>i[0]),a=any(ASK),w=it.map(i=>i[0]).join(' 和 '),e=it.map(i=>i[7]).join(' and ');
  const L=a[0]=='landlord',t={k:'buy',who:a[0],need:it.map(i=>i[0]),b:L?'b1':'b2',f:L?6:3,n:L?'602':'301',pay:it.reduce((s,i)=>s+i[1],0)+15,zh:a[1].replace('@',w),en:a[2].replace('@',e)};G.tasks.push(t);msg(t.who,t.zh,t.en);return}
 if(G.step>=STORY.length&&G.lastMeet<G.d-1&&G.t>8.5*60&&G.t<12*60&&!G.tasks.some(t=>t.k=='meet')){G.lastMeet=G.d;const sts=Object.keys(SIGHT).filter(s=>s!='人民 广场'&&s!='火车站'&&(isOpen('line2')||LINE[1].includes(s))&&!(s=='博物馆'&&G.d%7==1)),st=any(sts.length?sts:['大学']),at=any([14,15,16]),ex=st=='动物园'||st=='大学'||st=='图书馆'?rnd(2):SIGHT[st][0],x=EXIT[st][ex],q=any(MEET),h=`下午 ${isOpen('menu2')?NUM[at-12]||at-12:at-12} 点`;
  const f=(s,p,r,w)=>s.replace('@',p).replace('%',w).replace('#',r),t={k:'meet',who:'li',st,ex,at,day:G.d,zh:f(q[0],st,x[0],h),en:f(q[1],STEN[st].toLowerCase(),x[1],`at ${at-12} this afternoon`)};G.tasks.push(t);msg('li',t.zh,t.en)}}

/* ---------- phone, bag, notebook ---------- */
$('bph').addEventListener('click',()=>{const L=[...G.msgs].reverse();const h=L.map(m=>`<article class="${m.read?'':'un'}"><small>${zh(WHO[m.who])}<time>${m.d==G.d?hhmm(m.t):zh(day(m.d))}</time></small>${`<p>${zh(m.zh,m.en)}</p>`}<button class="en" data-en="${esc(m.en)}">EN</button></article>`).join('');G.msgs.forEach(m=>m.read=1);
 sheet(`<h2>${zh('手机','phone')}</h2><div class="msgs">${h||'<p class="mute">No messages</p>'}</div>`,'tall')});
$('bbag').addEventListener('click',()=>{const k=Object.keys(G.bag);sheet(`<h2>${zh('包','bag')}</h2>${k.length?`<div class="rows">${k.map(x=>`<div class="row"><div>${'ed'.includes(ITEMS[x][3])?zh(ITEMS[x][3]=='d'?'喝':'吃')+' ':''}${zh(x,ITEMS[x][7])}<span class="pr">×${G.bag[x]}</span></div>${'ed'.includes(ITEMS[x][3])?`<button class="go" data-eat="${esc(x)}" aria-label="Choose">${I.go}</button>`:''}</div>`).join('')}</div>`:`<p class="mute">Empty</p>`}`)});
$('sheet').addEventListener('click',e=>{const b=e.target.closest('[data-eat]');if(!b)return;const k=b.dataset.eat;closeSheet();bagTake(k);used(k);scene('hall',async()=>{art('street','me');await eat(k)})});
$('bbk').addEventListener('click',()=>{const L=Object.entries(G.sk).filter(([w])=>DICT[w]).sort((a,b)=>b[1].n-a[1].n),nx=OPEN.find(o=>skillN()<o.n),pv=OPEN.filter(o=>skillN()>=o.n).at(-1)?.n||0;
 sheet(`<h2>Words</h2><div class="prog"><b>${skillN()}</b> read without help${nx?`<i><u style="width:${(skillN()-pv)/(nx.n-pv)*100}%"></u></i><span class="mute">Something new opens at ${nx.n}</span>`:''}</div>
 ${wordList(L.map(x=>x[0]))}
 <p class="foot"><button class="btn ghost" id="over">Start over</button> <span>Version @@VER</span></p>`,'tall');
 $('over').addEventListener('click',e=>{if(e.target.dataset.sure){G=fresh();save();location.reload()}else{e.target.dataset.sure=1;e.target.textContent='Erase this game?'}})});
$('task').addEventListener('click',e=>{if(!e.target.closest('.z'))$('task').classList.toggle('min')});
