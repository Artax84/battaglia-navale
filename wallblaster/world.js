// ============================================================
// MONDO — mappe a caselle, collisioni, telecamera e fondali
// '#' solido  '=' passerella  'H' scala  '|' liana  '~' acqua  '^' rovi
// ============================================================
const T=16;
let world=null;const cam={x:0,y:0};
function viewH(){return isMobile?TOUCH_Y-4:H}
class GameMap{
  constructor(id,name,theme,w,h){Object.assign(this,{id,name,theme,w,h,par:120,start:[3,h-4],exit:null,doors:[],fix:[],folk:[],coins:[],pups:[],foes:[],flags:[],signs:[],movers:[],swings:[],stairs:[],grass:[],decor:[],lights:[]});
    this.g=Array.from({length:h},()=>new Array(w).fill('.'))}
  box(x,y,w,h,c='#'){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(j>=0&&j<this.h&&i>=0&&i<this.w)this.g[j][i]=c;return this}
  at(x,y){if(x<0||x>=this.w)return'#';if(y<0||y>=this.h)return'.';return this.g[y][x]}
  solid(x,y){return this.at(x,y)==='#'}
  climb(x,y){const c=this.at(x,y);return c==='H'||c==='|'}
  oneway(x,y){return this.at(x,y)==='='||(this.climb(x,y)&&!this.climb(x,y-1))}
  row(y,...xs){for(const x of xs)this.coins.push({x:x*T+8,y:y*T+8});return this}
}
// Sposta un corpo {x,y,w,h,vx,vy} risolvendo le collisioni. drop = attraversa le passerelle
function moveBody(L,b,dx,dy,drop){
  b.hitWall=false;
  if(dx){b.x+=dx;const y0=Math.floor((b.y+1)/T),y1=Math.floor((b.y+b.h-1)/T);
    if(dx>0){const t=Math.floor((b.x+b.w)/T);for(let y=y0;y<=y1;y++)if(L.solid(t,y)){b.x=t*T-b.w-0.01;b.hitWall=true;break}}
    else{const t=Math.floor(b.x/T);for(let y=y0;y<=y1;y++)if(L.solid(t,y)){b.x=(t+1)*T;b.hitWall=true;break}}}
  const feet0=b.y+b.h;b.y+=dy;b.onG=false;b.ride=null;
  const x0=Math.floor((b.x+1)/T),x1=Math.floor((b.x+b.w-1)/T);
  if(dy>=0){const feet=b.y+b.h,ty=Math.floor(feet/T);
    for(let x=x0;x<=x1;x++){const top=ty*T;
      if(L.solid(x,ty)||(!drop&&L.oneway(x,ty)&&feet0<=top+0.5)){b.y=top-b.h;b.vy=0;b.onG=true;break}}
    if(!b.onG&&!drop)for(const m of L.movers)if(b.x+b.w>m.x&&b.x<m.x+m.w&&feet0<=m.y+3&&feet>=m.y-0.5){b.y=m.y-b.h;b.vy=0;b.onG=true;b.ride=m;break}}
  else{const t=Math.floor(b.y/T);for(let x=x0;x<=x1;x++)if(L.solid(x,t)){b.y=(t+1)*T;b.vy=0;break}}
}
function updateMovers(L){for(const m of L.movers){const ox=m.x,oy=m.y;
  if(m.kind==='lift'){if(m.on){if(m.wait>0)m.wait--;else{m.y+=m.dir*0.8;if(m.y<=m.y0){m.y=m.y0;m.dir=1;m.wait=90}if(m.y>=m.y1){m.y=m.y1;m.dir=-1;m.wait=90}}}}
  else if(m.kind==='lily'){const on=P.ride===m;m.sink=Math.max(0,Math.min(20,(m.sink||0)+(on?.22:-.4)));m.y=m.y0+m.sink+Math.sin(frame*.04+m.x)*.6}
  m.dx=m.x-ox;m.dy=m.y-oy}}
function camTarget(L,h){const vh=viewH(),mw=L.w*T,mh=L.h*T;
  const tx=mw<=W?(mw-W)/2:Math.max(0,Math.min(mw-W,h.x+h.w/2-W/2+h.face*18)),ty=mh<=vh?mh-vh:Math.max(0,Math.min(mh-vh,h.y+h.h-vh*.62));return[tx,ty]}
function updateCam(L,h,snap){const[tx,ty]=camTarget(L,h);if(snap){cam.x=tx;cam.y=ty}else{cam.x+=(tx-cam.x)*.09;cam.y+=(ty-cam.y)*(h.onG||h.onL?.09:.05);
  const vh=viewH();if(h.y-cam.y<50)cam.y=Math.max(Math.min(0,ty),h.y-50);if(h.y+h.h-cam.y>vh-40)cam.y=Math.min(L.h*T-vh,h.y+h.h-vh+40)}}

// ---------- FONDALI ----------
function leaves(g,cx,cy,rx,ry,col,rnd,n){const p=new Pix(Math.ceil(rx*2+12),Math.ceil(ry*2+12)),r=ramp(col),ox=rx+6,oy=ry+6;
  p.ell(ox,oy,rx,ry,[r[0]]);
  for(let i=0;i<n;i++){const a=rnd()*6.28,d=Math.sqrt(rnd()),x=ox+Math.cos(a)*rx*d,y=oy+Math.sin(a)*ry*d,l=.62-(x-ox)/rx*.2-(y-oy)/ry*.45,c=r[Math.max(0,Math.min(3,Math.floor(l*4+rnd()*.9-.4)))],s=1+Math.floor(rnd()*3);
    p.fill(Math.round(x),Math.round(y),s+2,s,c);p.set(x+s+2,y+s-1,c)}
  g.drawImage(p.canvas(),Math.round(cx-ox),Math.round(cy-oy))}
function dither(g,x,y,w,h,a,b){const A=hex2(a),B=hex2(b);for(let j=0;j<h;j+=2){const t=j/h*8,k=Math.floor(t),f=t-k;for(let i=0;i<8;i+=2){const v=Math.min(8,k+(f>BAYER[((j/2)&3)*4+(i/2)]/16?1:0))/8;g.fillStyle=rgb(A.map((c,q)=>c+(B[q]-c)*v));for(let X=x+i;X<x+w;X+=8)g.fillRect(X,y+j,2,2)}}}
function brickPatch(g,cx,cy,rx,ry,rnd){for(let y=-ry;y<ry;y+=8)for(let x=-rx-8;x<rx;x+=16){const X=x+((y/8)&1?8:0);if((X*X)/(rx*rx)+(y*y)/(ry*ry)>.75+rnd()*.35)continue;R(g,cx+X,cy+y,16,8,'#6a4a3c');R(g,cx+X+1,cy+y+1,14,6,rnd()<.5?'#a85c40':'#985038');R(g,cx+X+1,cy+y+1,14,1,'#c07850')}}
function maiolica(g,x,y){R(g,x,y,16,16,'#e8e4d4');R(g,x,y,16,1,'#b8b4a8');R(g,x,y,1,16,'#b8b4a8');R(g,x+7,y+3,3,11,'#2858a8');R(g,x+3,y+7,11,3,'#2858a8');R(g,x+7,y+7,3,3,'#f0b030');for(const[a,b]of[[2,2],[13,2],[2,13],[13,13]])R(g,x+a,y+b,2,2,'#48a078')}
const WALLS={androne:['#d8b888','#b08860'],scala:['#c8c0a0','#988c78']};
function paintInterior(L,g,rnd,dmg){const W2=L.w*32,H2=L.h*32,[a,b]=WALLS[L.theme];
  dither(g,0,0,W2,H2,a,b);
  for(let i=0;i<W2*H2/900;i++)R(g,rnd()*W2,rnd()*H2,2+rnd()*4,1,rnd()<.5?'rgba(255,240,210,.18)':'rgba(70,40,40,.12)');
  for(let i=0;i<L.w*L.h/70*dmg;i++){const x=rnd()*W2,y=rnd()*H2;if(rnd()<.45)brickPatch(g,x,y,18+rnd()*30,12+rnd()*22,rnd);else{let X=x,Y=y;for(let k=0;k<18;k++){R(g,X,Y,2,3,'#7c5c48');X+=(rnd()-.5)*7;Y+=3}}}
  // zoccolo di maioliche e lesene sopra ogni pavimento
  for(let y=1;y<L.h;y++)for(let x=0;x<L.w;x++)if(L.solid(x,y)&&!L.solid(x,y-1)){const X=x*32,Y=y*32;for(let j=1;j<=3;j++)for(let i=0;i<2;i++)if(!L.solid(x,y-Math.ceil(j/2)))maiolica(g,X+i*16,Y-j*16);if(!L.solid(x,y-2)){R(g,X,Y-54,32,6,'#785040');R(g,X,Y-54,32,2,'#b08060')}}
  for(const s of L.stairs)paintStairs(g,s);
}
function paintStairs(g,s){const n=Math.round((s.y0-s.y1)/8),dx=(s.x1-s.x0)*2/n,dir=Math.sign(dx);
  for(let i=0;i<n;i++){const x=s.x0*2+dx*i,y=s.y0*2-(i+1)*16,X=Math.round(Math.min(x,x+dx)),w2=Math.ceil(Math.abs(dx));R(g,X,y,w2,16+18,'#6c6474');R(g,X,y+20,w2,12,'#504858');R(g,X-1,y,w2+2,5,'#e8e0d8');R(g,X-1,y,w2+2,2,'#fffaf0');R(g,X-1,y+5,w2+2,2,'#8c8490')}
  for(let i=0;i<=n;i++){const x=s.x0*2+dx*i,y=s.y0*2-i*16;R(g,x,y-40,2,40,'#30303c');if(i<n)for(let k=0;k<Math.abs(dx);k++)R(g,x+dir*k,y-42-16*k/Math.abs(dx),2,5,'#8c4428')}}
function paintDecor(g,L){for(const d of L.decor){const x=d.x*32,y=d.y*32;switch(d.t){ // y = pavimento
  case'mail':R(g,x-2,y-88,100,52,'#4a3020');for(let j=0;j<3;j++)for(let i=0;i<6;i++){const X=x+i*16,Y=y-86+j*16;R(g,X,Y,15,15,'#b0a080');R(g,X,Y,15,1,'#e0d4b0');R(g,X+3,Y+4,9,2,'#30241c');R(g,X+3,Y+9,6,3,'#f0ecd8');if((i*7+j*3)%5===0)R(g,X+2,Y+1,10,6,'#f8f4e8')}break;
  case'booth':R(g,x,y-104,120,104,'#6c4028');R(g,x+4,y-100,112,96,'#8c5838');R(g,x+10,y-92,100,48,'#283848');R(g,x+12,y-90,96,44,'#506c80');for(let i=0;i<40;i++)R(g,x+20+i,y-90+i,8,2,'rgba(200,230,250,.25)');R(g,x+2,y-46,116,6,'#d0a060');R(g,x,y-120,120,16,'#38241c');g.fillStyle='#f0d070';g.font='bold 14px monospace';g.fillText('PORTINERIA',x+18,y-107);for(let i=0;i<3;i++){R(g,x+10+i*36,y-34,28,28,'#784828');R(g,x+10+i*36,y-34,28,2,'#b07848')}break;
  case'pot':{const r=seeded(d.x*99);R(g,x+4,y-22,24,22,'#b05c34');R(g,x+2,y-26,28,6,'#d07c48');R(g,x+6,y-20,4,18,'#d07c48');leaves(g,x+16,y-48,20,24,'#48884c',r,120);break}
  case'bike':for(const a of[14,58]){g.strokeStyle='#282830';g.lineWidth=3;g.beginPath();g.arc(x+a,y-14,12,0,7);g.stroke();g.strokeStyle='#a0a8b0';g.lineWidth=1;g.beginPath();g.moveTo(x+a-11,y-14);g.lineTo(x+a+11,y-14);g.moveTo(x+a,y-25);g.lineTo(x+a,y-3);g.stroke()}g.strokeStyle='#38a0a8';g.lineWidth=3;g.beginPath();g.moveTo(x+14,y-14);g.lineTo(x+28,y-36);g.lineTo(x+52,y-36);g.lineTo(x+34,y-14);g.lineTo(x+14,y-14);g.moveTo(x+58,y-14);g.lineTo(x+50,y-46);g.lineTo(x+42,y-46);g.stroke();R(g,x+20,y-42,14,4,'#583020');break;
  case'notice':R(g,x,y-90,52,40,'#583820');R(g,x+3,y-87,46,34,'#c89858');for(const[a,b,c]of[[6,-84,'#f8f4e8'],[24,-82,'#f8e070'],[8,-66,'#a8d8f0'],[30,-64,'#f8f4e8']]){R(g,x+a,y+b,15,14,c);R(g,x+a+2,y+b+4,10,1,'#605850');R(g,x+a+2,y+b+7,8,1,'#605850')}break;
  case'pillar':R(g,x,d.top*32,32,y-d.top*32,'#b8ac9c');R(g,x+3,d.top*32,5,y-d.top*32,'#e0d8c8');R(g,x+25,d.top*32,7,y-d.top*32,'#887c74');R(g,x-6,d.top*32,44,10,'#d8ccb8');R(g,x-6,y-14,44,14,'#988c80');R(g,x-6,y-14,44,3,'#d8ccb8');break;
  case'tubes':for(const X of[x+6,x+d.w*32-10]){R(g,X,d.top*32,5,y-d.top*32,'#687080');R(g,X+1,d.top*32,1,y-d.top*32,'#c0c8d8')}g.strokeStyle='#788090';g.lineWidth=3;g.beginPath();g.moveTo(x+8,d.top*32+6);g.lineTo(x+d.w*32-8,y-4);g.stroke();break;
  case'greenhouse':R(g,x,y-150,180,150,'rgba(150,210,210,.28)');for(let i=0;i<=6;i++)R(g,x+i*30-2,y-150,4,150,'#d8e8e0');for(let j=0;j<4;j++)R(g,x,y-150+j*46,182,4,'#a8c0b8');g.fillStyle='rgba(150,210,210,.3)';g.strokeStyle='#d8e8e0';g.lineWidth=4;g.beginPath();g.moveTo(x-6,y-150);g.lineTo(x+90,y-196);g.lineTo(x+186,y-150);g.closePath();g.fill();g.stroke();break;
  case'tree':{const r=seeded(d.x*31),top=d.top*32,w=d.w||30;for(let Y=top;Y<y;Y+=2){const k=(Y-top)/(y-top),q=w*(.75+.5*k*k*k),s=Math.sin(Y*.021+d.x)*5;R(g,x-q/2+s,Y,q,2,'#4c3020');R(g,x-q/2+s+3,Y,q*.45,2,'#7c5434');R(g,x-q/2+s+5,Y,q*.14,2,'#a47848');if(r()<.4)R(g,x-q/2+s+r()*q*.8,Y,2,6,'#341f18');if(r()<.12)R(g,x-q/2+s+2,Y,5+r()*6,3,'#5c9440')}
    for(let i=0;i<9;i++)leaves(g,x+(r()-.5)*170,top+(r()-.6)*70,34+r()*26,22+r()*16,['#2c7440','#3c8c44','#58a048'][i%3],r,150);break}
}}}
function lampAt(g,x,y){R(g,x-2,y-10,4,10,'#584020');R(g,x-8,y,16,4,'#a87c30');R(g,x-7,y+4,14,12,'#fff0a8');R(g,x-5,y+6,10,8,'#fffce8');R(g,x-5,y+16,10,2,'#a87c30')}
function paintGarden(L,g,rnd){const W2=L.w*32;
  for(let x=0;x<L.w;x++){for(let y=1;y<L.h;y++)if(L.solid(x,y)&&!L.solid(x,y-1)&&rnd()<.55)leaves(g,x*32+rnd()*32,y*32-8,24+rnd()*22,14+rnd()*24,rnd()<.5?'#245c44':'#2c6c48',rnd,90)}
  paintDecor(g,L)}
function paintSolids(L,g,rnd){const gard=L.theme==='giardino';
  for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const c=L.g[y][x],X=x*32,Y=y*32;
    if(c==='#'){const top=!L.solid(x,y-1)&&y>0;
      if(gard){R(g,X,Y,32,32,'#5c3c2c');for(let i=0;i<9;i++)R(g,X+rnd()*28,Y+rnd()*30,2+rnd()*5,2,rnd()<.5?'#744c34':'#442c24');if(rnd()<.35){const a=X+4+rnd()*16,b=Y+8+rnd()*14;R(g,a,b,9,6,'#8c8078');R(g,a+1,b,6,2,'#b8aca0');R(g,a,b+5,9,1,'#3c2820')}
        if(!L.solid(x-1,y))R(g,X,Y,3,32,'#8c6040');if(!L.solid(x+1,y))R(g,X+29,Y,3,32,'#342018')}
      else{const o=y&1?8:0;R(g,X,Y,32,32,'#605868');for(let j=0;j<2;j++)for(let i=-1;i<2;i++){const bx=X+i*32+(j?16:0)+o,x0=Math.max(X,bx+1),x1=Math.min(X+32,bx+31);if(x1<=x0)continue;R(g,x0,Y+j*16+1,x1-x0,14,(x+i+y*3+j)%3?'#8c8290':'#847888');R(g,x0,Y+j*16+1,x1-x0,2,'#b0a4ac');R(g,x0,Y+j*16+13,x1-x0,2,'#6c6272')}
        if(!L.solid(x-1,y))R(g,X,Y,3,32,'#b8acb0');if(!L.solid(x+1,y))R(g,X+28,Y,4,32,'#484050')}
      if(top){if(gard){R(g,X,Y,32,9,'#3c8838');R(g,X,Y,32,3,'#88d050');for(let i=0;i<32;i+=3){const h=2+rnd()*8;R(g,X+i,Y+7,3,h,'#2c6c34');if(rnd()<.6)R(g,X+i,Y-3-rnd()*4,2,7,rnd()<.5?'#68b848':'#48983c')}if(rnd()<.12){R(g,X+12,Y-9,2,8,'#48983c');R(g,X+10,Y-13,6,5,['#f8e060','#f880a8','#fff'][Math.floor(rnd()*3)])}}
        else{R(g,X,Y,32,10,'#e0d8d0');R(g,X,Y,16,10,'#a83c38');R(g,X,Y,32,2,'#fff8f0');R(g,X,Y+2,16,1,'#d86c60');R(g,X,Y+10,32,3,'#3c3444')}}}
    const br=(X,l,r)=>{if(gard){R(g,X,Y+2,32,11,'#5c3c24');R(g,X,Y+2,32,4,'#9c7044');R(g,X,Y+11,32,3,'#341f18');for(let i=0;i<4;i++)R(g,X+rnd()*26,Y+6+rnd()*4,6,1,'#3c2418');for(let i=0;i<32;i+=4)if(rnd()<.6)R(g,X+i,Y,4,3,'#78b848');if(l||r||rnd()<.3)leaves(g,X+(l?2:r?30:16),Y+14,15,8,'#48983c',rnd,45)}
      else{R(g,X,Y,32,10,'#a06c38');R(g,X,Y,32,2,'#e0b070');R(g,X,Y+5,32,1,'#784c28');R(g,X,Y+10,32,3,'#40281c');if(l||r)for(let i=0;i<8;i+=4){R(g,X+(l?i*2:16+i*2),Y,4,10,'#f0c020');R(g,X+(l?i*2+4:20+i*2),Y,4,10,'#282028')}}};
    if(c==='=')br(X,L.at(x-1,y)==='.',L.at(x+1,y)==='.');
    if(c==='H'||c==='|'){if(L.at(x-1,y)==='='||L.at(x+1,y)==='=')br(X);
      if(c==='H'){R(g,X+4,Y,4,32,'#704828');R(g,X+5,Y,1,32,'#c89458');R(g,X+24,Y,4,32,'#704828');R(g,X+25,Y,1,32,'#c89458');for(let i=4;i<32;i+=9){R(g,X+8,Y+i,16,4,'#906038');R(g,X+8,Y+i,16,1,'#e0b070')}}
      else for(let i=0;i<32;i++){const s=Math.sin((Y+i)*.09)*3;R(g,X+13+s,Y+i,6,1,'#2c6030');R(g,X+14+s,Y+i,3,1,'#78b848');if((Y+i)%13===0){R(g,X+17+s,Y+i,8,3,'#58a040');R(g,X+19+s,Y+i-1,5,1,'#98d860')}if((Y+i)%13===6){R(g,X+5+s,Y+i,8,3,'#408c3c');R(g,X+6+s,Y+i-1,5,1,'#78b848')}}}
    if(c==='^'){for(let k=0;k<5;k++){let a=X+2+k*6,b=Y+31;for(let i=0;i<14;i++){R(g,a,b,3,2,k&1?'#5c3850':'#7c4c5c');if(i%4===2){R(g,a-2,b,2,1,'#e8c8b8');R(g,a+3,b-1,2,1,'#e8c8b8')}a+=Math.sin(i*.6+k*2+x)*2.4;b-=2}}}
  }}
function paintLevel(L,dmg=1){const c=mk(L.w*32,L.h*32),g=c.g,rnd=seeded(L.w*7+L.h);
  if(L.theme==='giardino')paintGarden(L,g,rnd);else{paintInterior(L,g,rnd,dmg);paintDecor(g,L)}
  paintSolids(L,g,rnd);for(const l of L.lights)if(!l.off)lampAt(g,l.x*32,l.y*32);L.art=c;
  if(L.theme==='giardino'&&!L.par1)gardenParallax(L)}
function gardenParallax(L){const r=seeded(5);
  // 1: il palazzo visto dal giardino, nella foschia
  const a=L.par1=mk(900,720);dither(a.g,0,0,900,520,'#58b0b8','#f0e4a0');R(a.g,0,520,900,200,'#a8c890');
  for(let i=0;i<14;i++)leaves(a.g,i*70,330+r()*30,60,50,'#90c0a0',r,60);
  R(a.g,300,40,330,500,'#d0b490');R(a.g,300,40,14,500,'#e4cca4');R(a.g,606,40,24,500,'#b89880');R(a.g,288,28,354,16,'#b87860');for(let i=0;i<30;i++)R(a.g,290+i*12,28,10,8,'#cc9070');
  for(let f=0;f<4;f++){R(a.g,300,152+f*110,330,6,'#e4d4b0');for(let i=0;i<4;i++){const X=330+i*74,Y=70+f*110;R(a.g,X-3,Y-3,42,64,'#e4d4b0');R(a.g,X,Y,36,58,(i+f)%3?'#8098a0':'#987068');R(a.g,X+17,Y,2,58,'#e4d4b0');R(a.g,X-6,Y+58,48,5,'#a89080');for(let k=0;k<9;k++)R(a.g,X-5+k*5.5,Y+42,1,16,'#887870')}}
  for(let i=0;i<20;i++)leaves(a.g,i*48,560+r()*30,50,44,'#78ac80',r,60);
  // Sfocatura (rimpicciolito e ringrandito) e foschia: il fondo resta lontano
  const m=mk(300,240);m.g.imageSmoothingEnabled=a.g.imageSmoothingEnabled=true;m.g.drawImage(a,0,0,300,240);a.g.drawImage(m,0,0,900,720);R(a.g,0,0,900,720,'rgba(176,216,184,.42)');
  // 2: alberi e chiome scure
  const b=L.par2=mk(1000,720);for(let i=0;i<8;i++){const X=40+i*125+r()*40,w=16+r()*20;for(let Y=0;Y<720;Y+=2){const s=Math.sin(Y*.012+i)*8;R(b.g,X+s,Y,w,2,'#2c5c58');R(b.g,X+s+2,Y,w*.3,2,'#447c6c')}}
  for(let i=0;i<34;i++)leaves(b.g,r()*1000,r()*120,60+r()*40,34+r()*20,r()<.5?'#2c6858':'#38785c',r,120);for(let i=0;i<30;i++)leaves(b.g,r()*1000,600+r()*120,60+r()*30,50,r()<.5?'#2c6858':'#38785c',r,120);
  for(let i=0;i<12;i++){const X=r()*1000,l=140+r()*200;for(let Y=60;Y<l;Y++)R(b.g,X+Math.sin(Y*.05+i)*4,Y,3,1,'#38785c')}
  // 3: foglie in primo piano
  const f=L.par3=mk(900,120);for(let i=0;i<9;i++){const X=i*100+r()*50;for(let k=-3;k<=3;k++){let x=X,y=120;for(let j=0;j<110;j++){const w=8*Math.sin(j/110*3.1)+2;R(f.g,x-w/2,y,w,3,'#0c2c2c');R(f.g,x,y,1,3,'#184440');x+=k*.3;y-=.9-Math.abs(k)*.12}}}}
function tileX(c,ox,y){const w=c.width/2;let x=-(((ox%w)+w)%w);for(;x<W;x+=w)cx.drawImage(c,Math.round(x*2)/2,y,w,c.height/2)}
function drawBack(L){const vh=viewH(),k=L.h*T>vh?cam.y/(L.h*T-vh):1;
  if(L.theme==='giardino'){tileX(L.par1,cam.x*.15,-k*20);tileX(L.par2,cam.x*.45,-k*12);
    cx.save();cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const x=((i*90-cam.x*.3)%360+360)%360-80,a=.07+.03*Math.sin(frame*.015+i*2);cx.fillStyle=`rgba(255,240,160,${a})`;cx.beginPath();cx.moveTo(x+60,0);cx.lineTo(x+92,0);cx.lineTo(x+20,vh);cx.lineTo(x-40,vh);cx.fill()}cx.restore()}
  else{cx.fillStyle='#181420';cx.fillRect(0,0,W,H)}}
function drawArt(L){const x=Math.round(cam.x*2),y=Math.round(cam.y*2),vh=viewH();const sx=Math.max(0,x),sy=Math.max(0,y),w=Math.min(W*2,L.art.width-sx),h=Math.min(vh*2,L.art.height-sy);
  if(w>0&&h>0)cx.drawImage(L.art,sx,sy,w,h,(sx-x)/2,(sy-y)/2,w/2,h/2)}
// Luci: maschera di buio a bassa risoluzione, moltiplicata sulla scena
const lightC=mk(100,178);
const AMB={androne:'#a89cb4',scala:'#a49cb4',giardino:'#d4e4d0'};
function drawLight(L,h){const g=lightC.g,s=(x,y,r,a,c)=>{g.globalAlpha=a;g.drawImage(c||glowC,(x-cam.x-r)/2,(y-cam.y-r)/2,r,r)};
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=AMB[L.theme];g.fillRect(0,0,100,178);
  for(const d of L.dark||[]){g.fillStyle='#7078a8';g.fillRect((d.x*T-cam.x)/2,(d.y*T-cam.y)/2,d.w*8,d.h*8)}
  g.globalCompositeOperation='lighter';
  for(const l of L.lights)if(!l.off)s(l.x*T,l.y*T+6,70,.85+Math.sin(frame*.3+l.x)*.03);
  for(const f of L.flags)if(f.on)s(f.x,f.y-24,34,.5);
  const inDark=(L.dark||[]).some(d=>h.x+h.w/2>d.x*T&&h.x<(d.x+d.w)*T&&h.y>=d.y*T-4&&h.y<(d.y+d.h)*T),tc=owned('torcia')?1.6:1;s(h.x+h.w/2,h.y+8,(inDark?74:40)*tc,inDark?.9:.4);g.globalAlpha=1;
  cx.save();cx.globalCompositeOperation='multiply';cx.imageSmoothingEnabled=true;cx.drawImage(lightC,0,0,W,356);cx.restore();cx.imageSmoothingEnabled=false}
