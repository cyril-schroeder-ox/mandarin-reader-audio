const V='city-8f384382f7',CORE=["./","index.html","manifest.webmanifest","fonts/city.woff2","fonts/brush.woff2","any-192.png","any-512.png","icon-192.png","icon-512.png"];
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('city-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;if(r.mode=='navigate')e.waitUntil(fill().catch(()=>{}));const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
