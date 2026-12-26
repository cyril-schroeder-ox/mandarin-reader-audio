/* App icons: 街 under a tiled roof, on the reader's red. */
import {createRequire} from 'node:module';const {chromium}=createRequire(import.meta.url)('playwright');import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const A=path.join(path.dirname(fileURLToPath(import.meta.url)),'assets'),f=fs.readFileSync(path.join(A,'city.woff2')).toString('base64');
const b=await chromium.launch(),p=await b.newPage();
for(const [n,s,m] of [['any-192',192,0],['any-512',512,0],['icon-192',192,1],['icon-512',512,1]]){await p.setViewportSize({width:s,height:s});
 await p.setContent(`<style>@font-face{font-family:C;src:url(data:font/woff2;base64,${f})}body{margin:0;background:transparent}</style><svg width="${s}" height="${s}" viewBox="0 0 100 100"><rect width="100" height="100" rx="${m?0:22}" fill="#c8281f"/><g transform="translate(50 50) scale(${m?.74:.92}) translate(-50 -50)"><path d="M4 30Q24 28 34 10H66Q76 28 96 30L92 38H8Z" fill="#2b3539"/><path d="M36 12H64" stroke="#ffd873" stroke-width="4" stroke-linecap="round"/><text x="50" y="86" font-family="C" font-weight="700" font-size="52" text-anchor="middle" fill="#fff">街</text></g></svg>`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:path.join(A,n+'.png'),omitBackground:true})}
await b.close();
