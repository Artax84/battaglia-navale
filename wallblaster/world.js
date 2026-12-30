// ============================================================
// LIVELLI — mappe a caselle, collisioni, telecamera e fondali
// '#' solido  '=' passerella  'H' scala  '|' liana  '~' acqua  '^' rovi
// ============================================================
const T=16,BEAT=100;
// Piattaforme a ritmo: due gruppi che si alternano, con un attimo in comune
function moverOff(m){return m.kind==='beat'?m.dir*m.ph<0&&m.wait<BEAT-28:!!m.off}
let world=null;const cam={x:0,y:0};
function viewH(){return padUI()?TOUCH_Y-4:H}
class GameMap{
  constructor(id,name,theme,w,h){Object.assign(this,{id,name,theme,w,h,par:120,start:[3,h-4],exit:null,doors:[],fix:[],folk:[],coins:[],pups:[],foes:[],flags:[],signs:[],movers:[],haz:[],shots:[],swings:[],stairs:[],grass:[],decor:[],lights:[]});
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
    if(!b.onG&&!drop)for(const m of L.movers)if(!moverOff(m)&&b.x+b.w>m.x&&b.x<m.x+m.w&&feet0<=m.y+3&&feet>=m.y-0.5){b.y=m.y-b.h;b.vy=0;b.onG=true;b.ride=m;break}}
  else{const t=Math.floor(b.y/T);for(let x=x0;x<=x1;x++)if(L.solid(x,t)){b.y=(t+1)*T;b.vy=0;break}}
}
function updateMovers(L){for(const m of L.movers){const ox=m.x,oy=m.y;
  if(m.kind==='mobile')mobilio(L,m);
  else if(m.kind==='ribalta')chiudiRibalta(m);
  else if(m.kind==='bilico')pesa(L,m);
  else if(m.kind==='beat'){if(--m.wait<=0){m.wait=BEAT;m.dir*=-1}}
  else if(m.kind==='crumble'){if(m.off){m.y+=3.5;if(--m.t<-150){m.off=false;m.t=0;m.y=m.y0}}else if(riding(m)||m.t>0){if(++m.t===20)AU.warn();if(m.t>48){m.off=true;m.t=0;AU.stomp()}}}
  else if(m.kind==='lift'){if(m.on){if(m.wait>0)m.wait--;else{m.y+=m.dir*0.8;if(m.y<=m.y0){m.y=m.y0;m.dir=1;m.wait=90}if(m.y>=m.y1){m.y=m.y1;m.dir=-1;m.wait=90}}}}
  else if(m.kind==='lily'){const on=riding(m);m.sink=Math.max(0,Math.min(20,(m.sink||0)+(on?m.giu||.22:-.4)));m.y=m.y0+m.sink+Math.sin(frame*.04+m.x)*.6}
  else if(m.kind==='treno'){if(m.wait>0)m.wait--;else{m.x+=m.dir*1.15;if(m.x<=m.x0){m.x=m.x0;m.dir=1;m.wait=110}if(m.x>=m.x1){m.x=m.x1;m.dir=-1;m.wait=110}}}
  m.dx=m.x-ox;m.dy=m.y-oy}}
function camTarget(L,h){const vh=viewH(),mw=L.w*T,mh=L.h*T;
  const B=L.boss&&!L.boss.gone&&L.boss;if(B){const c=h.x+h.w/2,lo=shared()?Math.max(P1.x,P2.x)+22-W:c-W+26,hi=shared()?Math.min(P1.x,P2.x)-12:c-26,x=lo>hi?c-W/2:Math.max(lo,Math.min(hi,(c+B.x)/2-W/2));return[Math.max(0,Math.min(mw-W,x)),Math.max(0,Math.min(mh-vh,h.y+h.h-vh*.62))]} // coi boss si inquadrano entrambi
  const tx=mw<=W?(mw-W)/2:Math.max(0,Math.min(mw-W,h.x+h.w/2-W/2+h.face*18)),ty=mh<=vh?mh-vh:Math.max(0,Math.min(mh-vh,h.y+h.h-vh*.62));return[tx,ty]}
// Contro i boss l'inquadratura si stringe quando si è vicini e si riapre quando ci si allontana
const zm={z:1,ax:100,ay:300};const camZ=()=>world&&world.boss&&state!=='play'?zm.z:1;
function updateZoom(L,h,snap){const b=L.boss;if(!b||snap){zm.z=1;zm.ax=W/2;zm.ay=viewH()-40;if(!b)return}
  const xs=(shared()?heroes:[h]).map(q=>q.x+q.w/2),on=!b.gone;if(on)xs.push(b.k==='b_siepe'?12.4*T:b.x);const lo=Math.min(...xs),hi=Math.max(...xs),t=on&&state==='inside'?Math.max(1,Math.min(1.25,W/(hi-lo+90))):1;
  zm.z+=(t-zm.z)*.035;if(Math.abs(zm.z-1)<.004)zm.z=1;zm.ax+=(Math.max(0,Math.min(W,(lo+hi)/2-cam.x))-zm.ax)*.08;zm.ay=L.h*T-3*T-cam.y+6}
function updateCam(L,h,snap){moveCam(L,h,snap);updateZoom(L,h,snap)}
function moveCam(L,h,snap){const[tx,ty]=camTarget(L,h);if(snap){cam.x=tx;cam.y=ty}else{cam.x+=(tx-cam.x)*.09;cam.y+=(ty-cam.y)*(h.onG||h.onL?.09:.05);
  const vh=viewH();if(h.y-cam.y<50)cam.y=Math.max(Math.min(0,ty),h.y-50);if(h.y+h.h-cam.y>vh-40)cam.y=Math.min(L.h*T-vh,h.y+h.h-vh+40)}}

// ---------- FONDALI ----------
function leaves(g,cx,cy,rx,ry,col,rnd,n){const p=new Pix(Math.ceil(rx*2+12),Math.ceil(ry*2+12)),r=ramp(col),ox=rx+6,oy=ry+6;
  p.ell(ox,oy,rx,ry,[r[0]]);
  for(let i=0;i<n;i++){const a=rnd()*6.28,d=Math.sqrt(rnd()),x=ox+Math.cos(a)*rx*d,y=oy+Math.sin(a)*ry*d,l=.62-(x-ox)/rx*.2-(y-oy)/ry*.45,c=r[Math.max(0,Math.min(3,Math.floor(l*4+rnd()*.9-.4)))],s=1+Math.floor(rnd()*3);
    p.fill(Math.round(x),Math.round(y),s+2,s,c);p.set(x+s+2,y+s-1,c)}
  g.drawImage(p.canvas(),Math.round(cx-ox),Math.round(cy-oy))}
function dither(g,x,y,w,h,a,b){const A=hex2(a),B=hex2(b);for(let j=0;j<h;j+=2){const t=j/h*8,k=Math.floor(t),f=t-k;for(let i=0;i<8;i+=2){const v=Math.min(8,k+(f>BAYER[((j/2)&3)*4+(i/2)]/16?1:0))/8;g.fillStyle=rgb(A.map((c,q)=>c+(B[q]-c)*v));for(let X=x+i;X<x+w;X+=8)g.fillRect(X,y+j,2,2)}}}
function brickPatch(g,cx,cy,rx,ry,rnd){for(let y=-ry;y<ry;y+=8)for(let x=-rx-8;x<rx;x+=16){const X=x+((y/8)&1?8:0);if((X*X)/(rx*rx)+(y*y)/(ry*ry)>.75+rnd()*.35)continue;R(g,cx+X,cy+y,16,8,'#6a4a3c');R(g,cx+X+1,cy+y+1,14,6,rnd()<.5?'#a85c40':'#985038');R(g,cx+X+1,cy+y+1,14,1,'#c07850')}}
function piastrella(g,x,y,c){R(g,x,y,16,16,c);R(g,x+1,y+1,14,2,'rgba(255,255,255,.4)');R(g,x+1,y+13,14,2,'rgba(40,30,50,.12)');R(g,x,y,16,1,'rgba(50,40,60,.4)');R(g,x,y,1,16,'rgba(50,40,60,.4)')}
// Stile di ogni ambiente: w=parete, f=pavimento, s=muratura, p=motivo della carta da parati, k=zoccolo
const STYLE={
  androne:{w:['#d8b888','#b08860'],amb:'#a89cb4'},scala:{w:['#c8c0a0','#988c78'],amb:'#a49cb4'},giardino:{amb:'#d4e4d0'},
  nonna:{w:['#f0d8a8','#d0a070'],f:['#f0e8d0','#78a088','#a8c8a8'],s:['#a08478','#94786c'],p:'fiori',amb:'#b8a4a8',liq:['rgba(200,48,24,.86)','rgba(140,24,16,.95)','#ffb070']},
  musicista:{w:['#7868a8','#4c4078'],f:['#302840','#583878','#8860b0'],s:['#5c5078','#54486c'],p:'righe',k:'legno',amb:'#a898cc',liq:['rgba(150,60,200,.75)','rgba(80,24,130,.92)','#f0a8ff']},
  allagato:{w:['#98c0b8','#608c90'],f:['#d8e8e8','#407c90','#70a8b8'],s:['#7c8c94','#708088'],p:'muffa',amb:'#9cb0c4'},
  scatoloni:{w:['#c0b088','#8c7c60'],f:['#c8b898','#886848','#a88860'],s:['#8c8290','#847888'],k:'legno',amb:'#aca0a4'},
  buio:{w:['#8890b0','#585c80'],f:['#a0a4b8','#505878','#7880a0'],s:['#6c6c84','#64647c'],p:'righe',k:'legno',amb:'#8c90b8'},
  lusso:{w:['#f0e4d0','#d0b8a0'],f:['#fff8f0','#c8a050','#f0d080'],s:['#d8ccc8','#ccc0bc'],p:'damasco',k:'legno',amb:'#c0b0b4',liq:['rgba(60,190,220,.6)','rgba(20,120,170,.85)','#e8ffff']}};
function wallpaper(g,W2,H2,p){
  if(p==='righe')for(let x=0;x<W2;x+=48){R(g,x,0,18,H2,'rgba(255,255,255,.05)');R(g,x+20,0,2,H2,'rgba(0,0,0,.12)')}
  if(p==='fiori')for(let y=0;y<H2;y+=44)for(let x=(y/44&1)*28;x<W2;x+=56){R(g,x+3,y+6,2,10,'rgba(80,120,70,.35)');for(const[a,b]of[[0,2],[4,0],[7,3],[3,5]])R(g,x+a,y+b,3,3,'rgba(200,80,70,.32)')}
  if(p==='damasco')for(let y=0;y<H2;y+=48)for(let x=(y/48&1)*24;x<W2;x+=48)for(let i=0;i<9;i++)R(g,x+8-i%5*2,y+i*3,4+i%5*4,1.5,'rgba(190,140,60,.22)');
  if(p==='stelline')for(let y=10;y<H2;y+=52)for(let x=(y/52&1)*36+8;x<W2;x+=72){const c='rgba(255,250,200,.42)';R(g,x,y+4,12,3,c);R(g,x+4,y,3,12,c);R(g,x+40,y+20,16,6,'rgba(255,255,255,.3)');R(g,x+44,y+16,8,4,'rgba(255,255,255,.3)')}
  if(p==='brina'){const r=seeded(8);for(let i=0;i<W2*H2/5200;i++){const x=r()*W2,y=r()*H2,c='rgba(255,255,255,.4)';R(g,x-5,y,11,1.5,c);R(g,x,y-5,1.5,11,c);R(g,x-3,y-3,2,2,c);R(g,x+3,y+3,2,2,c);R(g,x+3,y-3,2,2,c);R(g,x-3,y+3,2,2,c)}}
  if(p==='formule'){const r=seeded(6);g.fillStyle='rgba(90,60,30,.26)';g.font='bold 13px monospace';for(let i=0;i<W2*H2/11000;i++)g.fillText(['2+2=5','X=?','H2O','A+B','3,14','OK!'][i%6],r()*W2,r()*H2)}
  if(p==='assi')for(let x=0;x<W2;x+=36){R(g,x,0,2,H2,'rgba(90,50,30,.3)');R(g,x+2,0,2,H2,'rgba(255,240,210,.22)');for(let y=(x*7)%90;y<H2;y+=130){R(g,x+2,y,34,2,'rgba(90,50,30,.26)');R(g,x+8,y+5,3,3,'rgba(80,40,30,.4)');R(g,x+26,y-6,3,3,'rgba(80,40,30,.4)')}}
  if(p==='mattonelle')for(let y=0;y<H2;y+=24)for(let x=0;x<W2;x+=24){R(g,x,y,24,1.5,'rgba(40,90,90,.24)');R(g,x,y,1.5,24,'rgba(40,90,90,.24)');R(g,x+3,y+3,8,2,'rgba(255,255,255,.35)');if((x/24+y/24*3)%7===0)R(g,x+7,y+8,11,10,'rgba(40,140,150,.24)')}
  if(p==='cemento'){const r=seeded(4);for(let y=0;y<H2;y+=96)R(g,0,y,W2,2,'rgba(40,44,60,.22)');for(let x=0;x<W2;x+=128){R(g,x,0,2,H2,'rgba(40,44,60,.22)');for(let y=20;y<H2;y+=48)R(g,x+10,y,5,5,'rgba(40,44,60,.28)')}for(let i=0;i<W2*H2/9000;i++)R(g,r()*W2,r()*H2,20+r()*50,3+r()*8,'rgba(60,66,84,.1)')}
  if(p==='ore')for(let y=20;y<H2;y+=60)for(let x=((y-20)/60&1)*44+16;x<W2;x+=88){const c='rgba(255,250,215,.34)';for(let i=0;i<12;i++)R(g,x+Math.cos(i*.5236)*13,y+Math.sin(i*.5236)*13,2.5,2.5,c);R(g,x,y-8,2,10,c);R(g,x,y,7,2,c)}
  if(p==='cuciture')for(let y=0;y<H2;y+=40)for(let x=0;x<W2;x+=40){for(let i=0;i<40;i+=8){R(g,x+i,y,4,1.5,'rgba(255,255,255,.3)');R(g,x,y+i,1.5,4,'rgba(255,255,255,.3)')}if((x+y)/40&1)for(const[a,b]of[[17,15],[22,15],[17,20],[22,20]])R(g,x+a,y+b,3,3,'rgba(150,50,90,.28)')}
  if(p==='muffa'){const r=seeded(3);for(let i=0;i<W2*H2/14000;i++){const x=r()*W2,y=r()*H2;for(let k=0;k<26;k++)R(g,x+(r()-.5)*46,y+(r()-.5)*30,3+r()*5,2+r()*3,'rgba(40,90,70,.2)');R(g,x,y,2,30+r()*50,'rgba(40,80,90,.22)')}}}
function paintInterior(L,g,rnd,dmg){const W2=L.w*32,H2=L.h*32,[a,b]=STYLE[L.theme].w,sty=STYLE[L.theme];
  dither(g,0,0,W2,H2,a,b);wallpaper(g,W2,H2,sty.p);
  (L.rooms||[]).forEach(([x,y,w,h,c,d],i)=>{dither(g,x*32,y*32,w*32,h*32,c,d);for(let k=0;k<w*2;k++)i&1?R(g,x*32+k*16+6,y*32,2,h*32,'rgba(255,255,255,.12)'):R(g,x*32+k*16+5,y*32+(k*37%(h*32-8)),4,4,'rgba(150,60,50,.28)')});
  for(let i=0;i<W2*H2/900;i++)R(g,rnd()*W2,rnd()*H2,2+rnd()*4,1,rnd()<.5?'rgba(255,240,210,.18)':'rgba(70,40,40,.12)');
  for(let i=0;i<L.w*L.h/70*dmg;i++){const x=rnd()*W2,y=rnd()*H2;if(rnd()<.45)brickPatch(g,x,y,18+rnd()*30,12+rnd()*22,rnd);else{let X=x,Y=y;for(let k=0;k<18;k++){R(g,X,Y,2,3,'#7c5c48');X+=(rnd()-.5)*7;Y+=3}}}
  const tiles=sty.f?[sty.f[0],sty.f[2]]:['#e4dcc8','#b08868'];
  // zoccolo di piastrelle e lesene sopra ogni pavimento
  for(let y=1;y<L.h;y++)for(let x=0;x<L.w;x++)if(L.solid(x,y)&&!L.solid(x,y-1)){const X=x*32,Y=y*32;for(let j=1;j<=3;j++)for(let i=0;i<2;i++)if(!L.solid(x,y-Math.ceil(j/2)))sty.k?(R(g,X+i*16,Y-j*16,16,16,'#6c4430'),R(g,X+i*16+2,Y-j*16+(j===3?3:0),12,16-(j===3?3:0),'#845640'),R(g,X+i*16+2,Y-j*16,2,16,'#a87454')):piastrella(g,X+i*16,Y-j*16,j===3?tiles[1]:tiles[0]);if(!L.solid(x,y-2)){R(g,X,Y-54,32,6,'#785040');R(g,X,Y-54,32,2,'#b08060')}}
  for(const s of L.stairs)paintStairs(g,s);
}
function paintStairs(g,s){if(s.slide){paintSlide(g,s);return}const n=Math.round((s.y0-s.y1)/8),dx=(s.x1-s.x0)*2/n,dir=Math.sign(dx);
  for(let i=0;i<n;i++){const x=s.x0*2+dx*i,y=s.y0*2-(i+1)*16,X=Math.round(Math.min(x,x+dx)),w2=Math.ceil(Math.abs(dx));R(g,X,y,w2,16+18,'#6c6474');R(g,X,y+20,w2,12,'#504858');R(g,X-1,y,w2+2,5,'#e8e0d8');R(g,X-1,y,w2+2,2,'#fffaf0');R(g,X-1,y+5,w2+2,2,'#8c8490')}
  for(let i=0;i<=n;i++){const x=s.x0*2+dx*i,y=s.y0*2-i*16;R(g,x,y-40,2,40,'#30303c');if(i<n)for(let k=0;k<Math.abs(dx);k++)R(g,x+dir*k,y-42-16*k/Math.abs(dx),2,5,'#8c4428')}}
function paintDecor(g,L){for(const d of L.decor){const x=d.x*32,y=d.y*32;if(DECOR2[d.t]){DECOR2[d.t](g,x,y,d);continue}switch(d.t){ // y = pavimento
  case'mail':R(g,x-2,y-88,100,52,'#4a3020');for(let j=0;j<3;j++)for(let i=0;i<6;i++){const X=x+i*16,Y=y-86+j*16;R(g,X,Y,15,15,'#b0a080');R(g,X,Y,15,1,'#e0d4b0');R(g,X+3,Y+4,9,2,'#30241c');R(g,X+3,Y+9,6,3,'#f0ecd8');if((i*7+j*3)%5===0)R(g,X+2,Y+1,10,6,'#f8f4e8')}break;
  case'booth':R(g,x,y-104,120,104,'#6c4028');R(g,x+4,y-100,112,96,'#8c5838');R(g,x+10,y-92,100,48,'#283848');R(g,x+12,y-90,96,44,'#506c80');for(let i=0;i<40;i++)R(g,x+20+i,y-90+i,8,2,'rgba(200,230,250,.25)');R(g,x+2,y-46,116,6,'#d0a060');R(g,x,y-120,120,16,'#38241c');g.fillStyle='#f0d070';g.font='bold 14px monospace';g.fillText('PORTINERIA',x+18,y-107);for(let i=0;i<3;i++){R(g,x+10+i*36,y-34,28,28,'#784828');R(g,x+10+i*36,y-34,28,2,'#b07848')}break;
  case'pot':{const r=seeded(d.x*99);R(g,x+4,y-22,24,22,'#b05c34');R(g,x+2,y-26,28,6,'#d07c48');R(g,x+6,y-20,4,18,'#d07c48');leaves(g,x+16,y-48,20,24,'#48884c',r,120);break}
  case'bike':for(const a of[14,58]){g.strokeStyle='#282830';g.lineWidth=3;g.beginPath();g.arc(x+a,y-14,12,0,7);g.stroke();g.strokeStyle='#a0a8b0';g.lineWidth=1;g.beginPath();g.moveTo(x+a-11,y-14);g.lineTo(x+a+11,y-14);g.moveTo(x+a,y-25);g.lineTo(x+a,y-3);g.stroke()}g.strokeStyle='#38a0a8';g.lineWidth=3;g.beginPath();g.moveTo(x+14,y-14);g.lineTo(x+28,y-36);g.lineTo(x+52,y-36);g.lineTo(x+34,y-14);g.lineTo(x+14,y-14);g.moveTo(x+58,y-14);g.lineTo(x+50,y-46);g.lineTo(x+42,y-46);g.stroke();R(g,x+20,y-42,14,4,'#583020');break;
  case'notice':R(g,x,y-90,52,40,'#583820');R(g,x+3,y-87,46,34,'#c89858');for(const[a,b,c]of[[6,-84,'#f8f4e8'],[24,-82,'#f8e070'],[8,-66,'#a8d8f0'],[30,-64,'#f8f4e8']]){R(g,x+a,y+b,15,14,c);R(g,x+a+2,y+b+4,10,1,'#605850');R(g,x+a+2,y+b+7,8,1,'#605850')}break;
  case'pillar':R(g,x,d.top*32,32,y-d.top*32,'#b8ac9c');R(g,x+3,d.top*32,5,y-d.top*32,'#e0d8c8');R(g,x+25,d.top*32,7,y-d.top*32,'#887c74');R(g,x-6,d.top*32,44,10,'#d8ccb8');R(g,x-6,y-14,44,14,'#988c80');R(g,x-6,y-14,44,3,'#d8ccb8');break;
  case'tubes':for(const X of[x+6,x+d.w*32-10]){R(g,X,d.top*32,5,y-d.top*32,'#687080');R(g,X+1,d.top*32,1,y-d.top*32,'#c0c8d8')}g.strokeStyle='#788090';g.lineWidth=3;g.beginPath();g.moveTo(x+8,d.top*32+6);g.lineTo(x+d.w*32-8,y-4);g.stroke();break;
  case'greenhouse':R(g,x,y-150,180,150,'rgba(150,210,210,.28)');for(let i=0;i<=6;i++)R(g,x+i*30-2,y-150,4,150,'#d8e8e0');for(let j=0;j<4;j++)R(g,x,y-150+j*46,182,4,'#a8c0b8');g.fillStyle='rgba(150,210,210,.3)';g.strokeStyle='#d8e8e0';g.lineWidth=4;g.beginPath();g.moveTo(x-6,y-150);g.lineTo(x+90,y-196);g.lineTo(x+186,y-150);g.closePath();g.fill();g.stroke();break;
  case'fridge':R(g,x,y-96,44,96,'#506870');R(g,x+2,y-94,40,92,'#d8ecec');R(g,x+2,y-94,6,92,'#fff');R(g,x+2,y-62,40,3,'#789098');R(g,x+35,y-84,3,16,'#789098');R(g,x+35,y-52,3,26,'#789098');R(g,x+14,y-48,9,8,'#e85040');R(g,x+20,y-34,8,9,'#f8d048');break;
  case'stove':R(g,x,y-52,60,52,'#383c48');R(g,x+2,y-50,56,48,'#a8b0b8');R(g,x+7,y-34,46,26,'#202430');R(g,x+10,y-31,40,20,'#6c3820');for(let i=0;i<4;i++)R(g,x+8+i*13,y-46,6,6,'#303440');R(g,x-1,y-56,62,5,'#505868');break;
  case'cabinet':R(g,x,y-150,d.w*32,46,'#5c3824');for(let i=0;i<d.w;i++){R(g,x+i*32+2,y-148,28,42,'#b07848');R(g,x+i*32+6,y-143,20,32,'#c89460');R(g,x+i*32+24,y-128,3,6,'#f0d070')}break;
  case'picture':R(g,x,y-130,44,36,'#906020');R(g,x+2,y-128,40,32,'#e0b050');R(g,x+5,y-125,34,26,'#88b8c8');R(g,x+5,y-110,34,11,'#589058');R(g,x+18,y-119,9,14,'#e8d8c0');R(g,x+20,y-123,5,6,'#d0a080');break;
  case'curtain':R(g,x-6,y-150,72,4,'#704828');R(g,x,y-146,60,64,'#28344c');R(g,x+3,y-143,54,58,'#8cc8e0');R(g,x+3,y-143,54,20,'#c8ecf4');R(g,x+3,y-108,22,23,'#7ea4b8');R(g,x+27,y-116,16,31,'#6c94ac');R(g,x+45,y-102,12,17,'#7ea4b8');for(const[a,b]of[[7,-102],[15,-102],[7,-94],[31,-110],[37,-102],[31,-94]])R(g,x+a,y+b,3,4,'#d8ecf0');R(g,x+29,y-143,3,58,'#e8e0d0');for(const q of[-4,46])for(let i=0;i<18;i+=3)R(g,x+q+i,y-146,3,76,i%2?(d.c||'#d86858'):'#fff0dc');break;
  case'sofa':R(g,x,y-50,110,42,'#3c2838');R(g,x+8,y-48,94,28,d.c||'#a04858');R(g,x+8,y-48,94,4,'#e0a0a0');R(g,x+2,y-32,16,26,d.c||'#a04858');R(g,x+92,y-32,16,26,d.c||'#a04858');R(g,x+18,y-24,36,16,'#d08890');R(g,x+56,y-24,36,16,'#d08890');R(g,x+6,y-6,6,6,'#40281c');R(g,x+98,y-6,6,6,'#40281c');break;
  case'shelfb':R(g,x,y-120,64,120,'#50301c');for(let j=0;j<4;j++){R(g,x+4,y-116+j*29,56,25,'#2c1c18');for(let i=0;i<9;i++){const h=14+(i*7+j*5)%9;R(g,x+5+i*6,y-91+j*29-h,5,h,['#c04840','#4878a8','#d8a840','#589858','#e8dcc8'][(i*3+j)%5])}}break;
  case'piano':R(g,x,y-84,110,84,'#181420');R(g,x+3,y-81,104,30,'#302838');R(g,x+3,y-81,104,2,'#706080');R(g,x-4,y-50,118,12,'#181420');for(let i=0;i<16;i++){R(g,x+i*7,y-49,6,9,'#f8f4e8');if(i%7!==2&&i%7!==6)R(g,x+i*7+5,y-49,3,5,'#181420')}R(g,x+36,y-76,38,20,'#f0ead8');for(let i=0;i<4;i++)R(g,x+39,y-72+i*4,32,1,'#807868');break;
  case'disc':g.fillStyle='#181420';g.beginPath();g.arc(x+20,y-120,20,0,7);g.fill();g.fillStyle=d.c||'#e85848';g.beginPath();g.arc(x+20,y-120,8,0,7);g.fill();R(g,x+18,y-122,4,4,'#181420');R(g,x+8,y-134,8,2,'#605878');break;
  case'bath':R(g,x-3,y-42,104,8,'#fff');R(g,x,y-34,98,26,'#e0ecec');R(g,x+4,y-12,90,4,'#a0b8c0');R(g,x+8,y-8,8,8,'#d8a840');R(g,x+82,y-8,8,8,'#d8a840');R(g,x+84,y-66,4,24,'#a0b0b8');R(g,x+74,y-66,14,4,'#a0b0b8');for(let i=0;i<7;i++)R(g,x+8+i*11,y-48-(i%3)*3,12,8,'#f8ffff');break;
  case'files':for(let i=0;i<3;i++){const h=60+((d.x*7+i*23)%5)*10;for(let k=0;k<h;k+=8){const q=((k+i*3)*7%5)-2;R(g,x+i*26+q,y-k-8,24,8,'#584838');R(g,x+i*26+q+1,y-k-7,22,6,['#e8d8a8','#f0e8d0','#c89868','#a8b8c0'][(k/8+i)%4]);R(g,x+i*26+q+3,y-k-5,8,1,'#806850')}}break;
  case'clock':g.fillStyle='#302830';g.beginPath();g.arc(x+18,y-126,19,0,7);g.fill();g.fillStyle='#f8f4e8';g.beginPath();g.arc(x+18,y-126,16,0,7);g.fill();R(g,x+17,y-139,3,14,'#302830');R(g,x+8,y-127,10,3,'#c03028');break;
  case'plan':R(g,x,y-134,92,56,'#203860');R(g,x+3,y-131,86,50,'#3868a8');g.strokeStyle='#c0e0ff';g.lineWidth=2;g.strokeRect(x+14,y-120,40,32);g.strokeRect(x+34,y-120,20,16);R(g,x+62,y-122,18,2,'#c0e0ff');R(g,x+62,y-114,14,2,'#c0e0ff');R(g,x+62,y-106,18,2,'#c0e0ff');break;
  case'boxes':for(const[a,b,w,h]of[[0,0,40,32],[42,0,34,26],[10,32,36,28],[16,60,24,20]]){R(g,x+a,y-b-h,w,h,'#5c3c20');R(g,x+a+1,y-b-h+1,w-2,h-2,'#b88850');R(g,x+a+w/2-3,y-b-h+1,6,h-2,'#d8b880');R(g,x+a+1,y-b-h+1,w-2,2,'#e0bc80')}break;
  case'statue':R(g,x,y-26,40,26,'#b8a89c');R(g,x,y-26,40,4,'#fff4e8');R(g,x+12,y-66,16,40,'#e8e0d8');R(g,x+12,y-66,5,40,'#fff');R(g,x+8,y-60,24,8,'#e8e0d8');R(g,x+14,y-80,12,14,'#f4ece4');R(g,x+22,y-78,4,12,'#b8aca4');break;
  case'chandelier':R(g,x+30,d.top*32,2,40,'#a07828');for(let i=0;i<7;i++){const X=x+i*10,Y=d.top*32+40+Math.abs(3-i)*-4;R(g,X,Y,4,10,'#fff4c0');R(g,X-1,Y+10,6,3,'#e0b040');R(g,X+1,Y+14,2,6,'#d8f0f8')}R(g,x,d.top*32+50,64,3,'#e0b040');break;
  case'bed':R(g,x,y-60,8,60,'#50301c');R(g,x+8,y-34,112,24,d.c||'#5870a8');R(g,x+8,y-34,112,4,'#a0b8e0');R(g,x+10,y-46,30,14,'#f0f0e8');R(g,x+116,y-40,8,40,'#50301c');R(g,x+8,y-10,108,5,'#50301c');break;
  case'antenna':R(g,x+10,y-110,4,110,'#383848');R(g,x+10,y-110,1,110,'#9898b0');for(let i=0;i<5;i++)R(g,x-10+i*3,y-106+i*12,44-i*6,3,'#484860');break;
  case'dish':R(g,x+14,y-30,4,30,'#404050');g.fillStyle='#707088';g.beginPath();g.ellipse(x+16,y-40,20,16,-.5,0,7);g.fill();g.fillStyle='#e8e4f0';g.beginPath();g.ellipse(x+14,y-42,17,13,-.5,0,7);g.fill();R(g,x+2,y-58,3,18,'#404050');break;
  case'tank':R(g,x,y-52,52,46,'#28507c');R(g,x+2,y-50,48,42,'#4888c0');R(g,x+5,y-50,8,42,'#90c8f0');for(let i=0;i<3;i++)R(g,x,y-40+i*13,52,2,'#28507c');R(g,x+4,y-6,8,6,'#404050');R(g,x+40,y-6,8,6,'#404050');break;
  case'hut':R(g,x,y-110,76,110,'#c8a08c');R(g,x,y-110,8,110,'#e8c8b0');R(g,x-6,y-118,88,10,'#8c4030');R(g,x-6,y-118,88,3,'#d87858');break;
  case'tree':{const r=seeded(d.x*31),top=d.top*32,w=d.w||30;for(let Y=top;Y<y;Y+=2){const k=(Y-top)/(y-top),q=w*(.75+.5*k*k*k),s=Math.sin(Y*.021+d.x)*5;R(g,x-q/2+s,Y,q,2,'#4c3020');R(g,x-q/2+s+3,Y,q*.45,2,'#7c5434');R(g,x-q/2+s+5,Y,q*.14,2,'#a47848');if(r()<.4)R(g,x-q/2+s+r()*q*.8,Y,2,6,'#341f18');if(r()<.12)R(g,x-q/2+s+2,Y,5+r()*6,3,'#5c9440')}
    for(let i=0;i<9;i++)leaves(g,x+(r()-.5)*170,top+(r()-.6)*70,34+r()*26,22+r()*16,['#2c7440','#3c8c44','#58a048'][i%3],r,150);break}
}}}
// Profondità delle stanze: ombre sotto soffitti e ripiani e negli angoli, luce dalle finestre, filo e alone delle lampade
function shadeRoom(L,g){const INKS='28,14,44',gr=(x,y,w,h,x1,y1,a,x0=x)=>{const q=g.createLinearGradient(x0,y,x1,y1);q.addColorStop(0,`rgba(${INKS},${a})`);q.addColorStop(1,`rgba(${INKS},0)`);g.fillStyle=q;g.fillRect(x,y,w,h)};
  for(let y=1;y<L.h;y++)for(let x=0;x<L.w;x++){if(L.solid(x,y))continue;const X=x*32,Y=y*32;
    if(L.solid(x,y-1))gr(X,Y,32,26,X,Y+26,.5);
    if(L.g[y-1][x]==='='&&L.g[y][x]!=='=')gr(X,Y-18,32,22,X,Y+4,.34);
    if(L.solid(x-1,y))gr(X,Y,18,32,X+18,Y,.36);
    if(L.solid(x+1,y))gr(X+14,Y,18,32,X+14,Y,.36,X+32);
    if(L.solid(x,y+1)){R(g,X,Y+26,32,6,`rgba(${INKS},.16)`);R(g,X,Y+30,32,2,`rgba(${INKS},.3)`)}}
  for(const d of L.decor)if(d.t==='curtain'){const x=d.x*32,y=d.y*32,ty=Math.floor(d.y)-1;let e=Math.floor(d.x)+1;while(e<L.w&&!L.solid(e,ty)&&e<d.x+6)e++;
    g.save();g.beginPath();g.rect(x,y-146,e*32-x,146);g.clip();g.fillStyle='rgba(255,246,210,.13)';g.beginPath();g.moveTo(x+3,y-143);g.lineTo(x+57,y-143);g.lineTo(x+150,y);g.lineTo(x+40,y);g.fill();g.restore()}
  g.save();for(const l of L.lights)if(!l.off){const x=l.x*32,y=l.y*32;let t=Math.floor(l.y)-1,n=0;while(t>0&&!L.solid(Math.floor(l.x),t)&&n<9){t--;n++}if(n>0&&n<9)R(g,x-1,(t+1)*32,2,y-10-(t+1)*32,'#3c2c20');
    g.globalCompositeOperation='lighter';const q=g.createRadialGradient(x,y+10,4,x,y+10,l.dim?70:120);q.addColorStop(0,`rgba(255,190,90,${l.dim?.1:.2})`);q.addColorStop(.5,`rgba(255,170,70,${l.dim?.03:.07})`);q.addColorStop(1,'rgba(255,160,60,0)');g.fillStyle=q;g.fillRect(x-130,y-120,260,260);g.globalCompositeOperation='source-over'}g.restore()}
function lampAt(g,x,y){R(g,x-2,y-10,4,10,'#584020');R(g,x-8,y,16,4,'#a87c30');R(g,x-7,y+4,14,12,'#fff0a8');R(g,x-5,y+6,10,8,'#fffce8');R(g,x-5,y+16,10,2,'#a87c30')}
function paintGarden(L,g,rnd){const W2=L.w*32;
  for(let x=0;x<L.w;x++){for(let y=1;y<L.h;y++)if(L.solid(x,y)&&!L.solid(x,y-1)&&rnd()<.55)leaves(g,x*32+rnd()*32,y*32-8,24+rnd()*22,14+rnd()*24,rnd()<.5?'#245c44':'#2c6c48',rnd,90)}
  const r=seeded(L.w*3+1);for(let x=0;x<L.w;x++)for(let y=1;y<L.h;y++)if(L.solid(x,y)&&!L.solid(x,y-1)&&L.g[y-1][x]==='.'){const X=x*32,Y=y*32,v=r();
    if(v<.3){for(let k=-3;k<=3;k++){let a=X+16,b=Y;for(let j=0;j<16;j++){R(g,a,b,3,2,j<5?'#2c7438':'#58a848');a+=k*.75;b-=1.5-Math.abs(k)*.22}}}
    else if(v<.42){for(let k=0;k<3;k++){const a=X+5+k*9+r()*4,h=8+r()*10,c=['#f8e060','#f880a8','#fff','#b890f8'][Math.floor(r()*4)];R(g,a+1,Y-h,2,h,'#48983c');R(g,a-1,Y-h-4,6,5,c);R(g,a+1,Y-h-2,2,2,'#f8b030')}}
    else if(v<.5){const a=X+8+r()*12;R(g,a+3,Y-7,4,7,'#f0e4d0');R(g,a,Y-11,10,5,'#d84838');R(g,a+1,Y-12,8,2,'#f06858');R(g,a+2,Y-10,2,2,'#fff');R(g,a+6,Y-9,2,2,'#fff')}}
  paintDecor(g,L)}
function paintSolids(L,g,rnd){const sy=STYLE[L.theme],st=sy.s||['#8c8290','#847888'],fl=sy.f||['#e0d8d0','#a83c38','#d86c60'];const gard=L.theme==='giardino';
  for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const c=L.g[y][x],X=x*32,Y=y*32;
    if(c==='#'&&L.theme==='scatoloni'&&!(L.slabs&&L.slabs.has(x+','+y))&&y>2&&y<L.h-3&&x>0&&x<L.w-1){const k=(x*7+y*13)%4,m=['#b88850','#c49860','#a87844','#b08c5c'][k];R(g,X,Y,32,32,'#5c3c20');R(g,X+1,Y+1,30,30,m);R(g,X+1,Y+1,30,2,'#e0bc80');R(g,X+13,Y+1,6,30,'#d8b880');R(g,X+1,Y+28,30,3,'#8c6034');if(k===1)R(g,X+4,Y+18,8,6,'#f0e8d8');if(k===2){R(g,X+22,Y+17,2,8,'#5c3c20');R(g,X+20,Y+17,6,2,'#5c3c20')}continue}
    if(c==='#'&&L.theme==='gemelli'&&!(L.slabs&&L.slabs.has(x+','+y))&&y>2&&y<L.h-3&&x>0&&x<L.w-1){const q=['#e85848','#4898d8','#58b060','#f0b838'][(x*5+y*3)%4];R(g,X,Y,32,32,'#30243c');R(g,X+1,Y+1,30,30,q);R(g,X+1,Y+1,30,3,'rgba(255,255,255,.5)');R(g,X+1,Y+1,3,30,'rgba(255,255,255,.25)');R(g,X+1,Y+27,30,4,'rgba(30,10,50,.25)');if(!L.solid(x,y-1))for(const a of[4,19]){R(g,X+a,Y-5,10,6,'#30243c');R(g,X+a+1,Y-4,8,5,q);R(g,X+a+1,Y-4,8,2,'rgba(255,255,255,.5)')}else{R(g,X+9,Y+9,14,14,'rgba(255,255,255,.28)')}continue}
    if(c==='#'){const top=!L.solid(x,y-1)&&y>0;
      if(gard){R(g,X,Y,32,32,'#5c3c2c');for(let i=0;i<9;i++)R(g,X+rnd()*28,Y+rnd()*30,2+rnd()*5,2,rnd()<.5?'#744c34':'#442c24');if(rnd()<.35){const a=X+4+rnd()*16,b=Y+8+rnd()*14;R(g,a,b,9,6,'#8c8078');R(g,a+1,b,6,2,'#b8aca0');R(g,a,b+5,9,1,'#3c2820')}
        if(!L.solid(x-1,y))R(g,X,Y,3,32,'#8c6040');if(!L.solid(x+1,y))R(g,X+29,Y,3,32,'#342018')}
      else{const o=y&1?8:0;R(g,X,Y,32,32,'#605868');for(let j=0;j<2;j++)for(let i=-1;i<2;i++){const bx=X+i*32+(j?16:0)+o,x0=Math.max(X,bx+1),x1=Math.min(X+32,bx+31);if(x1<=x0)continue;R(g,x0,Y+j*16+1,x1-x0,14,st[(x+i+y*3+j)%3?0:1]);R(g,x0,Y+j*16+1,x1-x0,2,'#b0a4ac');R(g,x0,Y+j*16+13,x1-x0,2,'#6c6272')}
        if(!L.solid(x-1,y))R(g,X,Y,3,32,'#b8acb0');if(!L.solid(x+1,y))R(g,X+28,Y,4,32,'#484050')}
      if(top){if(gard){R(g,X,Y,32,9,'#3c8838');R(g,X,Y,32,3,'#88d050');for(let i=0;i<32;i+=3){const h=2+rnd()*8;R(g,X+i,Y+7,3,h,'#2c6c34');if(rnd()<.6)R(g,X+i,Y-3-rnd()*4,2,7,rnd()<.5?'#68b848':'#48983c')}if(rnd()<.12){R(g,X+12,Y-9,2,8,'#48983c');R(g,X+10,Y-13,6,5,['#f8e060','#f880a8','#fff'][Math.floor(rnd()*3)])}}
        else{R(g,X,Y,32,10,fl[0]);R(g,X,Y,16,10,fl[1]);R(g,X,Y,32,2,'#fff8f0');R(g,X,Y+2,16,1,fl[2]);R(g,X,Y+10,32,3,'#3c3444')}}}
    const br=(X,l,r)=>{if(gard){R(g,X,Y+2,32,11,'#5c3c24');R(g,X,Y+2,32,4,'#9c7044');R(g,X,Y+11,32,3,'#341f18');for(let i=0;i<4;i++)R(g,X+rnd()*26,Y+6+rnd()*4,6,1,'#3c2418');for(let i=0;i<32;i+=4)if(rnd()<.6)R(g,X+i,Y,4,3,'#78b848');if(l||r||rnd()<.3)leaves(g,X+(l?2:r?30:16),Y+14,15,8,'#48983c',rnd,45)}
      else{R(g,X,Y,32,10,'#a06c38');R(g,X,Y,32,2,'#e0b070');R(g,X,Y+5,32,1,'#784c28');R(g,X,Y+10,32,3,'#40281c');if(l||r)for(let i=0;i<8;i+=4){R(g,X+(l?i*2:16+i*2),Y,4,10,'#f0c020');R(g,X+(l?i*2+4:20+i*2),Y,4,10,'#282028')}}};
    if(c==='=')br(X,L.at(x-1,y)==='.',L.at(x+1,y)==='.');
    if(c==='H'||c==='|'){if(L.at(x-1,y)==='='||L.at(x+1,y)==='=')br(X);
      if(c==='H'){R(g,X+4,Y,4,32,'#704828');R(g,X+5,Y,1,32,'#c89458');R(g,X+24,Y,4,32,'#704828');R(g,X+25,Y,1,32,'#c89458');for(let i=4;i<32;i+=9){R(g,X+8,Y+i,16,4,'#906038');R(g,X+8,Y+i,16,1,'#e0b070')}}
      else for(let i=0;i<32;i++){const s=Math.sin((Y+i)*.09)*3;R(g,X+13+s,Y+i,6,1,'#2c6030');R(g,X+14+s,Y+i,3,1,'#78b848');if((Y+i)%13===0){R(g,X+17+s,Y+i,8,3,'#58a040');R(g,X+19+s,Y+i-1,5,1,'#98d860')}if((Y+i)%13===6){R(g,X+5+s,Y+i,8,3,'#408c3c');R(g,X+6+s,Y+i-1,5,1,'#78b848')}}}
    if(c==='^'){for(let k=0;k<5;k++){let a=X+2+k*6,b=Y+31;for(let i=0;i<14;i++){R(g,a,b,3,2,k&1?'#5c3850':'#7c4c5c');if(i%4===2){R(g,a-2,b,2,1,'#e8c8b8');R(g,a+3,b-1,2,1,'#e8c8b8')}a+=Math.sin(i*.6+k*2+x)*2.4;b-=2}}}
  }}
function paintLevel(L,dmg=1){const c=mk(L.w*32,L.h*32),g=c.g,rnd=seeded(L.w*7+L.h);
  if(L.theme==='tetto')paintDecor(g,L);else if(L.theme==='ponteggio')paintPonteggio(L,g);else if(L.theme==='giardino')paintGarden(L,g,rnd);else{paintInterior(L,g,rnd,dmg);const dc=mk(c.width,c.height),sh=mk(c.width,c.height);paintDecor(dc.g,L);sh.g.drawImage(dc,0,0);sh.g.globalCompositeOperation='source-in';sh.g.fillStyle='#1c1030';sh.g.fillRect(0,0,c.width,c.height);g.globalAlpha=.3;g.drawImage(sh,8,6);g.globalAlpha=1;g.drawImage(dc,0,0);shadeRoom(L,g);for(const[x,y,w,h]of L.rooms||[]){g.fillStyle='rgba(20,12,40,.52)';g.fillRect(x*32,y*32,w*32,h*32)}} // il piano di sopra resta in penombra: l'occhio va alla stanza in cui si gioca
  paintSolids(L,g,rnd);if(L.falda)paintFalde(L,g);for(const l of L.lights)if(!l.off)lampAt(g,l.x*32,l.y*32);L.art=c;
  if(L.theme==='tetto')roofParallax(L);if(L.theme==='giardino'&&!L.par1)gardenParallax(L)}
let GP=null; // sfondi della giungla: si disegnano una volta sola
function gardenParallax(L){const r=seeded(5);
  // 1: il palazzo visto dal giardino, nella foschia
  if(GP){Object.assign(L,GP);return}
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
  const f=L.par3=mk(900,120);for(let i=0;i<9;i++){const X=i*100+r()*50;for(let k=-3;k<=3;k++){let x=X,y=120;for(let j=0;j<110;j++){const w=8*Math.sin(j/110*3.1)+2;R(f.g,x-w/2,y,w,3,'#0c2c2c');R(f.g,x,y,1,3,'#184440');x+=k*.3;y-=.9-Math.abs(k)*.12}}}
  const mm=L.parM=mk(1100,720),r2=seeded(11);for(let i=0;i<10;i++){const X=30+i*110+r2()*50,w=10+r2()*12;for(let Y=0;Y<720;Y+=2){const sw=Math.sin(Y*.01+i*2)*6;R(mm.g,X+sw,Y,w,2,'#5c9c8c');R(mm.g,X+sw+1,Y,w*.3,2,'#84bca4')}}
  for(let i=0;i<26;i++)leaves(mm.g,r2()*1100,r2()*150,50+r2()*40,30+r2()*20,r2()<.5?'#5c9c8c':'#6cac94',r2,110);for(let i=0;i<22;i++)leaves(mm.g,r2()*1100,640+r2()*60,60+r2()*30,40,'#64a48c',r2,110);
  const t=L.par4=mk(900,150),r3=seeded(23);for(let i=0;i<13;i++){const X=i*72+r3()*40;leaves(t.g,X,6+r3()*14,46+r3()*26,16+r3()*12,r3()<.5?'#0c2c2c':'#143c34',r3,150);if(r3()<.6){const l=30+r3()*50;for(let Y=14;Y<l;Y++){const x=X+Math.sin(Y*.07+i)*5;R(t.g,x,Y,3,1,'#0c2c2c');if(Y%13===6){R(t.g,x+3,Y,7,3,'#143c34');R(t.g,x-7,Y+5,7,3,'#143c34')}}}}
  GP={par1:L.par1,par2:L.par2,par3:L.par3,parM:L.parM,par4:L.par4}}
function tileX(c,ox,y){const w=c.width/2;let x=-(((ox%w)+w)%w);for(;x<W;x+=w)cx.drawImage(c,Math.round(x*2)/2,y,w,c.height/2)}
function drawBack(L){const vh=viewH(),k=L.h*T>vh?cam.y/(L.h*T-vh):1;
  if(L.theme==='giardino'){tileX(L.par1,cam.x*.15,-k*20);tileX(L.parM,cam.x*.28,-k*16);{if(!mistC){mistC=mk(1,64);const q=mistC.g.createLinearGradient(0,0,0,64);q.addColorStop(0,'rgba(200,236,208,0)');q.addColorStop(1,'rgba(200,236,208,.34)');mistC.g.fillStyle=q;mistC.g.fillRect(0,0,1,64)}cx.imageSmoothingEnabled=true;cx.drawImage(mistC,0,vh*.35,W,vh*.65);cx.imageSmoothingEnabled=false}tileX(L.par2,cam.x*.45,-k*12);
    cx.save();cx.globalCompositeOperation='lighter';for(let i=0;i<4;i++){const x=((i*90-cam.x*.3)%360+360)%360-80,a=.07+.03*Math.sin(frame*.015+i*2);cx.fillStyle=`rgba(255,240,160,${a})`;cx.beginPath();cx.moveTo(x+60,0);cx.lineTo(x+92,0);cx.lineTo(x+20,vh);cx.lineTo(x-40,vh);cx.fill()}cx.restore()}
  else if(L.theme==='tetto'){cx.drawImage(L.par1,0,-k*20,W,380);tileX(L.par2,cam.x*.3,-k*24)}
  else{cx.fillStyle='#181420';cx.fillRect(0,0,W,H)}}
function drawArt(L){const x=Math.round(cam.x*2),y=Math.round(cam.y*2),vh=viewH();const sx=Math.max(0,x),sy=Math.max(0,y),w=Math.min(W*2,L.art.width-sx),h=Math.min(vh*2,L.art.height-sy);
  if(w>0&&h>0)cx.drawImage(L.art,sx,sy,w,h,(sx-x)/2,(sy-y)/2,w/2,h/2)}
// Luci: maschera di buio a bassa risoluzione, moltiplicata sulla scena
const lightC=mk(100,178);
function drawLight(L){const g=lightC.g,s=(x,y,r,a,c)=>{g.globalAlpha=a;g.drawImage(c||glowC,(x-cam.x-r)/2,(y-cam.y-r)/2,r,r)};
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.fillStyle=L.amb||STYLE[L.theme].amb;g.fillRect(0,0,100,178);if(indoor(L)){g.fillStyle='rgba(44,34,112,.34)';g.fillRect(0,0,100,178)}
  for(const d of L.dark||[]){g.fillStyle=d.c||'#7078a8';g.fillRect((d.x*T-cam.x)/2,(d.y*T-cam.y)/2,d.w*8,d.h*8)}
  g.globalCompositeOperation='lighter';
  for(const l of L.lights)if(!l.off)s(l.x*T,l.y*T+6,l.dim?70:100,(l.dim?.3:.8)+Math.sin(frame*.3+l.x)*.03);
  for(const f of L.flags)if(f.on)s(f.x,f.y-24,34,.5);
  for(const h of heroes){const inDark=(L.dark||[]).some(d=>h.x+h.w/2>d.x*T&&h.x<(d.x+d.w)*T&&h.y>=d.y*T-4&&h.y<(d.y+d.h)*T),tc=owned('torcia')?1.6:1;s(h.x+h.w/2,h.y+8,(inDark?74:40)*tc,inDark?.9:.4);}g.globalAlpha=1;
  cx.save();cx.globalCompositeOperation='multiply';cx.imageSmoothingEnabled=true;cx.drawImage(lightC,0,0,W,356);cx.restore();cx.imageSmoothingEnabled=false;if(indoor(L))roomFx(L);else if(L.theme==='giardino')gardenFx(L)}
const indoor=L=>!['giardino','tetto','ponteggio'].includes(L.theme);
// Pulviscolo che si vede solo nel cono delle lampade, e il loro alone
function roomFx(L){cx.save();const vh=viewH(),on=L.lights.filter(l=>!l.off&&Math.abs(l.x*T-cam.x-W/2)<W);
  for(let i=0;i<34;i++){const wx=(i*97.3+Math.sin(frame*.006+i)*14)%(L.w*T),wy=(i*61.7+frame*.05*(1+i%3*.4))%(L.h*T),x=wx-cam.x,y=wy-cam.y;if(x<0||x>W||y<0||y>vh)continue;let d=1e9;for(const l of on)d=Math.min(d,Math.abs(l.x*T-wx)+Math.abs(l.y*T+8-wy));const a=(1-d/80)*(.5+.4*Math.sin(frame*.04+i));if(a>.05){cx.globalAlpha=a;cx.fillStyle='#ffecbe';cx.fillRect(x,y,1,1)}}
  if(!haloC){haloC=mk(64,64);const q=haloC.g.createRadialGradient(32,32,1,32,32,32);q.addColorStop(0,'rgba(255,220,150,.55)');q.addColorStop(.35,'rgba(255,190,100,.2)');q.addColorStop(1,'rgba(255,170,60,0)');haloC.g.fillStyle=q;haloC.g.fillRect(0,0,64,64)}
  cx.imageSmoothingEnabled=true;for(const l of on)if(!l.dim){const x=l.x*T-cam.x,y=l.y*T+8-cam.y;if(x<-50||x>W+50)continue;cx.globalAlpha=.8+Math.sin(frame*.3+l.x)*.05;cx.drawImage(haloC,x-42,y-42,84,84)}cx.restore()}
let haloC=null;

// La chioma in primo piano si alza e sparisce quando si arriva in cima al livello, per non coprire chi gioca
function gardenFx(L){const vh=viewH();tileX(L.par4,cam.x*1.25,24-Math.max(0,48-cam.y)*1.4);
  cx.save();cx.globalCompositeOperation='lighter';cx.imageSmoothingEnabled=true;for(let i=0;i<18;i++){const x=(((i*53+Math.sin(frame*.011+i)*22-cam.x*.9)%(W+40))+W+40)%(W+40)-20,y=58+((i*89)%(vh-90))+Math.sin(frame*.02+i*2)*9-cam.y*.2%20,a=.35+.45*Math.sin(frame*.05+i*1.7);if(a<.1)continue;
    cx.globalAlpha=a;cx.drawImage(flyC,x-4,y-4,8,8)}cx.restore()}
let mistC=null;const flyC=mk(16,16);{const q=flyC.g.createRadialGradient(8,8,0,8,8,8);q.addColorStop(0,'rgba(240,255,170,1)');q.addColorStop(.2,'rgba(200,255,120,.3)');q.addColorStop(1,'rgba(190,255,110,0)');flyC.g.fillStyle=q;flyC.g.fillRect(0,0,16,16)}
