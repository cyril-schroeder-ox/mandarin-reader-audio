/* ---------- game state ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HAN=/\p{Script=Han}/u;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=n=>Math.random()*n|0,any=a=>a[rnd(a.length)];
const GKEY='city1';
/* d: day (1 = Monday), t: minutes since midnight. sk[w]: words met. n times seen, ok read unaided, lk day of the last look-up. */
const fresh=()=>({v:1,d:1,t:9*60,money:200,food:38,energy:90,mood:60,x:10.4,y:11.4,bag:{},home:false,room:[],tasks:[],msgs:[],sk:{},step:0,job:false,sent:0,
  wx:'晴',wx2:'阴',wish:null,ill:null,med:null,friends:{},newd:[],seenIntro:false,lastReq:0,lastMeet:0});
let G=fresh();
try{const j=JSON.parse(localStorage.getItem(GKEY));if(j&&j.v)G=Object.assign(fresh(),j)}catch(e){}
function save(){try{localStorage.setItem(GKEY,JSON.stringify(G))}catch(e){}}

/* ---------- word knowledge ----------
   A word counts as known when it was read unaided on three days, or when all its characters are basic ones. */
const BASE=new Set(BASE_KNOWN);
const isNew=w=>HAN.test(w)&&(G.sk[w]?.ok||0)<3&&!([...w].every(c=>BASE.has(c))&&!G.sk[w]?.lk);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!='visible')save()});

/* ---------- reading skill ---------- */
function met(w){const s=G.sk[w]=G.sk[w]||{n:0,ok:0,lk:0};if(!s.n++&&isNew(w))G.newd.push(w)}
/* Credit for acting on a text correctly, for every word in it that was not looked up today. */
function used(zh){for(const w of new Set(zh.split(' '))){if(!DICT[w])continue;const s=G.sk[w]=G.sk[w]||{n:1,ok:0,lk:0};if(s.lk!=G.d&&s.od!=G.d){s.ok++;s.od=G.d}}checkOpen()}
const skillN=()=>Object.values(G.sk).filter(s=>s.ok>0).length;
const tier=()=>OPEN.filter(o=>skillN()>=o.n).length;
const isOpen=k=>{const o=OPEN.find(o=>o.k==k);return !o||skillN()>=o.n};
function checkOpen(){for(const o of OPEN)if(skillN()>=o.n&&!(G.opened||[]).includes(o.k)){(G.opened=G.opened||[]).push(o.k);toast(o.msg)}}
/* Mostly words already met; unseen ones only while the day has few new words. */
function choose(pool,n,key=x=>x){const w=x=>{const ws=key(x).split(' ').filter(isNew);return ws.some(y=>!G.sk[y])?G.newd.length<12?1.2:.15:ws.length?2.4:1};
 return pool.map(x=>[x,Math.pow(Math.random(),1/w(x))]).sort((p,q)=>q[1]-p[1]).slice(0,n).map(x=>x[0])}
