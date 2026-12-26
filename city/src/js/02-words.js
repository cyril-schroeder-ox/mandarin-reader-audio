/* ---------- Chinese text and look-ups ---------- */
/* Text with spaces between words → tappable words. A second argument at call sites is the English, kept beside the text for whoever edits it. */
function zh(s){return `<span class="zh" lang="zh-CN">`+s.split(' ').map(w=>{if(!DICT[w]){if(HAN.test(w))console.warn('no entry: '+w);return esc(w)}met(w);return `<span class="z ${isNew(w)?'new':''}" data-w="${esc(w)}">${esc(w)}</span>`}).join('')+'</span>'}
const tone=s=>{const n=s.normalize('NFD');return /\u0304/.test(n)?1:/\u0301/.test(n)?2:/\u030c/.test(n)?3:/\u0300/.test(n)?4:5};
const pyHTML=p=>p.split(/\s+/).map(s=>`<span class="t${tone(s)}">${esc(s)}</span>`).join(' ');
const LOOK=5;
function openWord(w){const d=DICT[w];if(!d)return;const k=G.sk[w]=G.sk[w]||{n:1,ok:0,lk:0};const again=k.lk&&k.lk!=G.d||k.lt;let cost=0;
 if(again&&k.lk!=G.d){cost=LOOK;pass(LOOK)}k.lk=G.d;k.lt=1;
 if(isNew(w)&&!G.newd.includes(w))G.newd.push(w);save();
 const cs=[...w].length>1?[...w].filter(c=>CHARS[c]).map(c=>`<div class="chr"><b lang="zh-CN">${c}</b><span>${pyHTML(CHARS[c][0])}</span><i>${esc(CHARS[c][1])}</i></div>`).join(''):'';
 $('pop').innerHTML=`<div class="ph"><b lang="zh-CN">${esc(w)}</b><div><div class="py">${pyHTML(d[0])}</div><div>${esc(d[1])}</div></div><button class="ic" data-act="say" data-w="${esc(w)}" aria-label="Listen">${I.spk}</button></div>${cs}
 ${cost?`<div class="cost">+${cost} min</div>`:''}`;
 $('pop').classList.add('on')}
const closeWord=()=>$('pop').classList.remove('on');
document.addEventListener('click',e=>{const z=e.target.closest('[data-w].z');
 if(z){e.stopPropagation();e.preventDefault();openWord(z.dataset.w);return}
 const a=e.target.closest('[data-act]');if(a&&a.dataset.act=='say'){speak(a.dataset.w);return}
 if(!e.target.closest('#pop'))closeWord()},true);

/* ---------- speech: the reader's recorded clips when this device has them, else the device voice ---------- */
const AUR='/mandarin-reader/audio/';let AUI=null,aud=null;const PK={};
const fnv=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h.toString(16).padStart(8,'0')};
async function clip(t){try{if(!window.caches)return null;if(!AUI){const r=await caches.match(AUR+'index.json');if(!r)return null;AUI=await r.json()}
 const e=AUI.c['zh'+fnv(t)];if(!e)return null;const f=AUI.packs[e[0]].f;if(!PK[f]){const r=await caches.match(AUR+f);if(!r)return null;PK[f]=await r.blob()}return PK[f].slice(e[1],e[1]+e[2],'audio/webm')}catch(e){return null}}
async function speak(t){const b=await clip(t);if(b){aud=aud||new Audio();if(aud.src)URL.revokeObjectURL(aud.src);aud.src=URL.createObjectURL(b);aud.play().catch(()=>{});return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=.85;const v=speechSynthesis.getVoices().find(v=>/^zh[-_]CN/i.test(v.lang));if(v)u.voice=v;speechSynthesis.speak(u)}catch(e){}}

const svg=(p,v=24)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${p}</svg>`;
const I={spk:svg('<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18" class="s"/>'),go:svg('<path d="M9 5l7 7-7 7" class="s"/>'),
 phone:svg('<path d="M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 4v11h10V6H7z"/>'),bag:svg('<path d="M8 8V6a4 4 0 0 1 8 0v2h4l-1 14H5L4 8h4zm2 0h4V6a2 2 0 0 0-4 0v2z"/>'),book:svg('<path d="M5 3h13a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zm1 13a1.5 1.5 0 0 0 0 3h11v-3H6zM8 7v2h7V7H8z"/>'),
 food:svg('<path d="M3 11h18a9 9 0 0 1-6 8.5V21H9v-1.5A9 9 0 0 1 3 11zm5-8l1 6H7.5L6.5 3H8zm4 0l.5 6H11l-.3-6H12z"/>'),bolt:svg('<path d="M13 2L5 14h5l-1 8 9-13h-6l1-7z"/>'),heart:svg('<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.5A5 5 0 0 1 22 8c0 4-3 7-10 13z"/>'),
 sun:svg('<circle cx="12" cy="12" r="5"/><path class="s" d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M20 4l-2 2M6 18l-2 2"/>'),cloud:svg('<path d="M7 19a5 5 0 0 1-.5-10A6 6 0 0 1 18 9.5 4.8 4.8 0 0 1 17.5 19H7z"/>'),rain:svg('<path d="M7 15a4.5 4.5 0 0 1-.5-9A6 6 0 0 1 18 6.5 4.3 4.3 0 0 1 17.5 15H7z"/><path class="s" d="M8 18l-1 3M13 18l-1 3M18 18l-1 3"/>'),wind:svg('<path class="s" d="M2 9h12a3 3 0 1 0-3-3M2 13h17a3 3 0 1 1-3 3M2 17h8a2 2 0 1 1-2 2"/>')};
