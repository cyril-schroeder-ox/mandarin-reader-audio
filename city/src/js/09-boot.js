/* ---------- start ---------- */
async function boot(){size();
 try{await Promise.all([document.fonts.load('700 20px "City Sans"','面馆超市药店地铁站'),document.fonts.load('700 20px "City Brush"','面馆福')])}catch(e){}
 bake();const q=iso(G.x,G.y,30);cam.x=q[0];cam.y=q[1];cam.z=clamp(Math.min(VW,560)/340,1.1,1.7);hud();$('load').remove();requestAnimationFrame(loop);
 if(!G.seenIntro){sheet(`<div class="intro"><div class="logo" lang="zh-CN">街</div><h2>You just moved to a city where everything is in Chinese.</h2><p>Tap a place to walk there. Tap any word to look it up. Looking up the same word again on another day costs ${LOOK} minutes.</p><button class="btn red wide" data-close>Start</button></div>`).then(()=>{G.seenIntro=true;tick();save()})}
 setInterval(()=>{if(!paused)save()},8000)}
if(location.hostname=='localhost')window.cityTest={enter,pass,tick,morning,walkTo,night:()=>scene('hall',night),get G(){return G},get paused(){return paused},iso,cam};
boot();
