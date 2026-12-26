/* Build the game: node city/src/build.mjs [--dict]
   --dict refreshes data/dict.json from the reader's dictionary (mandarin-reader checked out next to this repository). */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
const SRC=path.dirname(fileURLToPath(import.meta.url)),OUT=path.dirname(SRC),rd=p=>fs.readFileSync(path.join(SRC,p),'utf8');
let src=rd('index.src.html').replace(/^@@include (\S+)\n/gm,(m,p)=>rd(p));
/* Every run of Chinese in the code, split at spaces: strings, templates and object keys alike. Comments do not count. */
const js=fs.readdirSync(path.join(SRC,'js')).sort().map(f=>rd('js/'+f)).join('\n').replace(/\/\*[\s\S]*?\*\//g,'').replace(/^const BASE_KNOWN=.*$/m,'');
const words=new Set((js.match(/\p{Script=Han}[\p{Script=Han} ]*/gu)||[]).flatMap(r=>r.split(' ')).filter(Boolean));
const DRAWN=new Set(['福','面馆福','面馆超市药店地铁站','地','号楼','公交站','和平街','禁止停车','请不要走草地']); // painted on walls, never tappable
/* Words the reader's dictionary lacks, or whose first meaning there is not the one used here. */
const GLOSS=JSON.parse(rd('data/gloss.json'));
if(process.argv.includes('--dict')){
 const RD=path.join(OUT,'..','..','mandarin-reader','src','data'),W=new Map(JSON.parse(fs.readFileSync(path.join(RD,'words.json'))).map(x=>[x[0],x[1]])),C=new Map(JSON.parse(fs.readFileSync(path.join(RD,'chars.json'))).map(x=>[x[0],x]));
 const tidy=t=>t.replace(/\((?:[^()]*)\)/g,'').replace(/\[[^\]]*\]/g,'').split(/;\s*/).map(x=>x.replace(/\bsth\b/g,'something').replace(/\bsb\b/g,'somebody').replace(/,?\s*etc\.?/g,'').trim()).filter(x=>x&&!/^(variant|surname|CL:|see |also |abbr)/i.test(x)).slice(0,3).join('; ');
 const D={},K={},miss=[];for(const w of [...words].sort()){if(DRAWN.has(w))continue;const g=GLOSS[w]||(W.has(w)?[W.get(w)[0][0],tidy(W.get(w)[0][1])]:null);if(!g||!g[1]){miss.push(w);continue}D[w]=g;if([...w].length>1)for(const c of w)if(C.has(c))K[c]=[C.get(c)[1].split('/')[0],C.get(c)[2]]}
 if(miss.length){console.error('No meaning for:',miss.join(' '));process.exit(1)}
 fs.writeFileSync(path.join(SRC,'data/dict.json'),JSON.stringify({d:D,c:K},null,0).replace(/\],"/g,'],\n"')+'\n')}
const {d:D,c:K}=JSON.parse(rd('data/dict.json'));const lack=[...words].filter(w=>!D[w]&&!DRAWN.has(w));if(lack.length){console.error('Run with --dict. Missing:',lack.join(' '));process.exit(1)}
const lit=o=>JSON.stringify(o).replace(/</g,'\\u003c');
let html=src.replace('__DICT__',()=>lit(D)).replace('__CHARS__',()=>lit(K));html=html.replace('@@VER',crypto.createHash('sha1').update(html).digest('hex').slice(0,7));
fs.mkdirSync(path.join(OUT,'..','dist','city','fonts'),{recursive:true});fs.writeFileSync(path.join(OUT,'..','dist','city','index.html'),html); // Claude artifact version
const head=`<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#c8281f">\n<link rel="icon" href="any-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n<meta name="mobile-web-app-capable" content="yes">\n`;
/* Same update rules as the reader: check on open and on return; reload at once when just opened or hidden, otherwise on the next return. */
const sw=`<script>if("serviceWorker" in navigator){const sw=navigator.serviceWorker,t0=Date.now(),had=!!sw.controller;let pend=false;const go=()=>{const l=+(sessionStorage.cityup||0);if(Date.now()-l<15000)return;sessionStorage.cityup=Date.now();location.reload()};
sw.register("sw.js",{updateViaCache:"none"}).then(r=>{const up=()=>r.update().catch(()=>{});setInterval(up,18e5);document.addEventListener("visibilitychange",()=>{if(document.visibilityState!="visible")return;if(pend)go();else up()})}).catch(()=>{});
sw.addEventListener("controllerchange",()=>{if(!had)return;if(Date.now()-t0<20000||document.visibilityState!="visible")go();else pend=true})}</script>\n</body>`;
fs.writeFileSync(path.join(OUT,'index.html'),html.replace('<title>',()=>head+'<title>').replace('</body>',()=>sw));
for(const f of fs.readdirSync(path.join(SRC,'assets')))if(f.endsWith('.woff2')){fs.mkdirSync(path.join(OUT,'fonts'),{recursive:true});fs.copyFileSync(path.join(SRC,'assets',f),path.join(OUT,'fonts',f));fs.copyFileSync(path.join(SRC,'assets',f),path.join(OUT,'..','dist','city','fonts',f))}else fs.copyFileSync(path.join(SRC,'assets',f),path.join(OUT,f));
const ic=(n,s,p)=>({src:n,sizes:s,type:'image/png',purpose:p});
fs.writeFileSync(path.join(OUT,'manifest.webmanifest'),JSON.stringify({id:'/mandarin-reader-audio/city/',name:'Jiē',short_name:'Jiē',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#c8281f',theme_color:'#c8281f',icons:[ic('any-192.png','192x192','any'),ic('any-512.png','512x512','any'),ic('icon-192.png','192x192','maskable'),ic('icon-512.png','512x512','maskable')]}));
const files=['index.html','manifest.webmanifest','fonts/city.woff2','fonts/brush.woff2','any-192.png','any-512.png','icon-192.png','icon-512.png'],h=crypto.createHash('sha1');for(const f of files)h.update(fs.readFileSync(path.join(OUT,f)));const V='city-'+h.digest('hex').slice(0,10);
/* The reader deletes caches it does not know when it updates, so a file missing from the cache is fetched and stored again. */
fs.writeFileSync(path.join(OUT,'sw.js'),`const V='${V}',CORE=${JSON.stringify(['./',...files])};
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('city-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;if(r.mode=='navigate')e.waitUntil(fill().catch(()=>{}));const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
`);
console.log('built',V,words.size,'words');
