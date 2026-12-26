/* ---------- walking, camera, time ---------- */
const DOOR={b1:[4.5,5.8],noodle:[10.5,6.1],b2:[16.5,5.8],shop:[23.5,5.9],pharm:[30.1,5.8],b3:[35.5,5.8],metro:[10,11.6],park:[23.2,12.6]};
const HIT=[['b1',2,.4,7,5,190],['noodle',7.5,0,13.5,5.9,92],['b2',14,.4,19,5,190],['shop',20,.6,27,5,70],['pharm',28,.6,32,5,62],['b3',33,.4,38,5,190],['metro',4,12.4,9.5,15,60]];
const free=(x,y)=>{if(x<.4||x>MW-.4||y<5.2||y>MH-.4)return false;if(y>7&&y<10.6)return (x>9.2&&x<12.2)||(x>25.8&&x<28.6);if(x>4&&x<9.6&&y>12.2&&y<15.4)return false;if(x>18.6&&x<22&&y>14)return false;if(x>29.3&&x<32.7&&y>12.1&&y<13.4)return false;return true};
let path=[],arrive=null,ph=0,mdir=1,mback=false,moving=false,cam={x:0,y:0,z:1.35,free:0},paused=0,VW=0,VH=0;
function route(tx,ty){const N=2,k=(a,b)=>a*1000+b,s=[Math.round(G.x*N),Math.round(G.y*N)];let g=null,bd=1e9;
 for(let a=0;a<=MW*N;a++)for(let b=10;b<=MH*N;b++)if(free(a/N,b/N)){const d=(a/N-tx)**2+(b/N-ty)**2;if(d<bd){bd=d;g=[a,b]}}
 if(!free(s[0]/N,s[1]/N)){let sd=1e9,ss=s;for(let a=s[0]-3;a<=s[0]+3;a++)for(let b=s[1]-3;b<=s[1]+3;b++)if(free(a/N,b/N)){const d=(a/N-G.x)**2+(b/N-G.y)**2;if(d<sd){sd=d;ss=[a,b]}}s[0]=ss[0];s[1]=ss[1]}
 const D=new Map([[k(...s),0]]),P=new Map(),Q=[[0,...s]];
 while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const [,a,b]=Q.splice(m,1)[0];if(a==g[0]&&b==g[1])break;const d=D.get(k(a,b));
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const A=a+i,B=b+j;if(!free(A/N,B/N))continue;const e=d+Math.hypot(i,j);if(e<(D.get(k(A,B))??1e9)){D.set(k(A,B),e);P.set(k(A,B),[a,b]);Q.push([e+Math.hypot(A-g[0],B-g[1]),A,B])}}}
 const out=[];let q=g;while(q&&(q[0]!=s[0]||q[1]!=s[1])){out.unshift([q[0]/N,q[1]/N]);q=P.get(k(...q))}return out}
function walkTo(k){const d=DOOR[k];cam.free=0;path=route(...d);path.push(d);arrive=()=>enter(k);if(Math.hypot(G.x-d[0],G.y-d[1])<.4){path=[];arrive=null;enter(k)}}
const toW=(sx,sy)=>{const x=(sx-VW/2)/cam.z+cam.x,y=(sy-VH/2)/cam.z+cam.y;return [x,y]};
const unIso=(x,y)=>[(x/32+y/16)/2,(y/16-x/32)/2];
const inP=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>p[1])!=(q[j][1]>p[1])&&p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r};
function tapWorld(sx,sy){const p=toW(sx,sy);
 for(const s of SIGNS){const q=iso(s[0]+(s[0]==12.6?.2:0),s[1]-.1);if(Math.abs(p[0]-q[0])<s[2].length*9&&p[1]<q[1]-34&&p[1]>q[1]-74){sign(s);return}}
 for(let i=HIT.length-1;i>=0;i--){const [k,a,b,c,d,h]=HIT[i];if(inP(p,[iso(a,d),iso(c,d),iso(c,b),iso(c,b,h),iso(a,b,h),iso(a,d,h)])){walkTo(k);return}}
 const [x,y]=unIso(...p);if(x<-1||y<-1||x>MW+1||y>MH+1)return;if(y>12.1&&y<13.4&&x>19.5&&x<26.5){walkTo('park');return}cam.free=0;arrive=null;path=route(x,y)}
function sign(s){sheet(`<div class="plate">${zh(s[2],s[3])}</div>`);used(s[2])}

/* Drag to look around, pinch or wheel to zoom, tap to walk. */
{const P=new Map();let mv=0,pd=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1)mv=0;pd=0});
 cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
  if(P.size==1&&mv>10){cam.free=1;cam.x-=dx/cam.z;cam.y-=dy/cam.z;const q=unIso(cam.x,cam.y);const r=iso(clamp(q[0],0,MW),clamp(q[1],0,MH));cam.x=r[0];cam.y=r[1]}
  else if(P.size==2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)cam.z=clamp(cam.z*d/pd,.6,2.4);pd=d;mv=99}});
 const up=e=>{if(P.delete(e.pointerId)&&!P.size&&mv<=10&&e.type=='pointerup')tapWorld(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();cam.z=clamp(cam.z*(e.deltaY<0?1.1:.9),.6,2.4)},{passive:false})}

const NPC=[['x1',3,6.4,.5],['x2',20,6.6,-.35],['x3',12,11.3,.6],['x1',30,11.4,-.5],['x2',36,6.2,.4],['x3',25,6.3,-.55]].map(a=>({L:LOOKS[a[0]],x:a[1],y:a[2],v:a[3],ph:rnd(9)}));
const CARS=[{x:-6,y:8,v:-3.2,car:1,k:'#2f9e8f',taxi:1},{x:8,y:9.7,v:2.6,k:'#fff'},{x:30,y:9.6,v:3.5,car:1,k:'#d8d9d6'},{x:22,y:7.9,v:-2.3,k:'#fff'}];
function shade(){const h=G.t/60;const S=[[5,.55,'18,24,70'],[6.5,.22,'255,150,90'],[8,0,'255,200,140'],[16.5,0,'255,170,90'],[18.3,.24,'240,110,60'],[19.6,.46,'50,40,110'],[21,.56,'16,20,66'],[29,.56,'16,20,66']];let i=0;while(i<S.length-2&&h>S[i+1][0])i++;const a=S[i],b=S[i+1],f=clamp((h-a[0])/(b[0]-a[0]),0,1);const ca=a[2].split(',').map(Number),cb=b[2].split(',').map(Number);return [a[1]+(b[1]-a[1])*f,ca.map((v,j)=>v+(cb[j]-v)*f|0).join(',')]}
let last=0,acc=0;
function step(dt){ph+=dt;moving=false;
 if(!paused){if(path.length){const [tx,ty]=path[0],dx=tx-G.x,dy=ty-G.y,d=Math.hypot(dx,dy),s=(G.energy<15?2.3:3.9)*dt;if(d<=s){G.x=tx;G.y=ty;path.shift()}else{G.x+=dx/d*s;G.y+=dy/d*s;moving=true;const sx=dx-dy;if(Math.abs(sx)>.05)mdir=sx>0?1:-1;mback=dx+dy<-.2}if(!path.length&&arrive){const a=arrive;arrive=null;moving=false;a()}}
  acc+=dt;while(acc>=1.2){acc-=1.2;pass(1,true)}}
 for(const n of NPC){n.x+=n.v*dt;n.ph+=dt*.6;if(n.x>39||n.x<1)n.v*=-1}for(const v of CARS){v.x+=v.v*dt;if(v.x>MW+7)v.x=-7;if(v.x<-7)v.x=MW+7}
 const q=iso(G.x,G.y,30);if(!cam.free){const k=1-Math.pow(.002,dt);cam.x+=(q[0]-cam.x)*k;cam.y+=(q[1]-cam.y)*k}}
function draw(){const dpr=Math.min(devicePixelRatio||1,3);if(cv.width!=VW*dpr||cv.height!=VH*dpr){cv.width=VW*dpr;cv.height=VH*dpr}
 const h=G.t/60,sky=h<6||h>19.5?'#1d2b4a':h<7.5?'#e2a48c':h>17.8?'#d98a6b':G.wx=='晴'?'#8cc8cf':'#9fb3b6';cx.setTransform(1,0,0,1,0,0);cx.fillStyle=sky;cx.fillRect(0,0,cv.width,cv.height);
 cx.setTransform(dpr*cam.z,0,0,dpr*cam.z,(VW/2-cam.x*cam.z)*dpr,(VH/2-cam.y*cam.z)*dpr);cx.imageSmoothingQuality='high';if(bg)cx.drawImage(bg,-OX,-OY,BW,BH);
 const Z=PROPS.map(p=>[p[0]+p[1],p[2]]);const rain=G.wx=='下雨';for(const n of NPC)if(h>6&&h<23)Z.push([n.x+n.y,c=>person(c,n.x,n.y,n.L,{walk:1,ph:n.ph,dir:n.v>0?1:-1,umb:rain})]);for(const v of CARS)if(v.x>-.5&&v.x<MW+.5)Z.push([v.x+v.y,c=>scooter(c,v)]);
 Z.push([G.x+G.y,c=>person(c,G.x,G.y,LOOKS.me,{walk:moving,ph,dir:mdir,back:mback&&moving,umb:rain&&G.bag['伞']})]);Z.sort((a,b)=>a[0]-b[0]);for(const z of Z)z[1](cx);
 const [a,k]=shade();if(a>.01){cx.save();cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='multiply';const m=k.split(',').map(v=>255-(255-v)*a|0);cx.fillStyle=`rgb(${m})`;cx.fillRect(0,0,cv.width,cv.height);cx.restore();if(h<6.5||h>18)lights(cx,clamp(h<6.5?6.5-h:(h-18)/1.5,0,1))}
 if(G.wish&&!paused&&!moving){const p=iso(G.x,G.y,72);rr(cx,p[0]-14,p[1]-14,28,18,9,'#fff');cx.fillStyle='#2a211c';for(const d of [-6,0,6]){cx.beginPath();cx.arc(p[0]+d,p[1]-5,1.9,0,7);cx.fill()}}
 if(rain){cx.setTransform(dpr,0,0,dpr,0,0);cx.strokeStyle='rgba(220,235,245,.4)';cx.lineWidth=1.2;cx.beginPath();for(let i=0;i<90;i++){const x=(i*97+ph*60)%VW,y=(i*53+ph*900*(1+i%3*.2))%VH;cx.moveTo(x,y);cx.lineTo(x-3,y+13)}cx.stroke()}}
function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!$('scene').classList.contains('full')){step(dt);draw()}requestAnimationFrame(loop)}
function size(){VW=innerWidth;VH=innerHeight}
addEventListener('resize',size);
