/* ---------- metro ----------
   At every platform the traveller reads signs: line and direction, transfer, exit. Nothing says which one is right. */
const lineOf=st=>[1,2].filter(l=>LINE[l].includes(st));
const fare=(a,b)=>2+Math.min(3,hops(a,b)/2|0);
function hops(a,b){const X='人民 广场',i=(l,s)=>LINE[l].indexOf(s);for(const l of [1,2])if(i(l,a)>=0&&i(l,b)>=0)return Math.abs(i(l,a)-i(l,b));const la=lineOf(a)[0],lb=lineOf(b)[0];return Math.abs(i(la,a)-i(la,X))+Math.abs(i(lb,b)-i(lb,X))}
const stName=s=>zh(s,STEN[s]);
function lineMap(here){return `<div class="lmap">${(isOpen('line2')?[1,2]:[1]).map(l=>`<div class="ln l${l}"><b>${l} ${zh('号 线')}</b><ol>${LINE[l].map(s=>`<li class="${s=='人民 广场'?'x':''}">${stName(s)}</li>`).join('')}</ol></div>`).join('')}</div>`}
const stops=()=>[...new Set([...LINE[1],...(isOpen('line2')?LINE[2]:[])])].filter(s=>s!=HOME_ST);
const subway=()=>scene('metro',async()=>{art('metro',null,1);const g=await ask(`<div class="plate red">${zh('和平 街','Peace Street')}</div>`,[[zh('出口','exit'),0],[zh('买 票','to buy a ticket'),1],[zh('厕所','toilet'),2]]);
 if(g==2){pass(5);toast('You feel relieved');return}if(!g)return;used('买 票');await travel(HOME_ST)});
async function travel(at){const to=await ask(`<h3>${zh('你 去 哪儿 ？','Where are you going?')}</h3>${lineMap()}`,[...(at==HOME_ST?[]:[HOME_ST]),...stops().filter(s=>s!=at)].map(s=>[`${stName(s)}${price(fare(at,s))}`,s])),f=fare(at,to);
 if(G.money<f){await broke();if(at!=HOME_ST){toast('You walk all the way home');pass(120);need('energy',-20)}return}G.money-=f;pass(3);let cur=at,line=lineOf(at)[0],start=at;
 for(;;){art('metro',null,line);const L=LINE[line],i=L.indexOf(cur),o=[];
  if(i>0)o.push([`<i class="lb l${line}">${line}</i>${zh(`往 ${L[0]} 方向`,`towards ${STEN[L[0]]}`)}`,-1]);if(i<L.length-1)o.push([`<i class="lb l${line}">${line}</i>${zh(`往 ${L.at(-1)} 方向`,`towards ${STEN[L.at(-1)]}`)}`,1]);
  if(cur=='人民 广场'&&isOpen('line2'))o.push([`<i class="lb l${3-line}">${3-line}</i>${zh(`换乘 ${3-line} 号 线`,`transfer to line ${3-line}`)}`,'x']);o.push([zh('出口','exit'),'out']);
  if(rnd(2))[o[0],o[1]]=[o[1],o[0]];
  const a=await ask(`<div class="plate ${line==2?'blue':'red'}">${stName(cur)}</div>`,o,{leave:false});
  if(a=='x'){line=3-line;pass(4);used('换乘');continue}
  if(a=='out'){if(cur==at){pass(2);toast('Same station');if(at==HOME_ST)return;return away(cur)}const due=fare(at,cur);if(due>f){G.money=Math.max(0,G.money-(due-f)-2);toast(`Ticket too short: −${due-f+2} 元`)}if(cur==to)used(to+' 出口');return cur==HOME_ST?homeExit():away(cur)}
  if(cur==start&&Math.sign(L.indexOf(to)-i)==a&&L.includes(to))used(`往 ${a>0?L.at(-1):L[0]} 方向`);
  let p=i;for(;;){p+=a;pass(4);const end=p==0||p==L.length-1,s=L[p];cur=s;
   if(end){await tell(`<div class="led">${zh(`终点站 ${s} 到 了 ， 请 下车 。`,`Last stop, ${STEN[s]}. Please get off.`)}</div>`);break}
   const g=await ask(`<div class="led">${zh(`${s} 站 到 了 。`,`Arrived at ${STEN[s]}.`)}<hr>${zh(`下 一 站 ： ${L[p+a]}`,`Next stop: ${STEN[L[p+a]]}`)}</div>`,[[zh('下车','to get off'),1],[zh('坐 下 一 站','to ride to the next stop'),0]],{leave:false});if(g)break}
  if(cur==to)used('下车')}}
async function homeExit(){const e=EXIT[HOME_ST];const a=await pickExit(HOME_ST);if(a){pass(15);toast('Wrong side: a 15 minute walk back')}else used(e[0][0]);G.x=10;G.y=11.6}
function pickExit(st){return ask(`<div class="plate">${stName(st)} ${zh('出口')}</div>`,EXIT[st].map((x,i)=>[`<i class="lb ex">${'ABC'[i]}</i>${zh(x[0],x[1])}`,i]),{leave:false})}
/* Above ground at another station. */
async function away(st){let ex=await pickExit(st);pass(5);
 for(;;){const t=G.tasks.find(t=>t.k=='meet'&&t.st==st);if(t&&t.ex==ex){await meetUp(t)}
  const s=SIGHT[st],here=s&&s[0]==ex;art('out',null,here?s[8]:'');const o=[];if(here)o.push([zh(s[3]?'买 票 进去':'进去',s[3]?'buy a ticket and go in':'go in'),'in']);o.push([zh('去 别的 出口','go to another exit'),'ex'],[zh('回 地铁站','back to the metro station'),'m'],[`${zh(`坐 出租车 回家`,'take a taxi home')}${price(40)}`,'taxi']);
  const a=await ask(`<div class="plate">${zh(...EXIT[st][ex])}</div>${here?`<div class="slip"><p>${zh(s[1],s[2])}</p><p>${zh('开门','opens')} ${s[4]}:00 · ${zh('关门','closes')} ${s[5]}:00</p></div>`:''}`,o,{leave:false});
  if(a=='ex'){ex=await pickExit(st);pass(20);need('energy',-3)}else if(a=='m')return travel(st);
  else if(a=='taxi'){if(G.money<40){await broke();continue}G.money-=40;pass(20);used('坐 出租车 回家');G.x=16.5;G.y=6;return}
  else{const h=G.t/60;if(h<s[4]||h>=s[5]||(s[6]>=0&&G.d%7==s[6])){need('mood',-6);pass(5);await tell(`<p class="big">${zh('今天 关门 了 。','Closed today.')}</p>`);continue}if(G.money<s[3]){await broke();continue}G.money-=s[3];pass(90);need('mood',s[7]);if(st=='市场'){bagAdd('橙子',3)}used(s[1]);wishHit(st);await tell(`<div class="reveal">${pic(s[8])}<b>${stName(st)}</b></div>`)}}}
async function meetUp(t){const h=G.t/60;doneTask(t);art('out','li');let z=['你 来 了 ！ 我们 走 吧 。','You came! Let us go.'];if(h<t.at-.25){z=['你 来 早 了 ， 可是 没关系 ！','You are early, but never mind!'];G.t=Math.max(G.t,t.at*60)}else if(h>t.at+.5)z=['你 晚 了 ， 可是 没关系 。 我们 走 吧 。','You are late, but never mind. Let us go.'];
 const late=h>t.at+.5;await tell(talk('li',...z));const d=await ask(talk('li','你 想 喝 什么 ？ 我 买 。','What would you like to drink? I am buying.'),choose(DISH.filter(d=>d[5]=='d'),3,d=>d[0]).map(d=>[zh(d[0],d[8]),d[0]]),{leave:false});await eat(d);used(d);pass(60);need('mood',late?20:34);G.friends.li=(G.friends.li||0)+1;used(t.zh);await tell(talk('li','今天 真 高兴 ！ 下 次 见 ！','That was a happy day! See you next time!'))}
