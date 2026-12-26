/* ---------- places on the street ---------- */
const bagAdd=(k,n=1)=>{G.bag[k]=(G.bag[k]||0)+n};
const bagTake=k=>{if(!G.bag[k])return false;if(!--G.bag[k])delete G.bag[k];return true};
const price=n=>`<span class="pr">${n} ${zh('元')}</span>`;
const pic=(e,s='')=>`<span class="pic ${s}">${e}</span>`;
const doneTask=k=>{G.tasks=G.tasks.filter(t=>typeof k=='string'?t.k!=k:t!=k)};
function broke(){return tell(talk('','你 的 钱 不 够 。','You do not have enough money.'))}
function wishHit(w){if(G.wish&&G.wish.w==w){need('mood',18);toast('♥ Just what you wanted');used(wishZh());G.wish=null}}
/* Eating or drinking shows what the words meant. */
async function eat(k,hot){const it=ITEMS[k],d=DISH.find(d=>d[0]==k);if(it[3]=='t'||it[3]=='f')return tell(`<div class="reveal">${pic(it[2]||'🪵')}<b>${zh(k,it[7])}</b><p>You can't eat that.</p></div>`);
 need('food',it[4]);need('mood',it[5]);pass(it[3]=='d'?5:20);if(k=='啤酒')need('energy',-6);let x='';if(hot){need('mood',-14);need('food',-15);x=`<p>${zh('太 辣 了 ！','Too spicy!')} You can't finish it.</p>`;if(!G.ill&&Math.random()<.4)G.ill={i:1}}
 G.ate=G.ate||it[3]=='e';if(it[3]=='e')doneTask('eat');wishHit(k);await tell(`<div class="reveal">${pic(it[2])}<b>${zh(k,it[7])}</b>${x}</div>`)}

function closedSign(k){const [n,e,a,b]=PLACE[k],h=G.t/60;if(!isOpen(k))return sheet(`<div class="plate">${zh(n,e)}</div><p class="big">${zh('还 没有 开门','Not open yet')}</p>`);
 if(a!=null&&(h<a||h>=b))return sheet(`<div class="plate">${zh(n,e)}</div><p class="big">${zh('关门 了','Closed')}</p><p>${zh('营业 时间',"Opening hours")} ${a}:00–${hhmm(b*60)}</p>`);return null}
function enter(k){if(closedSign(k))return;({b1:()=>block('b1'),b2:()=>block('b2'),b3:()=>block('b3'),noodle,shop:market,pharm:pharmacy,metro:subway,park})[k]()}

/* ---------- noodle shop ---------- */
const menuNow=()=>{const m=isOpen('menu3')?3:isOpen('menu2')?2:1;return DISH.filter(d=>d[6]<=m)};
const noodle=()=>scene('noodle',async()=>{art('noodle','boss');const work=G.job?[[zh('我 来 工作 。','I have come to work.'),'job']]:[];
 const a=await ask(talk('boss','你好 ！ 请 坐 。 你 想 吃 什么 ？','Hello! Please sit. What would you like to eat?'),[[zh('我 看看 菜单 。','I will look at the menu.'),'menu'],...work]);
 if(a=='job')return job();
 const L=menuNow(),part=[['吃 的',L.filter(d=>d[5]=='e')],['喝 的',L.filter(d=>d[5]=='d')]];
 const d=await ask(`<div class="plate red">${zh('菜单','menu')}</div>`,part.flatMap(([h,x])=>[[zh(h),0,'head'],...x.map(d=>[`${zh(d[0],d[8])}${price(d[1])}`,d,'menu'])]),{cls:'paper'});
 if(G.money<d[1])return broke();let hot=false;
 if(d[7]){hot=await ask(talk('boss','要 辣 的 吗 ？','Do you want it spicy?'),[[zh('要 辣 的 。','Spicy, please.'),true],[zh('不要 辣 的 。','Not spicy, please.'),false]])}
 const go=await ask(talk('boss','在 这里 吃 ， 还是 打包 ？','Eat here or take away?'),[[zh('在 这里 吃 。','Eat here.'),0],[zh('打包 。','Take away.'),1]]);
 G.money-=d[1];used(d[0]);if(d[7])used(hot?'要 辣 的':'不要 辣 的');await tell(talk('boss',`好 的 ！ 一共 ${d[1]} 元 。`,`OK! ${d[1]} yuan altogether.`));
 if(go){bagAdd(d[0]);used('打包');toast('In your bag');return}used('在 这里 吃');await eat(d[0],hot)});

/* Delivery: read the slip, find the building, floor and door, then do what the note says. */
async function job(){if(G.tasks.some(t=>t.k=='send'))return tell(talk('boss','你 的 外卖 还 没有 送 到 。 快 去 吧 ！','Your delivery has not arrived yet. Off you go!'));
 if(G.energy<12)return tell(talk('boss','你 太 累 了 。 先 回家 休息 吧 。','You are too tired. Go home and rest first.'));
 const lv=Math.min(2,G.sent/3|0),b=any(['b1','b3','b1','b3','b2']),f=1+rnd(6),n=`${f}0${1+rnd(4)}`,ad=ADDR[b][Math.min(lv,rnd(lv+1))],nt=any(NOTE.filter(x=>x[3]<=1+(lv>0))),d=any(menuNow().filter(x=>x[5]=='e'));if(b=='b2'&&(n=='302'||n=='301'))return job();
 const F=lv?NUM[f]:f,z=`送 到 ： ${ad[0]} ， ${F} 层 ， ${n} 。 ${nt[0]}`,e=`Deliver to: ${ad[1]}, floor ${f}, number ${n}. ${nt[1]}`;
 await tell(talk('boss',`这 是 ${d[0]} ， 请 快 一点 送 ！`,`This is ${d[8]}. Please be quick!`)+`<div class="slip"><h3>${zh('外卖','takeaway')}</h3><p>${zh(d[0],d[8])}</p><p>${zh(z,e)}</p></div>`);
 G.tasks.push({k:'send',zh:z,en:e,b,f,n,act:nt[2],due:G.t+60,pay:15+lv*4});toast('60 minutes to deliver')}

/* ---------- supermarket ---------- */
const stock=()=>{const m=isOpen('menu3')?3:isOpen('menu2')?2:1;const need=G.tasks.flatMap(t=>t.need||[]);const o={};for(const s in SHELF)o[s]=SHELF[s].filter(i=>i[6]<=m||need.includes(i[0]));return o};
const market=()=>scene('shop',async()=>{art('shop');const S=stock(),B=[];
 for(;;){const sum=B.reduce((a,i)=>a+i[1],0);const bar=B.length?`<div class="basket">${B.map(i=>zh(i[0],i[7])).join('<s>·</s>')}<div class="row"><div>${zh('结账','to pay')}${price(sum)}</div><button class="go" data-pay aria-label="Choose">${I.go}</button></div></div>`:'';
  const s=await askB(Object.keys(S).map(k=>[zh(k),k,'aisle']),bar);if(s=='pay')break;
  const it=await askB([[zh(s),0,'head'],...S[s].map(i=>[`${zh(i[0],i[7])}${price(i[1])}`,i,'shelf'])],bar,true).catch(e=>{if(e===LEFT)return null;throw e});if(it=='pay')break;if(it)B.push(it)}
 const sum=B.reduce((a,i)=>a+i[1],0);if(sum>G.money)return broke();art('shop','cash');
 const bg=await ask(talk('','要 袋子 吗 ？ 1 元 一 个 。','Would you like a bag? 1 yuan each.'),[[zh('要 ， 谢谢 。','Yes, please.'),1],[zh('不要 ， 谢谢 。','No, thank you.'),0]]);
 G.money-=sum;if(bg&&G.money>0)G.money--;pass(15);const want=G.tasks.flatMap(t=>t.need||[]);
 for(const i of B){if(i[3]=='f')G.room.push(i[0]);else bagAdd(i[0]);if(want.includes(i[0]))used(i[0])}for(const i of B)if(i[3]=='f'){need('mood',i[5]);toast(`Sent to your flat`)}
 await tell(`<div class="got">${B.map(i=>`<div>${pic(i[2]||'🪵','sm')}${zh(i[0],i[7])}</div>`).join('')}</div><p class="big">${zh('谢谢 ， 再见 ！','Thank you, goodbye!')}</p>`)});
function askB(rows,bar){return new Promise((res,rej)=>{ask('',rows,{bar,cls:'shelves'}).then(res,rej);$('body').querySelector('[data-pay]')?.addEventListener('click',()=>{askRes=null;closeWord();res('pay')})})}

/* ---------- pharmacy ---------- */
const pharmacy=()=>scene('pharm',async()=>{art('pharm','doc');if(!G.ill)return tell(talk('','你好 ！ 你 身体 很 好 ， 不用 吃 药 。','Hello! You are in good health, you do not need medicine.'));
 const I0=ILL[G.ill.i],a=await ask(talk('','你好 ！ 你 哪里 不 舒服 ？','Hello! What is the matter?')+`<p class="hint">${esc(I0[1])}.</p>`,ILL.map(x=>[zh(x[0],x[1]),x]).concat([[zh('我 要 找 厕所 。','I am looking for the toilet.'),null]]));
 if(!a)return tell(talk('','厕所 在 那边 ， 门 的 左边 。','The toilet is over there, to the left of the door.'));if(G.money<28)return broke();G.money-=28;pass(10);
 const lab=`${a[0]} 药 。 一 天 ${NUM[a[3]]} 次 ， 一 次 ${a[2]==2?'两':'一'} 片 。 ${a[4]?'饭 后':'饭 前'} 吃 。`,le=`Medicine for: ${a[1].replace(/^You.*? (caught|have|keep)|^Your/,'').trim()}. ${a[3]} times a day, ${a[2]} tablet(s) at a time, ${a[4]?'after':'before'} food.`;
 G.med={ill:ILL.indexOf(a),zh:lab,en:le};
 const top=`<div class="slip med"><h3>${zh(a[0]+' 药')}</h3><p>${zh(lab,le)}</p></div>`;
 const n=await ask(top+`<p class="hint">How many now?</p>`,[1,2,3,4].map(x=>[String(x),x,'tile']),{cls:'tiles'});
 const f=await ask(top+`<p class="hint">Take them</p>`,[['before eating',0],['after eating',1]].map(x=>[x[0],x[1]]));
 const right=a==I0&&n==a[2]&&f==a[4];if(right){G.ill=null;need('mood',15);need('energy',10);used(lab);used(a[0]);return tell(`<div class="reveal">${pic('💊')}<p>You feel better.</p></div>`)}
 need('energy',-10);need('mood',-6);return tell(`<div class="reveal">${pic('💊')}<p>${a!=I0?'That was medicine for something else.':'That was not what the label says.'} You still feel ill.</p></div><div class="slip med"><p>${zh(lab,le)}</p></div>`)});

/* ---------- buildings: lift, floor, door ---------- */
const block=b=>scene('hall',async()=>{art('hall');if(b=='b2'&&G.home){const a=await ask(`<div class="plate">${zh(...PLACE[b])}</div>`,[[zh('回家','to go home'),1],[zh('坐 电梯','to take the lift'),0]]);if(a)return flat()}
 const f=await ask(`<div class="plate">${zh(...PLACE[b])}</div><h3>${zh('几 层 ？','Which floor?')}</h3>`,[1,2,3,4,5,6].map(x=>[String(x),x,'tile']),{cls:'lift'});pass(1);
 const n=await ask(`<div class="plate">${zh(NUM[f]+' 层')}</div>`,[1,2,3,4].map(x=>[`${f}0${x}`,`${f}0${x}`,'tile']),{cls:'tiles'});await door(b,f,n)});
async function door(b,f,n){art('door',null,n);
 if(b=='b2'&&n=='302'){if(!G.home){art('door','landlord',n);G.home=true;used(STORY[0].zh);doneTask('home');await tell(talk('landlord','欢迎 ！ 这 是 你 的 钥匙 。 请 进 ！','Welcome! Here is your key. Come in!'));G.money+=50;toast(`+50 元`)}return flat()}
 const s=G.tasks.find(t=>t.k=='send');
 if(s&&s.b==b&&s.n==n){const a=await ask(`<div class="slip"><p>${zh(s.zh,s.en)}</p></div>`,DROP.map(d=>[zh(d[1]),d[0]]));doneTask(s);G.sent++;const ok=a==s.act,late=G.t>s.due;pass(2);
  if(ok){used(s.zh);const p=s.pay+(late?0:6);G.money+=p;need('mood',4);return tell(talk('',late?'谢谢 ！ 有 一点 晚 。':'谢谢 ！ 很 快 ！',late?'Thank you! A little late.':'Thank you! Very fast!')+`<p class="big">+${p} ${zh('元')}</p>`)}
  G.money+=6;need('mood',-5);return tell(talk('','你 没有 看 我 写 的 吗 ？','Did you not read what I wrote?')+`<p class="big">+6 ${zh('元')}</p>`)}
 const t=G.tasks.find(t=>t.k=='buy'&&t.b==b&&t.n==n);
 if(t){art('door',t.who,n);const miss=t.need.filter(x=>!G.bag[x]);if(miss.length)return tell(talk(t.who,`你好 ！ 我 要 的 ${miss.join(' 和 ')} 呢 ？`,`Hello! Where is the ${miss.map(x=>ITEMS[x][7]).join(' and ')} I wanted?`));
  t.need.forEach(bagTake);doneTask(t);G.money+=t.pay;need('mood',10);G.friends[t.who]=(G.friends[t.who]||0)+1;used(t.zh);return tell(talk(t.who,'太 好 了 ， 谢谢 你 ！ 这 是 给 你 的 钱 。','Great, thank you! Here is the money for you.')+`<p class="big">+${t.pay} ${zh('元')}</p>`)}
 art('door',any(['x1','x2','x3']),n);pass(10);need('mood',-2);await tell(talk('','你 找 谁 ？ 你 走 错 门 了 。','Who are you looking for? You have the wrong door.'))}

const park=()=>scene('out',async()=>{art('out',null,'🌳');const a=await ask(`<div class="plate green">${zh('和平 公园','Peace Park')}</div>`,[[zh('坐 一会儿','to sit for a while'),0],[zh('走走','to take a walk'),1]]);pass(30);if(a){need('mood',9);need('energy',-3)}else{need('mood',6);need('energy',6)}used(a?'走走':'坐 一会儿');wishHit('公园');toast(a?'A walk around the pond':'A rest by the pond')});
