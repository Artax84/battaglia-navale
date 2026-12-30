// ============================================================
// SPRITE 16 BIT — disegnati pixel per pixel all'avvio su canvas nascosti.
// Densità: 2 pixel di disegno = 1 unità di gioco.
// ============================================================
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;c.g=g;return c}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function seeded(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function hex2(h){if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))}
function rgb(a){return'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('')}
// Rampa di 4 toni: ombre verso il blu, luci verso il giallo
const rampCache={};
function ramp(h){if(Array.isArray(h))return h;if(rampCache[h])return rampCache[h];const c=hex2(h);
  return rampCache[h]=[rgb([c[0]*.42+8,c[1]*.40+4,c[2]*.52+18]),rgb([c[0]*.72+4,c[1]*.70+2,c[2]*.78+10]),rgb(c),rgb([c[0]*1.12+26,c[1]*1.1+24,c[2]*1.02+12])]}
class Pix{
  constructor(w,h){this.w=w;this.h=h;this.d=new Array(w*h).fill(null)}
  set(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.d[y*this.w+x]=c}
  get(x,y){return x>=0&&y>=0&&x<this.w&&y<this.h?this.d[y*this.w+x]:null}
  tone(r,v,x,y){const i=Math.floor(v*r.length+(BAYER[(y&3)*4+(x&3)]/16-.5)*(this.dz??.55));return r[Math.max(0,Math.min(r.length-1,i))]}
  ell(cx,cy,rx,ry,col,clip){const r=ramp(col);for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){
    const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy>1||(clip&&!clip(x,y)))continue;this.set(x,y,this.tone(r,.58-dx*.28-dy*.42,x,y))}return this}
  limb(x0,y0,x1,y1,rad,col){const r=ramp(col),vx=x1-x0,vy=y1-y0,l2=vx*vx+vy*vy||1;
    for(let y=Math.floor(Math.min(y0,y1)-rad);y<=Math.max(y0,y1)+rad;y++)for(let x=Math.floor(Math.min(x0,x1)-rad);x<=Math.max(x0,x1)+rad;x++){
      const t=Math.max(0,Math.min(1,((x-x0)*vx+(y-y0)*vy)/l2)),dx=x-x0-vx*t,dy=y-y0-vy*t;if(dx*dx+dy*dy>rad*rad)continue;
      this.set(x,y,this.tone(r,.6-dx/rad*.3-dy/rad*.3,x,y))}return this}
  box(x,y,w,h,col){const r=ramp(col);for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,j===0||i===0?r[3]:j===h-1||i===w-1?r[1]:r[2]);return this}
  fill(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c);return this}
  tri(ax,ay,bx,by,cx,cy,col){const r=ramp(col),s=(px,py,qx,qy,x,y)=>(qx-px)*(y-py)-(qy-py)*(x-px);
    for(let y=Math.floor(Math.min(ay,by,cy));y<=Math.max(ay,by,cy);y++)for(let x=Math.floor(Math.min(ax,bx,cx));x<=Math.max(ax,bx,cx);x++){
      const a=s(ax,ay,bx,by,x,y),b=s(bx,by,cx,cy,x,y),c=s(cx,cy,ax,ay,x,y);if((a>=0&&b>=0&&c>=0)||(a<=0&&b<=0&&c<=0))this.set(x,y,r[2])}return this}
  // Contorno scuro da sala giochi, tinto dal colore vicino
  outline(c='#140c1c'){const o=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.get(x,y)){const n=this.get(x,y+1)||this.get(x-1,y)||this.get(x+1,y)||this.get(x,y-1);if(n)o.push([x,y,n])}
    for(const[x,y,n]of o){if(c==='tint'){const k=hex2(n);this.set(x,y,rgb([k[0]*.26+10,k[1]*.2+4,k[2]*.3+18]))}else this.set(x,y,c)}return this}
  canvas(){const c=mk(this.w,this.h);for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++){const v=this.d[y*this.w+x];if(v){c.g.fillStyle=v;c.g.fillRect(x,y,1,1)}}return c}
}
// Disegna uno sprite: (x,y) = centro in basso, in unità di gioco
function blit(c,x,y,flip,rot){cx.save();cx.translate(Math.round(x*2)/2,Math.round(y*2)/2);if(rot)cx.rotate(rot);if(flip)cx.scale(-1,1);cx.drawImage(c,-c.width/4,-c.height/2,c.width/2,c.height/2);cx.restore()}

// ---------- PERSONAGGI ----------
const HW=48,HH=60,HX=23,HB=57;
const LOOKS=CHARS.map((c,i)=>({skin:c.skin,shirt:c.col,pants:c.pants,shoes:c.shoes,hair:c.hair,hat:c.hat,kind:i,
  bw:{stocky:7.6,slim:5.6,round:8.4,medium:6.6}[c.build],belly:c.build==='round'?9:0,skirt:i===5,glasses:i===2,tie:i===3,vest:i===0}));
const POSES={
  idle:n=>({n:4,bob:[0,0,1,1][n],lf:[.08,0],lb:[-.12,0],af:[.15,.35],ab:[-.2,.3]}),
  run:n=>{const t=n/8*Math.PI*2,leg=a=>[Math.sin(a)*.95,Math.max(0,Math.cos(a+.5))*1.35],arm=a=>[Math.sin(a)*.95,1.0];
    return{n:8,bob:Math.abs(Math.cos(t))*2-1,lean:2,lf:leg(t),lb:leg(t+Math.PI),af:arm(t+Math.PI),ab:arm(t)}},
  jump:()=>({n:1,lean:1,bob:-1,lf:[.9,1.5],lb:[-.45,.5],af:[2.4,.3],ab:[-.9,.3]}),
  fall:()=>({n:1,bob:-1,lf:[.5,.6],lb:[-.4,.7],af:[1.9,.5],ab:[-1.9,-.4]}),
  climb:n=>{const s=[-1,0,1,0][n];return{n:4,back:1,bob:s*.5,lf:[.35,.7+s*.4],lb:[-.35,-.7+s*.4],af:[2.75+s*.25,-.2],ab:[-2.75+s*.25,.2]}},
  act:n=>({n:4,lean:1,lf:[.3,.1],lb:[-.35,.1],af:[[2.6,2.9,1.5,1.2][n],.3],ab:[.5,.9],swing:n}),
  hit:()=>({n:1,lean:-3,lf:[.7,.2],lb:[-.2,.2],af:[-2.2,-.3],ab:[-1.4,-.2],hurt:1}),
  land:()=>({n:1,bob:6,lean:2,lf:[1.05,1.75],lb:[-.5,1.5],af:[1.5,.5],ab:[-1.5,.3]}),
  crouch:()=>({n:1,bob:12,lean:1,lf:[1.35,2.3],lb:[.55,2.0],af:[.7,.9],ab:[.2,.8]}),
  swing:()=>({n:1,lf:[.5,.5],lb:[.2,.5],af:[3.0,0],ab:[2.8,.1],lean:-1}),
  wave:n=>({n:4,bob:n&1,lf:[.08,0],lb:[-.12,0],af:[2.5+(n&1)*.5,.2],ab:[-2.5-(n&1)*.5,-.2]}),
};
function headgear(p,L,hx,hy){const k=L.kind,h=L.hair,t=L.hat;
  const top=(col,ry,dy)=>p.ell(hx,hy-2+dy,8.6,ry,col,(x,y)=>y<=hy-3+dy);
  switch(k){
    case 0:p.fill(hx-8,hy-3,3,6,ramp(h)[1]);top(t,8.5,-1);p.box(hx-9,hy-5,20,2,t);p.fill(hx-1,hy-12,2,7,ramp(t)[3]);p.fill(hx+2,hy-11,3,1,'#fffce8');p.fill(hx+4,hy-10,2,2,'#fffce8');p.fill(hx-8,hy-3,17,1,ramp(L.skin)[1]);break;
    case 1:p.ell(hx-9,hy+2,3,7,h);p.fill(hx-8,hy-4,4,8,ramp(h)[1]);top('#e8e8f0',8.5,-1);p.box(hx-9,hy-5,19,2,'#e8e8f0');p.fill(hx-3,hy-9,6,2,'#40a0e0');break;
    case 2:p.fill(hx-8,hy-3,3,6,ramp(h)[2]);p.ell(hx-1,hy-6,9,4,t);p.box(hx+3,hy-5,9,2,t);break;
    case 3:p.fill(hx-8,hy-3,3,5,ramp(h)[1]);p.ell(hx,hy-8,7,5,'#38384c');p.fill(hx-7,hy-7,14,2,'#a02828');p.box(hx-11,hy-5,23,2,'#38384c');break;
    case 4:p.ell(hx-1,hy-5,9,6,h,(x,y)=>y<=hy-3);p.fill(hx-8,hy-4,3,6,ramp(h)[1]);p.fill(hx-3,hy-9,7,1,ramp(h)[3]);break;
    case 5:p.ell(hx-1,hy-4,9.5,7.5,h,(x,y)=>y<=hy-3||x<hx-3);p.ell(hx-7,hy+3,4.5,8,h);p.fill(hx-4,hy-9,7,1,'#fffbd8');break;
    case 'gray':p.ell(hx-1,hy-5,9,6,h,(x,y)=>y<=hy-3);p.ell(hx-4,hy-11,4,3.5,h);p.fill(hx-8,hy-4,3,7,ramp(h)[1]);break;
    case 'cap':p.fill(hx-8,hy-3,3,5,ramp(h)[1]);top(t,7.5,-1);p.box(hx+1,hy-5,11,2,t);break;
    case 'none':p.ell(hx-1,hy-5,9,6.5,h,(x,y)=>y<=hy-3);p.fill(hx-8,hy-4,3,6,ramp(h)[1]);break}}
function drawBody(L,q,tool){const p=new Pix(HW,HH),lean=q.lean||0,bob=q.bob||0,k=L.small?.78:1;
  p.dz=.14;const hipY=HB-17*k+bob,shY=hipY-11*k,hx=HX+lean*1.3,hy=shY-9,sx=HX+lean;
  const end=(x,y,a,l)=>[x+Math.sin(a)*l,y+Math.cos(a)*l];
  const leg=(ox,[a,b],dark)=>{const[kx,ky]=end(HX+ox,hipY,a,7.5*k),[fx,fy0]=end(kx,ky,a-b,8*k),fy=Math.min(fy0,HB-2);const c=dark?ramp(L.pants)[1]:L.pants;
    if(L.skirt){p.limb(HX+ox,hipY,kx,ky,2.3,L.skin);p.limb(kx,ky,fx,fy,2,L.skin)}else{p.limb(HX+ox,hipY,kx,ky,3.4,c);p.limb(kx,ky,fx,fy,2.7,c)}
    p.ell(fx+(q.back?0:1.6),fy+.6,3.9,2.4,L.shoes);for(let i=-3;i<=4;i++)p.set(fx+(q.back?0:1.6)+i,fy+3,'#1c1420');if(!q.back){p.set(fx+3.6,fy-.6,ramp(L.shoes)[3]);p.set(fx+4.6,fy,ramp(L.shoes)[3])}};
  const arm=(ox,[a,b],dark)=>{const[ex,ey]=end(sx+ox,shY+1,a,6*k),[wx,wy]=end(ex,ey,a+b,6*k);
    p.limb(sx+ox,shY+1,ex,ey,2.8,dark?ramp(L.shirt)[1]:L.shirt);p.limb(ex,ey,wx,wy,2,L.skin);p.ell(wx,wy,2.7,2.6,L.skin);return[wx,wy,a+b]};
  if(q.back){leg(-3,q.lb);leg(3,q.lf);arm(-L.bw+1,q.ab);arm(L.bw-1,q.af)}
  else{arm(-2,q.ab,1);leg(-1.5,q.lb,1);leg(1.5,q.lf)}
  p.limb(sx,shY+1.5,HX,hipY-1,L.bw,L.shirt);
  if(L.belly)p.ell(HX+1.5,hipY-4,L.belly,7,L.shirt);
  if(L.skirt)for(let i=0;i<8;i++){const w=6+i*.45;for(let x=-w;x<=w;x++)p.set(HX+x,hipY-2+i,ramp(L.shirt)[x<-2?3:x>3?1:2])}
  else{p.fill(HX-L.bw+1,hipY-1,L.bw*2-1,2,'#3a2418');if(!q.back)p.fill(HX+1,hipY-1,3,2,'#e8c040');if(L.vest&&!q.back){p.fill(HX-6,hipY,5,5,'#5c3820');p.fill(HX-5,hipY+1,3,3,'#9c6c40');p.fill(HX-6,hipY,5,1,'#c89458')}}
  if(L.vest){p.fill(sx-5,shY-1,2,10,'#f8e048');p.fill(sx+3,shY-1,2,10,'#f8e048');for(let x=-L.bw+1;x<L.bw;x++){p.set(sx+x*.9,shY+6,'#f4f6fa');p.set(sx+x*.9,shY+7,'#aab4c4')}}
  if(L.tie&&!q.back){p.fill(sx+2,shY-2,3,3,'#fff');p.fill(sx+3,shY,2,8,'#d82828')}
  const up=!q.back&&!tool&&Math.abs(q.af[0])>1.7;if(up)arm(3,q.af); // braccio alzato: dietro la testa
  p.ell(hx,hy,8,7.6,L.skin);
  if(q.back){p.ell(hx,hy-1,8,7.4,L.hair)}
  else{p.set(hx+8,hy+1,ramp(L.skin)[2]);p.fill(hx+7,hy+2,2,1,ramp(L.skin)[1]);
    if(q.hurt){for(const[a,b]of[[2,-2],[4,-2],[3,-1],[2,0],[4,0]])p.set(hx+a,hy+b,'#201018');p.fill(hx+2,hy+4,4,2,'#701820')}
    else{p.fill(hx+2,hy-2,4,4,'#fff');p.fill(hx+4,hy-2,2,4,'#201018');p.set(hx+4,hy-2,'#c8dcf8');p.fill(hx+1,hy-4,6,1,ramp(L.hair)[0]);p.fill(hx+3,hy+4,4,1,'#8c3830');p.set(hx+2,hy+3,'#8c3830');p.fill(hx+1,hy+1,2,1,'#f0a088')}
    if(L.glasses){p.fill(hx+1,hy-3,6,1,'#303040');p.fill(hx+1,hy+2,6,1,'#303040');p.fill(hx-6,hy-1,7,1,'#303040');p.fill(hx+1,hy-2,1,4,'#303040');p.ell(hx+4,hy+4,4,1.6,'#d8d8d8')}
    p.ell(hx-3,hy+1,1.8,2.2,ramp(L.skin).slice(0,3))}
  headgear(p,L,hx,hy);
  if(!q.back&&!up){const[wx,wy,a]=arm(1,q.af);
    if(tool==='hammer'){const ex=wx+Math.sin(a+1)*9,ey=wy+Math.cos(a+1)*9;p.limb(wx,wy,ex,ey,1.2,'#a06830');p.ell(ex,ey,4.2,3.4,'#a8b0c0')}
    if(tool==='roller'){p.limb(wx,wy,wx+5,wy-7,1,'#806040');p.box(wx+1,wy-12,10,5,'#f8e8b8')}}
  return p.outline('tint').canvas()}
function buildSet(L,list){const o={};for(const k of list){const[name,tool]=k.split(':');const n=POSES[name](0).n;o[k]=[];for(let i=0;i<n;i++)o[k].push(drawBody(L,POSES[name](i),tool))}return o}
const HERO=LOOKS.map(L=>buildSet(L,['idle','run','jump','fall','climb','hit','crouch','swing','land','act:hammer','act:roller']));
const NPCS=NPC_TYPES.map((t,i)=>buildSet({skin:t.skin,shirt:t.shirt,hair:t.hair,hat:t.hat||'#888',kind:t.hat?'cap':i===0?'gray':'none',pants:'#485070',shoes:'#403028',bw:t.small?5:6.4,skirt:t.skirt,small:t.small},['wave','run']));
function heroFrame(ci,st,n,tool){const S=HERO[ci],f=(a,s)=>S[a][Math.floor(n/s)%S[a].length];
  switch(st){case'walk':case'run':return f('run',4);case'climb':return f('climb',6);case'action':return f(tool==='roller'?'act:roller':'act:hammer',5);
    case'idle':return f('idle',16);default:return(S[st]||S.idle)[0]}}

// ---------- NEMICI ----------
const FOE={};
(function(){
  FOE.pigeon=[0,1,2,3].map(n=>{const p=new Pix(40,30),w=[-9,-3,6,-1][n];p.tri(10,15,2,12,3,19,'#586078');p.ell(18,17,10,6,'#8088a0');p.ell(27,13,4.5,5,'#4c7884');p.ell(29,9,4.6,4.2,'#68708c');
    p.fill(30,7,2,2,'#f87020');p.set(31,8,'#000');p.fill(33,9,4,2,'#e8b848');p.limb(17,15,12,15+w,3.6,'#b0b8cc');p.limb(12,15+w,7,15+w*1.2,2.4,'#5c6480');p.fill(18,23,1,4,'#e07048');p.fill(22,23,1,4,'#e07048');return p.outline().canvas()});
  const cat=(n,o)=>{const p=new Pix(56,40),t=n/6*Math.PI*2,c=o.c,hop=o.leap?-3:0;
    const L=(x,a)=>{const s=o.leap?(x>28?1:-1):Math.sin(t+a);p.limb(x,26+hop,x+s*5,34+hop*(o.leap?1:0),2.2,ramp(c)[a>2?1:2]);p.ell(x+s*5+1,35+hop,2.8,1.8,'#f8f0e0')};
    p.limb(13,22+hop,6,14+Math.sin(t)*3,2,c);p.limb(6,14+Math.sin(t)*3,7,8,1.7,c);
    if(o.sit){p.ell(22,27,9,9,c);p.ell(20,35,8,2.5,c)}else{L(17,3.1);L(35,0);L(21,0);L(38,3.1)}
    p.ell(26,(o.sit?25:23)+hop,13,6.5,c);for(let i=0;i<4;i++)p.fill(18+i*5,17+hop+(o.sit?2:0),2,6,ramp(c)[0]);
    const y=16+hop;p.tri(37,y-4,38,y-12,43,y-6,c);p.tri(44,y-6,48,y-12,49,y-3,c);p.ell(43,y,7.5,6.5,c);p.ell(46,y+3,4,2.8,'#f8f0e0');p.fill(42,y-2,2,3,'#d8f040');p.fill(47,y-2,2,3,'#d8f040');p.set(43,y-1,'#000');p.set(48,y-1,'#000');p.fill(46,y+1,2,1,'#e06070');
    if(o.leap)p.fill(44,y+4,5,2,'#701820');return p.outline().canvas()};
  FOE.cat=[0,1,2,3,4,5].map(n=>cat(n,{c:'#d88038'}));FOE.catSit=[cat(0,{c:'#d88038',sit:1})];FOE.catLeap=[cat(0,{c:'#d88038',leap:1})];
  FOE.wasp=[0,1].map(n=>{const p=new Pix(36,34);p.ell(13,n?8:13,5,n?7:4,['#7890b8','#a8c0e0','#d0e4f8','#fff']);p.ell(20,n?8:14,5,n?7:4,['#7890b8','#a8c0e0','#d0e4f8','#fff']);
    p.ell(12,21,8,6,'#f0b820');for(const x of[7,11,15])p.fill(x,16,2,10,'#282028');p.limb(5,23,1,26,1,'#282028');p.ell(21,19,5,5,'#604020');p.ell(27,19,5,5,'#f0b820');p.fill(28,16,3,4,'#e02020');p.set(29,17,'#fff');p.limb(28,14,32,10,.8,'#282028');return p.outline().canvas()});
  FOE.plant=[0,1,2,3].map(n=>{const p=new Pix(64,72),op=[2,6,13,1][n],hx=n===3?42:n===2?28:32,hy=n===3?34:n===2?22:26;
    p.limb(32,70,28,54,3,'#3c8838');p.limb(28,54,hx,hy+4,3,'#3c8838');p.ell(18,64,11,4.5,'#48a040');p.ell(46,65,11,4.5,'#48a040');
    p.ell(hx,hy-op/2-3,14,9,'#c83058',(x,y)=>y<=hy-op/2);p.ell(hx,hy+op/2+2,13,8,'#a82048',(x,y)=>y>=hy+op/2);
    if(op>3)p.fill(hx-10,hy-op/2,20,op,'#48081c');for(let i=-11;i<11;i+=5){p.tri(hx+i,hy-op/2,hx+i+4,hy-op/2,hx+i+2,hy-op/2+5,'#fff8e0');p.tri(hx+i,hy+op/2+1,hx+i+4,hy+op/2+1,hx+i+2,hy+op/2-3,'#fff8e0')}
    for(const[a,b]of[[-6,-7],[1,-9],[6,-6]])p.ell(hx+a,hy-op/2+b,1.8,1.5,'#f8d0d8');return p.outline().canvas()});
  FOE.rat=[0,1].map(n=>{const p=new Pix(36,20);p.limb(9,12,1,8+n*3,.9,'#d89090');p.ell(16,12,9,5.5,'#807484');p.ell(25,12,6,4.5,'#807484');p.ell(23,7,3,3,'#d8a0a0');p.fill(27,10,2,2,'#f03030');p.fill(31,13,2,2,'#f0a0a0');p.fill(11+n*2,16,3,2,'#d89090');p.fill(20-n*2,16,3,2,'#d89090');return p.outline().canvas()});
  FOE.bat=[0,1].map(n=>{const p=new Pix(44,30),d=n?6:-6;for(const s of[-1,1]){p.tri(22,13,22+s*19,13+d,22+s*12,20,'#584878');p.tri(22,13,22+s*19,13+d,22+s*10,8+d/3,'#705c98')}p.ell(22,15,6,7,'#483c60');p.tri(17,10,18,3,21,9,'#483c60');p.tri(23,9,26,3,27,10,'#483c60');p.fill(19,12,2,2,'#f8d030');p.fill(24,12,2,2,'#f8d030');p.fill(20,18,1,3,'#fff');p.fill(24,18,1,3,'#fff');return p.outline().canvas()});
  FOE.frog=[0,1].map(n=>{const p=new Pix(40,34);if(n){p.limb(12,20,5,30,2.5,'#48983c');p.limb(24,20,20,31,2.5,'#48983c')}else{p.ell(11,26,7,5,'#48983c');p.ell(27,28,4,3,'#48983c')}const y=n?-4:0;p.ell(19,23+y,12,7.5,'#60b848');p.ell(24,26+y,7,4,'#e8f0a0');p.ell(25,14+y,4.5,4.5,'#60b848');p.ell(26,14+y,2.5,2.5,['#fff']);p.fill(26,13+y,2,3,'#181018');p.fill(23,22+y,8,1,'#204820');return p.outline().canvas()});
  FOE.robot=[0,1].map(n=>{const p=new Pix(48,20);p.ell(23,12,20,6,'#484c5c',(x,y)=>y<=13);p.box(4,12,39,4,'#282c38');p.ell(22,7,6,2.5,'#88909c');p.fill(36,10,4,2,n?'#ff4040':'#802020');p.fill(10,17,5,2,'#181820');p.fill(31,17,5,2,'#181820');return p.outline().canvas()});
  FOE.scooter=[0,1].map(n=>{const p=new Pix(56,68);p.box(12,57,32,4,'#40c0a0');p.limb(43,58,38,30,1.6,'#a8b0c0');p.fill(33,29,10,3,'#303040');
    for(const x of[13,45]){p.ell(x,61,5,5,'#383840');p.ell(x,61,2,2,'#c0c8d0');p.set(x+(n?1:-1),61+(n?-1:1),'#fff')}
    p.limb(22,40,20,48,3.4,'#384878');p.limb(20,48,19,55,3,'#384878');p.limb(24,40,29,47,3.4,'#4860a0');p.limb(29,47,28,55,3,'#4860a0');p.ell(21,56,4.5,2.2,'#f0f0f0');p.ell(31,56,4.5,2.2,'#f0f0f0');
    p.limb(25,26,24,39,6.5,'#e87820');p.limb(26,26,33,31,2.8,'#e87820');p.ell(35,30,2.6,2.4,'#d8a068');p.ell(28,15,8,7.6,'#d8a068');p.ell(27,11,9,6,'#302028',(x,y)=>y<=13);p.box(20,9,19,2,'#d82040');p.fill(31,13,6,4,'#101020');p.set(32,14,'#80a0f0');p.fill(32,19,3,1,'#803028');return p.outline().canvas()});
})();

// ---------- OGGETTI ----------
const ITEM={};
(function(){
  const sp=(w,h,f)=>{const p=new Pix(w,h);f(p);return p.outline().canvas()};
  ITEM.coin=[7,5,2,5].map((r,i)=>sp(18,18,p=>{p.ell(8.5,8.5,r,7,'#f0b020');if(r>3)p.ell(8.5,8.5,r-2.5,4.5,['#c07808','#e8a010','#f8d048','#fff0a0'])}));
  ITEM.panino=sp(32,26,p=>{p.box(3,19,25,5,'#c88038');p.fill(2,16,27,3,'#a04838');p.fill(4,14,23,2,'#f8d048');for(let x=2;x<28;x+=5)p.fill(x,13,4,2,'#58b048');p.ell(15,9,13,7,'#e09848',(x,y)=>y<=12);for(const[x,y]of[[9,6],[15,4],[21,7],[13,9]])p.fill(x,y,2,1,'#fff0c0')});
  ITEM.ciambella=sp(30,28,p=>{p.ell(14,14,12,11,'#d89848',(x,y)=>(x-14)**2/20+(y-14)**2/14>1);p.ell(14,12.5,11,8.5,'#f088b0',(x,y)=>(x-14)**2/28+(y-14)**2/20>1);for(const[x,y,c]of[[6,10,'#fff'],[10,6,'#58c8e8'],[17,6,'#f8d048'],[21,10,'#fff'],[7,15,'#f8d048'],[21,16,'#58c8e8'],[14,19,'#fff']])p.fill(x,y,2,2,c)});
  ITEM.coffee=sp(28,28,p=>{p.ell(20,17,4.5,4.5,'#e8e8f0');p.ell(20,17,2,2,['#604030']);p.box(5,11,14,12,'#e8e8f0');p.fill(6,12,12,3,'#603018');p.fill(3,24,19,2,'#c0c0d0')});
  ITEM.helmet=sp(30,24,p=>{p.ell(14,14,11,11,'#f0c820',(x,y)=>y<=15);p.box(1,15,27,3,'#f0c820');p.fill(13,3,3,11,'#fff0a0')});
  ITEM.hammer=sp(28,30,p=>{p.limb(13,9,13,26,2,'#a06830');p.box(4,3,18,8,'#98a0b0')});
  ITEM.heart=sp(18,17,p=>{p.ell(5,5.5,4,4,'#e83040');p.ell(12,5.5,4,4,'#e83040');p.tri(1,7,16,7,8.5,15,'#e83040');p.fill(4,3,2,2,'#ffc0c8')});
  ITEM.flag=[0,1].map(on=>sp(34,60,p=>{p.fill(6,4,3,54,'#a8b0c0');p.ell(7,4,3,3,'#f0c030');for(let y=0;y<16;y++)p.fill(9,8+y,Math.round(20-Math.abs(8-y)*.6),1,on?(y<5?'#58e078':'#30a850'):(y<5?'#a0a0b0':'#707888'))}));
  ITEM.lily=sp(68,16,p=>{p.ell(33,7,31,5.5,'#40a850');p.tri(33,7,46,0,56,2,'#1c5838');p.ell(16,4,4,3,'#f890b8')});
})();
const glowC=(()=>{const c=mk(64,64),g=c.g.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.g.fillStyle=g;c.g.fillRect(0,0,64,64);return c})();

// ---------- CARATTERE BITMAP 5x7 ----------
const GL={};'0 3E5149453E,1 00427F4000,2 4261514946,3 2141454B31,4 1814127F10,5 2745454539,6 3C4A494930,7 0171090503,8 3649494936,9 064949291E,A 7E1111117E,B 7F49494936,C 3E41414122,D 7F4141221C,E 7F49494941,F 7F09090901,G 3E4149497A,H 7F0808087F,I 00417F4100,J 2040413F01,K 7F08142241,L 7F40404040,M 7F020C027F,N 7F0408107F,O 3E4141413E,P 7F09090906,Q 3E4151215E,R 7F09192946,S 4649494931,T 01017F0101,U 3F4040403F,V 1F2040201F,W 3F4038403F,X 6314081463,Y 0708700807,Z 6151494543,! 00005F0000,? 0201510906,. 0060600000,; 0050300000,: 0036360000,/ 2010080402,- 0808080808,+ 08083E0808,\' 0005030000,( 001C224100,) 0041221C00,% 2313086462,> 0041221408,< 0814224100,* 14083E0814," 0007000700,° 0006090906'.split(',').forEach(s=>{const k=s[0];GL[k]=s.slice(2).match(/../g).map(h=>parseInt(h,16))});GL[',']=GL[';'];
const PT={};
function ptxt(s,x,y,col='#fff',o={}){s=String(s).toUpperCase();const z=o.z||1,sh=o.sh===undefined?'#140c1c':o.sh,k=s+col+sh;let c=PT[k];
  if(!c){if(Object.keys(PT).length>600)for(const q in PT)delete PT[q];
    const ch=[...s.normalize('NFD')],n=ch.filter(a=>a!=='\u0300'&&a!=='\u0301').length;c=PT[k]=mk(n*6+1,11);let i=-1;
    const put=(X,Y)=>{if(sh)R(c.g,X+1,Y+1,1,1,sh)},ink=(X,Y)=>R(c.g,X,Y,1,1,col);
    for(const f of[put,ink]){i=-1;for(const a of ch){if(a==='\u0300'||a==='\u0301'){f(i*6+2,0);f(i*6+1,0);continue}i++;const m=GL[a];if(m)m.forEach((b,cxi)=>{for(let r=0;r<7;r++)if(b>>r&1)f(i*6+cxi,r+2)})}}}
  const w=(c.width-1)*z;if(o.al==='c')x-=w/2;else if(o.al==='r')x-=w;cx.drawImage(c,Math.round(x),Math.round(y)-2*z,c.width*z,c.height*z);return w}
