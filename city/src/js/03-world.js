/* ---------- the street, drawn in isometric projection ----------
   x runs east, y runs south, z up in pixels. One tile is 64×32. */
const cv=$('world'),cx=cv.getContext('2d');
const iso=(x,y,z=0)=>[(x-y)*32,(x+y)*16-z];
const MW=40,MH=16,OX=MH*32+20,OY=215,BW=(MW+MH)*32+40,BH=(MW+MH)*16+OY+40;
function poly(c,p,f){c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
const tile=(c,x0,y0,x1,y1,f,z=0)=>poly(c,[iso(x0,y0,z),iso(x1,y0,z),iso(x1,y1,z),iso(x0,y1,z)],f);
function box(c,x0,y0,x1,y1,z0,z1,top,left,right){poly(c,[iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)],left);poly(c,[iso(x1,y1,z0),iso(x1,y0,z0),iso(x1,y0,z1),iso(x1,y1,z1)],right);tile(c,x0,y0,x1,y1,top,z1)}
/* Draw flat on a wall: local units are 40 per tile across, pixels down from height z. south = the face towards the street. */
function south(c,x0,y,z,fn){c.save();const p=iso(x0,y,z);c.transform(.8,.4,0,1,p[0],p[1]);fn(c);c.restore()}
function east(c,x,y1,z,fn){c.save();const p=iso(x,y1,z);c.transform(.8,-.4,0,1,p[0],p[1]);fn(c);c.restore()}
const FN='"City Sans","Noto Sans SC",sans-serif';
function txt(c,s,x,y,sz,f,al='center',fam=FN){c.fillStyle=f;c.font=`700 ${sz}px ${fam}`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)}
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
let RS=7;const sr=()=>(RS=(RS*16807)%2147483647)/2147483647;   // fixed seed: the street looks the same every time
let LIT=[];                                                      // lit windows and signs, redrawn over the night shade

function tower(c,x,no,col,dark){const w=5,h=172,F=6;box(c,x,.4,x+w,5,0,h,'#8d8f8c',col,dark);
 box(c,x+.25,.7,x+w-.25,4.7,h,h+1,'#a5a7a2','#777','#666');box(c,x+3.2,1.2,x+4.3,2.6,h,h+24,'#b9bdb9','#9aa09d','#7f8683');box(c,x+.8,1.4,x+1.7,2.3,h,h+15,'#dfe6e4','#c6cfcc','#a6b0ad');
 const win=(c,W,s)=>{for(let f=0;f<F;f++){const y=10+f*26;c.fillStyle='rgba(0,0,0,.1)';c.fillRect(0,y+19,W,2);const n=s?4:3;for(let i=0;i<n;i++){if(f==5&&s&&(i==1||i==2))continue;const wx=(i+.5)*W/n-14;
   c.fillStyle='rgba(0,0,0,.2)';c.fillRect(wx-2,y-2,32,19);const lit=sr()<.45;c.fillStyle=lit?'#a9cfd4':'#7fb0ba';c.fillRect(wx,y,28,15);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(wx,y,9,15);c.fillStyle='rgba(255,255,255,.75)';c.fillRect(wx+13,y,2,15);
   if(lit)LIT.push([s,x,wx,y,h]);const r=sr();
   if(r<.22){c.fillStyle='#e8ebe8';c.fillRect(wx+3,y+17,17,9);c.fillStyle='#aab2af';c.beginPath();c.arc(wx+11,y+21.5,3.5,0,7);c.fill()}
   else if(s&&r<.45){c.strokeStyle='#555';c.lineWidth=1;c.beginPath();c.moveTo(wx-3,y+17);c.lineTo(wx+31,y+17);c.stroke();['#e2574c','#f3f0e6','#4f86c6','#f2b632'].forEach((k,j)=>{c.fillStyle=k;c.fillRect(wx+j*8,y+17,6,8+j%2*3)})}}}};
 south(c,x,5,h,c=>{win(c,200,true);rr(c,64,130,72,42,0,'#3f4644');c.fillStyle='#8fc4c8';c.fillRect(68,140,31,32);c.fillRect(101,140,31,32);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(70,140,8,32);rr(c,56,122,88,16,2,'#2c5d8f');txt(c,no+'号楼',100,130.5,13,'#fff')});
 east(c,x+w,5,h,c=>win(c,184,false));
 box(c,x+1.4,5,x+3.6,5.5,0,4,'#c9c3b8','#a9a297','#948d82')}

function drawNoodle(c){const x=8,h=58;box(c,x,.6,x+5,5,0,h,'#6d3a2c','#a8432f','#7f2f21');
 south(c,x,5,h,c=>{c.fillStyle='#f3dfb8';c.fillRect(8,22,184,36);c.fillStyle='#5a2a1c';for(let i=0;i<9;i++)c.fillRect(8+i*23,22,3,36);c.fillRect(8,40,184,2);rr(c,76,20,48,38,0,'#4a2116');c.fillStyle='#f6c65b';c.fillRect(80,24,19,34);c.fillRect(101,24,19,34);c.fillStyle='#b8322a';for(let i=0;i<4;i++)c.fillRect(77+i*12,20,10,15)});
 const r=[[x-.5,5.9],[x+5.5,5.9],[x+5.5,-.2],[x-.5,-.2]],z=h;poly(c,[iso(...r[0],z-3),iso(...r[1],z-3),iso(x+5,3.2,z+34),iso(x,3.2,z+34)],'#3d4a4f');poly(c,[iso(...r[1],z-3),iso(...r[2],z-3),iso(x+5,1.5,z+34),iso(x+5,3.2,z+34)],'#2b3539');poly(c,[iso(x,3.2,z+34),iso(x+5,3.2,z+34),iso(x+5,1.5,z+34),iso(x,1.5,z+34)],'#536368');
 c.strokeStyle='rgba(255,255,255,.12)';c.lineWidth=2;for(let i=1;i<12;i++){const a=iso(x-.5+i*.5,5.9,z-3),b=iso(x+i*5/12,3.2,z+34);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
 south(c,x+1,5.7,h+26,c=>{rr(c,0,0,120,30,3,'#2a1510');c.strokeStyle='#e9b44c';c.lineWidth=2;c.strokeRect(3,3,114,24);txt(c,'面馆',60,16,25,'#ffd873','center','"City Brush",'+FN)});LIT.push(['n']);
 for(const lx of [x+.2,x+1.1,x+3.9,x+4.8]){const p=iso(lx,5.8,42);lantern(c,p[0],p[1])}
 stool(c,x+.7,6);stool(c,x+4.3,6)}
function lantern(c,x,y){c.fillStyle='#e9b44c';c.fillRect(x-3,y-11,6,3);c.fillRect(x-3,y+7,6,3);c.fillStyle='#d92b23';c.beginPath();c.ellipse(x,y,8.5,8,0,0,7);c.fill();c.fillStyle='rgba(255,190,90,.55)';c.beginPath();c.ellipse(x-2,y,3,7,0,0,7);c.fill();c.fillStyle='#e9b44c';c.fillRect(x-.5,y+10,1,6)}
function stool(c,x,y){const p=iso(x,y);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(p[0],p[1],14,7,0,0,7);c.fill();c.fillStyle='#2f6fb0';c.fillRect(p[0]-7,p[1]-12,3,12);c.fillRect(p[0]+4,p[1]-12,3,12);c.fillStyle='#4a90d0';c.beginPath();c.ellipse(p[0],p[1]-12,10,5,0,0,7);c.fill()}
function drawShop(c){const x=20,w=7,h=66;box(c,x,.6,x+w,5,0,h,'#dfe5df','#f1f3ec','#c9d2c9');box(c,x+1,1.5,x+2.5,3,h,h+14,'#c2cbc6','#aab4ae','#929d97');
 south(c,x,5,h,c=>{c.fillStyle='#1f8f4e';c.fillRect(0,0,280,25);txt(c,'超市',60,13.5,20,'#fff');c.fillStyle='#ffd447';c.fillRect(100,5,3,16);txt(c,'8:00–22:00',160,13.5,13,'#dff5e5');c.fillStyle='#9ccfd4';c.fillRect(8,30,264,36);c.fillStyle='#5b6b64';for(let i=0;i<8;i++)c.fillRect(8+i*37.5,30,2.5,36);
  ['#e2574c','#f2b632','#58a55c','#f08a3c','#e2574c'].forEach((k,i)=>{for(let j=0;j<4;j++){c.fillStyle=k;c.beginPath();c.arc(17+i*8+j*2,58-j*0,3.5,0,7);c.fill()}});rr(c,120,28,42,38,0,'#24402f');c.fillStyle='#bfe3e2';c.fillRect(123,31,17,35);c.fillRect(142,31,17,35);
  c.fillStyle='#e94e3d';c.fillRect(195,36,60,18);txt(c,'水果 便宜'.replace(' ',''),225,45.5,11,'#fff')});LIT.push(['s']);
 for(let i=0;i<7;i++){poly(c,[iso(x+i,5,40),iso(x+i+1,5,40),iso(x+i+1,5.6,30),iso(x+i,5.6,30)],i%2?'#fff':'#1f8f4e')}
 crate(c,x+.7,5.9,'#f08a3c');crate(c,x+1.6,5.9,'#d8372c');crate(c,x+5.5,5.9,'#7dbb42')}
function crate(c,x,y,k){box(c,x-.35,y-.25,x+.35,y+.25,0,9,'#b98a55','#a5733f','#8a5d31');for(let i=0;i<6;i++){const p=iso(x-.25+i%3*.25,y-.1+(i/3|0)*.2,11);c.fillStyle=k;c.beginPath();c.arc(p[0],p[1],4,0,7);c.fill();c.fillStyle='rgba(255,255,255,.4)';c.beginPath();c.arc(p[0]-1,p[1]-1.5,1.2,0,7);c.fill()}}
function drawPharm(c){const x=28,w=4,h=60;box(c,x,.6,x+w,5,0,h,'#e6e9ea','#fbfbf8','#ccd4d6');
 south(c,x,5,h,c=>{c.fillStyle='#1c6fb8';c.fillRect(0,0,160,22);txt(c,'药店',62,12,18,'#fff');c.fillStyle='#fff';c.fillRect(16,8.5,15,5);c.fillRect(21,3.5,5,15);c.fillStyle='#a8d4dc';c.fillRect(8,28,54,24);c.fillRect(110,28,42,24);rr(c,68,26,36,34,0,'#2d5a7a');c.fillStyle='#cfe9ee';c.fillRect(71,29,14,31);c.fillRect(87,29,14,31);
  c.fillStyle='#fff';for(let i=0;i<4;i++){c.fillRect(13+i*12,40,8,12);c.fillStyle=['#e2574c','#1f8f4e','#1c6fb8','#fff'][i];c.fillRect(13+i*12,44,8,3);c.fillStyle='#fff'}});LIT.push(['p'])}

/* Sprites that people can walk behind: [x,y,draw]. */
function tree(x,y,s=1,k=0){return [x,y,c=>{const p=iso(x,y),C=[['#3f7d3a','#57994a','#79b760'],['#c98a2b','#e0a63d','#f0c365'],['#d97f97','#eba0b2','#f7c6d0']][k];c.fillStyle='rgba(20,40,30,.22)';c.beginPath();c.ellipse(p[0]+10,p[1]+2,26*s,11*s,0,0,7);c.fill();c.fillStyle='#6b4a32';c.fillRect(p[0]-3,p[1]-30*s,6,30*s);
  [[0,-52,22,0],[-13,-42,16,0],[13,-40,17,0],[-4,-58,16,1],[8,-50,13,1],[-9,-62,8,2],[-14,-48,6,2]].forEach(q=>{c.fillStyle=C[q[3]];c.beginPath();c.arc(p[0]+q[0]*s,p[1]+q[1]*s,q[2]*s,0,7);c.fill()})}]}
function lamp(x,y){return [x,y,c=>{const p=iso(x,y);c.fillStyle='#39434a';c.fillRect(p[0]-1.5,p[1]-74,3,74);c.fillRect(p[0]-1,p[1]-74,18,3);c.fillStyle='#fff3c9';c.fillRect(p[0]+10,p[1]-71,9,4)},'lamp']}
function bench(x,y){return [x,y,c=>{box(c,x-.8,y-.2,x+.8,y+.2,8,11,'#b98552','#996a3d','#7d5530');box(c,x-.8,y-.26,x+.8,y-.2,11,24,'#a8764a','#b98552','#7d5530')}]}
function plate(x,y,s,bg='#1d5fa8',w=0){return [x,y,c=>{const p=iso(x,y),W=w||s.length*15+12;c.fillStyle='#59636a';c.fillRect(p[0]-1.5,p[1]-58,3,58);rr(c,p[0]-W/2,p[1]-66,W,22,3,'#fff');rr(c,p[0]-W/2+1.5,p[1]-64.5,W-3,19,2,bg);txt(c,s,p[0],p[1]-54.5,14,'#fff')}]}
const METRO=[7,13.6,c=>{const x=4.8,y=12.6,X=9.2,Y=14.8;tile(c,x,y,X,Y,'#5b666b');for(let i=0;i<8;i++)tile(c,x+.3+i*.42,y+.3,x+.6+i*.42,Y-.3,['#c4ccce','#a8b2b5','#8e999d','#748084','#5d686c','#495357','#363f43','#262d30'][i]);
  const g='rgba(150,215,225,.42)';poly(c,[iso(x,y,0),iso(X,y,0),iso(X,y,52),iso(x,y,40)],g);poly(c,[iso(X,Y,0),iso(X,y,0),iso(X,y,52),iso(X,Y,52)],'rgba(110,185,200,.5)');poly(c,[iso(x,Y,0),iso(X,Y,0),iso(X,Y,52),iso(x,Y,40)],'rgba(180,230,236,.28)');
  poly(c,[iso(x-.4,y-.3,42),iso(X+.3,y-.3,55),iso(X+.3,Y+.3,55),iso(x-.4,Y+.3,42)],'#e8ecec');poly(c,[iso(x-.4,Y+.3,42),iso(X+.3,Y+.3,55),iso(X+.3,Y+.3,49),iso(x-.4,Y+.3,36)],'#c23127');poly(c,[iso(X+.3,Y+.3,55),iso(X+.3,y-.3,55),iso(X+.3,y-.3,49),iso(X+.3,Y+.3,49)],'#972219');
  south(c,x+.8,Y+.31,43,c=>{c.save();c.transform(1,-.09,0,1,0,0);rr(c,0,0,112,20,2,'#c23127');txt(c,'地铁站',56,10.5,16,'#fff');c.restore()});
  const p=iso(4.2,15);c.fillStyle='#59636a';c.fillRect(p[0]-2,p[1]-78,4,78);rr(c,p[0]-13,p[1]-100,26,26,13,'#fff');rr(c,p[0]-11,p[1]-98,22,22,11,'#c23127');txt(c,'地',p[0],p[1]-86.5,14,'#fff')},'metro'];
const PROPS=[METRO,plate(12.8,7,'和平街'),plate(24,6.9,'禁止停车','#c0332a'),plate(17.4,12.3,'请不要走草地','#2f7d43'),lamp(3,6.9),lamp(13.6,6.9),lamp(20,6.9),lamp(28,6.9),lamp(34,6.9),lamp(11,10.8),lamp(30,10.8),
 tree(1,6.6),tree(8.2,6.9,.7),tree(16.8,6.9,.75),tree(26.6,6.9,.7,1),tree(32.7,6.9,.75),tree(37.4,6.8,.8,1),tree(2,13.5,1.1),tree(1.2,15,.9,1),tree(12,14.5,1),tree(15,15,1.15),tree(18,14.8,.9,2),tree(24.5,14.9,1.1,1),tree(27.3,13.4,.9),tree(33.5,14.6,1.15),tree(36.4,13.6,1),tree(38.5,14.9,1,1),bench(21.5,12.7),bench(25,12.7),
 [31,12.6,c=>{box(c,29.6,12.4,32.4,12.5,0,40,'#9ab','rgba(150,205,215,.55)','#789');box(c,29.5,12.2,32.5,13.2,40,55,'#e3e8e8','#2c6db0','#1f5288');south(c,29.5,13.2,55,c=>txt(c,'公交站',60,8,12,'#fff'));box(c,30,12.6,32,12.9,8,11,'#c8ccd0','#9aa','#788')}]];

let bg=null,BS=2;
function ground(c){tile(c,0,0,MW,MH,'#cdbfa9');poly(c,[iso(0,MH),iso(MW,MH),iso(MW,MH,-26),iso(0,MH,-26)],'#8a6f55');poly(c,[iso(MW,MH),iso(MW,0),iso(MW,0,-26),iso(MW,MH,-26)],'#6f5744');
 tile(c,0,0,MW,5,'#b9ad99');tile(c,0,5,MW,7,'#d9cdb8');c.strokeStyle='rgba(110,90,65,.16)';c.lineWidth=1;for(let x=0;x<=MW;x+=1)for(const [a,b] of [[5,7],[10.5,12]]){c.beginPath();c.moveTo(...iso(x,a));c.lineTo(...iso(x,b));c.stroke()}for(const y of [5.5,6,6.5,11,11.5]){c.beginPath();c.moveTo(...iso(0,y));c.lineTo(...iso(MW,y));c.stroke()}
 tile(c,0,7,MW,10.5,'#5d6468');tile(c,0,6.88,MW,7,'#efe7d8');tile(c,0,10.5,MW,10.62,'#efe7d8');for(let x=.5;x<MW;x+=2)if(!(x>9&&x<12)&&!(x>25&&x<29))tile(c,x,8.69,x+1,8.8,'#f2d15c');
 for(const X of [9.5,26])for(let i=0;i<5;i++)tile(c,X+i*.5,7.2,X+i*.5+.28,10.3,'#f1efe8');
 tile(c,0,12,MW,MH,'#7fae62');tile(c,3.6,12,10.4,15.6,'#cfc3ae');tile(c,19,12,27,13.2,'#dcc9a0');tile(c,22,13,23.5,16,'#dcc9a0');tile(c,28.8,12,33,13.6,'#cfc3ae');
 for(let i=0;i<260;i++){const x=sr()*MW,y=12.2+sr()*3.7;if((x>3.5&&x<10.5)||(x>19&&x<27&&y<13.3)||(x>22&&x<23.6)||(x>28.7&&x<33.1&&y<13.7))continue;const p=iso(x,y);c.fillStyle=['#6b9a50','#93bf74','#f5e6a0','#f0b8c4'][i%9<4?0:i%9<7?1:i%9<8?2:3];c.fillRect(p[0],p[1],i%9<7?3:2.5,2)}
 const q=iso(20.6,15);c.fillStyle='#5e9db0';c.beginPath();c.ellipse(q[0],q[1],58,24,0,0,7);c.fill();c.fillStyle='#86c2cf';c.beginPath();c.ellipse(q[0]-8,q[1]-4,34,11,0,0,7);c.fill();c.fillStyle='#7bb35c';for(const d of [-30,6,30]){c.beginPath();c.ellipse(q[0]+d,q[1]+8,8,3.5,0,0,7);c.fill()}
 // shadows of the buildings on the pavement
 c.globalAlpha=.14;for(const [a,b] of [[2,7],[8,13],[14,19],[20,27],[28,32],[33,38]])tile(c,a+.2,5,b+.7,5.8,'#1c2a3a');c.globalAlpha=1}
function bake(){BS=Math.min(2.2,Math.max(1.5,(devicePixelRatio||1)*.95));RS=7;LIT=[];bg=document.createElement('canvas');bg.width=BW*BS;bg.height=BH*BS;const c=bg.getContext('2d');c.setTransform(BS,0,0,BS,OX*BS,OY*BS);
 ground(c);tower(c,2,1,'#d98e6a','#b26c4c');drawNoodle(c);tower(c,14,2,'#6fa8a4','#4e8480');drawShop(c);drawPharm(c);tower(c,33,3,'#e3c07a','#bb9750');}
/* Night: warm windows and signs over the shade. */
function lights(c,a){c.save();c.globalAlpha=a;for(const l of LIT){if(l[0]===true)south(c,l[1],5,l[4],c=>{c.fillStyle='#ffdf8e';c.fillRect(l[2],l[3],28,15)});else if(l[0]===false)east(c,l[1]+5,5,l[4],c=>{c.fillStyle='#f3c873';c.fillRect(l[2],l[3],28,15)});
  else if(l[0]=='n'){south(c,9,5.7,84,c=>txt(c,'面馆',60,16,25,'#ffe08a','center','"City Brush",'+FN));south(c,8,5,58,c=>{c.fillStyle='rgba(255,205,110,.75)';c.fillRect(80,35,40,23);c.fillRect(12,24,60,16);c.fillRect(128,24,60,16)});for(const lx of [8.2,9.1,11.9,12.8]){const p=iso(lx,5.8,42);glow(c,p[0],p[1],34,'255,90,50')}}
  else if(l[0]=='s')south(c,20,5,66,c=>{c.fillStyle='rgba(225,255,235,.8)';c.fillRect(8,32,110,8);c.fillRect(164,55,108,10);c.fillRect(123,38,36,28);txt(c,'超市',60,13.5,20,'#fff')});
  else if(l[0]=='p')south(c,28,5,60,c=>{c.fillStyle='rgba(225,245,255,.8)';c.fillRect(8,30,54,10);c.fillRect(71,34,30,26);txt(c,'药店',62,12,18,'#fff')})}
 for(const p of PROPS)if(p[3]=='lamp'){const q=iso(p[0],p[1]);glow(c,q[0]+14,q[1]-66,46,'255,225,150');glow(c,q[0]+14,q[1],60,'255,215,130',.35,.5)}else if(p[3]=='metro'){const q=iso(7,14);glow(c,q[0],q[1]-15,80,'170,230,240',.5,.6)}c.restore()}
function glow(c,x,y,r,k,a=.6,f=1){c.save();c.translate(x,y);c.scale(1,f);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${k},${a})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}

/* ---------- people ---------- */
const LOOKS={me:{hair:'#2b211d',top:'#f2b632',leg:'#34506b',skin:'#f0c39c',bag:'#c8281f'},landlord:{hair:'#8d8d8d',top:'#4d6b57',leg:'#3c3c40',skin:'#e8b88f'},wang:{hair:'#3a2a28',top:'#b8478a',leg:'#453a56',skin:'#edc09a',bun:1},li:{hair:'#1d1a1c',top:'#3f86c9',leg:'#dfd9cc',skin:'#eebf97',cap:'#c8281f'},boss:{hair:'#1d1a1c',top:'#f6f3ea',leg:'#403530',skin:'#e6b28a',cap:'#f6f3ea',apron:'#a8432f'},cash:{hair:'#241c1a',top:'#1f8f4e',leg:'#333',skin:'#efc29c',bun:1},doc:{hair:'#2c2422',top:'#f7fafa',leg:'#4b5c68',skin:'#ecbc94',apron:'#1c6fb8'},x1:{hair:'#352621',top:'#7a5ba8',leg:'#33363f',skin:'#eec09a',bun:1},x2:{hair:'#a9a5a0',top:'#8a6f55',leg:'#4c4c48',skin:'#e5b48c'},x3:{hair:'#1f1b1b',top:'#d8574a',leg:'#5b6f86',skin:'#f1c7a2'}};
function person(c,x,y,L,o={}){const [px,py]=iso(x,y);c.save();c.translate(px,py);c.fillStyle='rgba(20,25,35,.25)';c.beginPath();c.ellipse(0,0,11,5,0,0,7);c.fill();const s=o.walk?Math.sin(o.ph*9):0,b=o.walk?Math.abs(Math.sin(o.ph*9))*2:0;if(o.dir<0)c.scale(-1,1);const back=o.back;
 c.fillStyle=L.leg;rr(c,-6+s*2,-13-Math.max(0,s)*3,5,13,2,L.leg);rr(c,1-s*2,-13-Math.max(0,-s)*3,5,13,2,L.leg);c.translate(0,-b);
 if(L.bag&&!back)rr(c,-11,-29,8,15,3,L.bag);rr(c,-8.5,-31,17,20,6,L.top);if(L.apron&&!back)rr(c,-5,-25,10,14,2,L.apron);if(L.bag&&back)rr(c,-7,-30,14,16,4,L.bag);
 c.save();c.translate(6.5,-28);c.rotate(-s*.5);rr(c,-2,0,5,14,2.5,L.top);c.restore();
 c.fillStyle=L.skin;c.beginPath();c.arc(0,-40,11,0,7);c.fill();c.fillStyle=L.hair;c.beginPath();if(back)c.arc(0,-41,11.5,0,7);else{c.arc(0,-41,11.5,Math.PI*.95,Math.PI*2.02);c.quadraticCurveTo(4,-46,-3,-45);c.quadraticCurveTo(-9,-44,-11,-38)}c.fill();
 if(L.bun){c.beginPath();c.arc(-5,-52,5.5,0,7);c.fill()}if(L.cap){c.fillStyle=L.cap;c.beginPath();c.arc(0,-43,11.8,Math.PI,0);c.fill();if(!back)c.fillRect(4,-45,13,3)}
 if(!back){c.fillStyle='#2a1d18';c.fillRect(1.5,-40,2.2,3.5);c.fillRect(6.8,-40,2.2,3.5);c.fillStyle='rgba(220,90,70,.35)';c.beginPath();c.arc(-1,-34.5,2.2,0,7);c.arc(9,-34.5,1.8,0,7);c.fill()}
 if(o.umb){c.fillStyle='#444';c.fillRect(7,-66,1.5,44);c.fillStyle='#c8281f';c.beginPath();c.moveTo(-16,-58);c.quadraticCurveTo(8,-86,32,-58);c.quadraticCurveTo(24,-62,16,-58);c.quadraticCurveTo(8,-62,0,-58);c.quadraticCurveTo(-8,-62,-16,-58);c.fill()}
 c.restore()}
function scooter(c,v){const [px,py]=iso(v.x,v.y);c.save();c.translate(px,py);c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,2,24,9,0,0,7);c.fill();const f=v.v>0?1:-1;c.scale(f,1);
 if(v.car){c.transform(1,.5*f,0,1,0,0);rr(c,-34,-22,68,20,6,v.k);rr(c,-20,-36,38,17,6,v.k);rr(c,-16,-33,14,11,2,'#bfe0e6');rr(c,1,-33,14,11,2,'#bfe0e6');c.fillStyle='#23282b';for(const w of [-20,20]){c.beginPath();c.arc(w,-2,7,0,7);c.fill()}rr(c,30,-17,4,5,1,'#fff3c0');if(v.taxi){rr(c,-7,-41,12,5,1,'#fff');c.save();c.scale(f,1);txt(c,'出租车',0,-12,9,'#fff');c.restore()}}
 else{c.transform(1,.5*f,0,1,0,0);c.fillStyle='#23282b';for(const w of [-13,14]){c.beginPath();c.arc(w,-4,5.5,0,7);c.fill()}rr(c,-14,-14,24,8,3,'#f2b632');rr(c,-20,-32,15,17,2,'#2f7fd0');c.fillStyle='#444';c.fillRect(11,-26,2,20);rr(c,-4,-34,10,18,4,'#2f7fd0');c.fillStyle='#f2b632';c.beginPath();c.arc(2,-40,7,0,7);c.fill()}
 c.restore()}
