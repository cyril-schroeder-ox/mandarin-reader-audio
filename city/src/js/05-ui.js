/* ---------- status bar, sheets, scenes ---------- */
const hhmm=t=>{t=((t%1440)+1440)%1440;return `${t/60|0}:${String(t%60|0).padStart(2,'0')}`};
const day=d=>DAYS[d%7];
function toast(s){const t=document.createElement('div');t.className='toast';t.innerHTML=s;$('toasts').append(t);setTimeout(()=>t.remove(),3600)}
let hudKey='';
function hud(){const k=[G.d,G.t|0,G.money,G.food|0,G.energy|0,G.mood|0,G.wx,G.msgs.filter(m=>!m.read).length,G.tasks.map(t=>t.zh).join(),Object.keys(G.bag).length,G.wish&&G.wish.w,G.ill&&G.ill.i].join();if(k==hudKey)return;hudKey=k;
 $('clock').innerHTML=`<b>${hhmm(G.t)}</b>${zh(day(G.d))}<span class="wxi">${I[WX[G.wx]]}</span>`;$('money').innerHTML=`<b>${G.money}</b>${zh('元')}`;
 $('needs').innerHTML=[['food',G.food,'Food'],['bolt',G.energy,'Energy'],['heart',G.mood,'Mood']].map(([i,v,n])=>`<div class="need ${v<25?'low':''}" role="img" aria-label="${n} ${v|0} of 100">${I[i]}<i><u style="width:${v}%"></u></i></div>`).join('');
 const un=G.msgs.filter(m=>!m.read).length;$('bph').innerHTML=I.phone+(un?`<em>${un}</em>`:'');$('bbag').innerHTML=I.bag+(Object.keys(G.bag).length?`<em class="q">${Object.values(G.bag).reduce((a,b)=>a+b,0)}</em>`:'');
 const th=[];if(G.ill)th.push(`<div>${zh('我 '+(ILL[G.ill.i][0]=='感冒'?'感冒 了':ILL[G.ill.i][0])+' 。',ILL[G.ill.i][1])}</div>`);for(const t of [...G.tasks].sort((a,b)=>(b.k=='send')-(a.k=='send')))th.push(`<div>${zh(t.zh,t.en)}</div>`);if(G.wish)th.push(`<div class="w">${zh(wishZh(),G.wish.en)}</div>`);$('task').innerHTML=th.join('');$('task').hidden=!th.length}
const wishZh=()=>`我 想 ${G.wish.v} ${G.wish.w} 。`;
/* Time passes and needs run down. */
function pass(m,street){G.t+=m;const h=m/60;G.food=clamp(G.food-6.5*h,0,100);G.energy=clamp(G.energy-(G.food<=0?11:5)*h,0,100);G.mood=clamp(G.mood-(G.food<20||G.ill?4:1)*h,0,100);
 if(street&&G.wx=='下雨'&&!G.bag['伞']){G.mood=clamp(G.mood-.12*m,0,100);G.wet=(G.wet||0)+m}
 if(G.job&&G.tasks.some(t=>t.k=='send'&&!t.late&&G.t>t.due)){for(const t of G.tasks)if(t.k=='send'&&G.t>t.due)t.late=true}
 for(const t of G.tasks.filter(t=>t.k=='meet'))if(G.d>t.day||G.t>t.at*60+90){G.tasks=G.tasks.filter(x=>x!=t);msg('li','你 今天 没 来 。 没关系 ， 下 次 见 ！','You did not come today. It is all right, see you next time!');G.mood=clamp(G.mood-8,0,100)}
 if(street){tick();if(G.t>=25*60||G.energy<=0)faint()}hud()}
const need=(k,v)=>{G[k]=clamp(G[k]+v,0,100)};
function msg(who,z,e,x={}){G.msgs.push({who,zh:z,en:e,d:G.d,t:G.t|0,...x});if(G.msgs.length>60)G.msgs.shift();hud();const b=$('bph');b.classList.remove('buzz');void b.offsetWidth;b.classList.add('buzz')}

/* A small panel over the street. */
let sheetDone=null;
function sheet(html,cls=''){closeAll();$('sheet').className='on '+cls;$('sheet').innerHTML=`<button class="ic close" data-close aria-label="Close">${I.x}</button>${html}`;paused++;hist(1);return new Promise(r=>sheetDone=r)}
function closeSheet(){if(!$('sheet').classList.contains('on'))return;$('sheet').className='';paused=Math.max(0,paused-1);const d=sheetDone;sheetDone=null;hud();save();d&&d()}
function closeAll(){closeWord();closeSheet()}

/* A place: a picture, someone speaking, and rows to choose from. Words can be looked up everywhere; only the round button chooses. */
const LEFT=Symbol('left');let askRes=null;
async function scene(place,fn){closeAll();paused++;path=[];arrive=null;$('scene').className='on full';hist(1);$('body').innerHTML='';try{await fn()}catch(e){if(e!==LEFT)throw e}
 $('scene').className='';askRes=null;paused=Math.max(0,paused-1);last=performance.now();closeWord();save();hud()}
function art(place,who,extra){curArt=[place,who,extra];paintArt()}
let curArt=null;
function talk(who,z,e){const n=who&&WHO[who];return `<div class="say">${n?`<small>${zh(n)}</small>`:''}<p>${zh(z,e)}</p>${e?`<button class="en" data-en="${esc(e)}">EN</button>`:''}</div>`}
/* rows: [html, value]. Resolves with the value. */
function ask(top,rows,{bar='',cls='',leave=true}={}){$('leave').hidden=!leave;$('body').innerHTML=top+`<div class="rows ${cls}">`+rows.map((r,i)=>r[2]=='tile'?`<button class="tile" data-i="${i}">${r[0]}</button>`:r[2]=='head'?`<h3>${r[0]}</h3>`:`<div class="row ${r[2]||''}"><div>${r[0]}</div><button class="go" data-i="${i}" aria-label="Choose">${I.go}</button></div>`).join('')+`</div>`+bar;$('body').scrollTop=0;hud();
 return new Promise((res,rej)=>{askRes={pick:i=>res(rows[i][1]),leave:()=>rej(LEFT),next:()=>res()}})}
const tell=(top,label='OK')=>ask(top,[],{bar:`<button class="btn red wide" data-next>${label}</button>`,leave:false});
function answer(k,v){const a=askRes;if(!a)return;askRes=null;closeWord();a[k](v)}
$('body').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)answer('pick',+b.dataset.i);else if(e.target.closest('[data-next]'))answer('next')});
$('leave').addEventListener('click',()=>answer('leave'));
document.addEventListener('click',e=>{const b=e.target.closest('[data-en]');if(b){pass(10);b.outerHTML=`<span class="ens">${esc(b.dataset.en)} <i class="cost">+10 min</i></span>`;return}
 if(e.target.closest('[data-close]')||e.target==$('dim'))closeAll()});

/* Android back closes the word, then the panel, then leaves the place. */
function hist(){try{if(!history.state?.g)history.pushState({g:1},'')}catch(e){}}
addEventListener('popstate',()=>{if($('pop').classList.contains('on')){closeWord();hist();return}if($('sheet').classList.contains('on')){closeAll();if($('scene').classList.contains('on'))hist();return}
 if($('scene').classList.contains('on')){if(!$('leave').hidden)$('leave').click();else hist()}});

/* ---------- scene pictures ---------- */
const ac=$('art'),A=ac.getContext('2d');
function bust(c,x,y,s,L){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=L.top;c.beginPath();c.moveTo(-46,60);c.quadraticCurveTo(-44,18,-14,14);c.lineTo(14,14);c.quadraticCurveTo(44,18,46,60);c.fill();if(L.apron){c.fillStyle=L.apron;c.beginPath();c.moveTo(-20,60);c.lineTo(-15,26);c.lineTo(15,26);c.lineTo(20,60);c.fill()}
 c.fillStyle=L.skin;c.fillRect(-9,2,18,18);c.fillStyle='rgba(120,60,30,.18)';c.fillRect(-9,8,18,6);if(L.bun){c.fillStyle=L.hair;c.beginPath();c.arc(-2,-52,12,0,7);c.fill()}c.fillStyle=L.skin;c.beginPath();c.ellipse(0,-16,25,27,0,0,7);c.fill();c.beginPath();c.arc(-25,-13,5,0,7);c.arc(25,-13,5,0,7);c.fill();
 c.fillStyle=L.hair;c.beginPath();c.moveTo(-27,-12);c.quadraticCurveTo(-32,-48,0,-48);c.quadraticCurveTo(32,-48,27,-12);c.quadraticCurveTo(22,-30,8,-32);c.quadraticCurveTo(-14,-30,-22,-24);c.fill();if(L.cap){c.fillStyle=L.cap;c.beginPath();c.moveTo(-28,-28);c.quadraticCurveTo(-26,-58,0,-56);c.quadraticCurveTo(26,-58,28,-28);c.fill();c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-28,-32,56,5)}
 c.fillStyle='#2a1d18';c.beginPath();c.ellipse(-9,-13,2.6,3.6,0,0,7);c.ellipse(9,-13,2.6,3.6,0,0,7);c.fill();c.strokeStyle='#8c4a35';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.arc(0,-5,8,.35,Math.PI-.35);c.stroke();c.fillStyle='rgba(225,95,75,.28)';c.beginPath();c.arc(-16,-5,5,0,7);c.arc(16,-5,5,0,7);c.fill();c.restore()}
const ARTS={
 noodle(c,W,H){c.fillStyle='#8c2f23';c.fillRect(0,0,W,H);c.fillStyle='#a23c2c';for(let x=0;x<W;x+=46)c.fillRect(x,0,2,H);c.fillStyle='#4a1e16';c.fillRect(0,0,W,16);for(let i=0;i<4;i++){const x=W*(i+.5)/4;c.fillStyle='#2a100c';c.fillRect(x-.5,14,1,16);c.save();c.translate(x,44);c.scale(1.7,1.7);lantern(c,0,0);c.restore()}
  c.fillStyle='#c9874a';c.fillRect(0,H-40,W,40);c.fillStyle='#e0a262';c.fillRect(0,H-46,W,8);for(const x of [W*.14,W*.84]){c.fillStyle='#f5f1e6';c.beginPath();c.arc(x,H-56,22,0,Math.PI);c.fill();c.fillStyle='#2f6fb0';c.fillRect(x-21,H-52,42,3);c.fillStyle='#e8b65a';c.beginPath();c.ellipse(x,H-56,20,5,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=3;for(const d of [-7,6]){c.beginPath();c.moveTo(x+d,H-66);c.quadraticCurveTo(x+d+8,H-78,x+d,H-90);c.stroke()}}},
 shop(c,W,H){c.fillStyle='#dff0e2';c.fillRect(0,0,W,H);c.fillStyle='#1f8f4e';c.fillRect(0,0,W,20);const K=['#e2574c','#f2b632','#4f86c6','#7dbb42','#b8478a','#f08a3c'];for(let r=0;r<3;r++){const y=34+r*((H-70)/3);let x=8,i=r;while(x<W){const w=14+(i*7%4)*5,h=18+(i*5%3)*6;rr(c,x,y+34-h,w,h,3,K[i%6]);c.fillStyle='rgba(255,255,255,.65)';c.fillRect(x+3,y+34-h*.6,w-6,5);x+=w+5;i++}c.fillStyle='#b3c9b8';c.fillRect(0,y+34,W,6)}c.fillStyle='#41564a';c.fillRect(0,H-22,W,22)},
 pharm(c,W,H){c.fillStyle='#d8ecf3';c.fillRect(0,0,W,H);rr(c,10,22,50,50,8,'#fff');c.fillStyle='#1c6fb8';c.fillRect(18,42,34,10);c.fillRect(30,30,10,34);for(let r=0;r<2;r++)for(let i=0;i*30<W;i++){if(i*30<70)continue;rr(c,i*30,24+r*52,24,34,2,'#fff');c.fillStyle=['#e2574c','#1c6fb8','#1f8f4e','#f2b632'][(i+r)%4];c.fillRect(i*30,38+r*52,24,7);c.fillStyle='#a9c3cd';c.fillRect(i*30-4,60+r*52,34,4)}c.fillStyle='#f7fafa';c.fillRect(0,H-26,W,26)},
 hall(c,W,H){c.fillStyle='#d9cfbd';c.fillRect(0,0,W,H);c.fillStyle='#5f8f88';c.fillRect(0,H*.55,W,H*.45);c.fillStyle='#8a8272';c.fillRect(0,H-20,W,20);const x=W/2;rr(c,x-62,24,124,H-44,3,'#6d747a');c.fillStyle='#aeb7bc';c.fillRect(x-54,32,53,H-52);c.fillStyle='#bcc5ca';c.fillRect(x+1,32,53,H-52);rr(c,x+76,H*.45,18,34,3,'#444b50');c.fillStyle='#ffcf5a';c.beginPath();c.arc(x+85,H*.45+10,4,0,7);c.arc(x+85,H*.45+24,4,0,7);c.fill()},
 door(c,W,H,z){c.fillStyle='#e3d8c4';c.fillRect(0,0,W,H);c.fillStyle='#8a8272';c.fillRect(0,H-18,W,18);const x=W/2;rr(c,x-52,18,104,H-34,2,'#5a2018');rr(c,x-45,25,90,H-41,2,'#9a3326');c.strokeStyle='#7c281d';c.lineWidth=3;c.strokeRect(x-34,38,68,46);c.fillStyle='#e9c46a';c.beginPath();c.arc(x+34,H*.62,5,0,7);c.fill();if(z)txt(c,z,x,62,26,'#ffe3a0');c.save();c.translate(x-78,46);c.rotate(Math.PI/4);rr(c,-15,-15,30,30,2,'#c8281f');c.restore();txt(c,'福',x-78,46,22,'#ffd873','center','"City Brush",'+FN)},
 metro(c,W,H,l){c.fillStyle='#e6ebec';c.fillRect(0,0,W,H);c.fillStyle='#c4ced1';for(let x=0;x<W;x+=34)c.fillRect(x,0,1.5,H*.5);c.fillStyle=l==2?'#2467b0':'#c23127';c.fillRect(0,26,W,8);const y=H*.42;c.fillStyle='#2a3135';c.fillRect(0,H*.86,W,H*.14);rr(c,-20,y,W+40,H*.42,10,'#f4f7f7');c.fillStyle=l==2?'#2467b0':'#c23127';c.fillRect(0,y+H*.3,W,7);for(let i=0;i*92<W;i++){rr(c,14+i*92,y+12,46,28,5,'#8ec3ce');c.fillStyle='rgba(255,255,255,.4)';c.fillRect(18+i*92,y+12,9,28);c.fillStyle='#b9c4c7';c.fillRect(68+i*92,y+6,1.500,H*.34);c.fillRect(84+i*92,y+6,1.500,H*.34)}c.fillStyle='#f2c230';c.fillRect(0,H*.86,W,4)},
 out(c,W,H,e){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7dc0cf');g.addColorStop(1,'#d9efe6');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#a9cfc9';for(let i=0;i<9;i++){const h=30+(i*37%50);c.fillRect(i*W/8-10,H-50-h,W/10,h+20)}c.fillStyle='#6fa25a';c.beginPath();c.ellipse(W*.25,H,W*.5,56,0,0,7);c.fill();c.fillStyle='#85b86a';c.beginPath();c.ellipse(W*.8,H+6,W*.5,60,0,0,7);c.fill();if(e){c.font='76px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(e,W*.72,H-62)}},
 street(c,W,H){ARTS.out(c,W,H);c.fillStyle='#d9cdb8';c.fillRect(0,H-26,W,26)}};
function paintArt(){if(!curArt)return;const d=Math.min(devicePixelRatio||1,3),W=ac.clientWidth,H=ac.clientHeight;if(!W)return;ac.width=W*d;ac.height=H*d;A.setTransform(d,0,0,d,0,0);const [p,w,x]=curArt;ARTS[p](A,W,H,x);if(w&&LOOKS[w])bust(A,W/2,H-64,1.250,LOOKS[w]);if(p=='noodle'){A.fillStyle='#e0a262';A.fillRect(0,H-16,W,16)}}
addEventListener('resize',paintArt);
