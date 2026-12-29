// ============================================================
// FACCIATA A 16 BIT — il fondale fisso si disegna una volta per livello, il resto a ogni fotogramma
// ============================================================
let facC=null,facKey='';
const B2=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
const VIGILI=(()=>{const L=o=>buildSet({skin:'#e8c098',hair:'#302018',shoes:'#181818',bw:6.6,kind:'cap',...o},['run','idle','act']);return{municipale:L({shirt:'#2858b8',pants:'#182858',hat:'#f0f0f8'}),finanza:L({shirt:'#686870',pants:'#404048',hat:'#58585f'})}})();
function skyline(g,w,y0,rnd,cols){for(const[c,hh,ww]of cols)for(let x=-20;x<w;){const W1=ww*(.6+rnd()*.8),h=hh*(.5+rnd()*.7),X=Math.round(x);R(g,X,y0-h,W1,h+60,c);R(g,X,y0-h,W1,3,'rgba(255,255,255,.18)');if(rnd()<.18){g.fillStyle=c;g.beginPath();g.arc(X+W1/2,y0-h,W1*.38,Math.PI,0);g.fill();R(g,X+W1/2-1,y0-h-W1*.38-10,2,12,c)}for(let j=y0-h+8;j<y0-6;j+=12)for(let i=5;i<W1-7;i+=11)if(rnd()<.6)R(g,X+i,j,4,6,rnd()<.25?'rgba(255,230,150,.6)':'rgba(40,50,80,.28)');x+=W1+rnd()*8}}
// Tetto di coppi: file di tegole che salgono dalla gronda (y) verso il colmo, ogni fila un po' più stretta
function roofTiles(g,x,y,w,rows,ins=5){for(let r=0;r<rows;r++){const x0=x+r*ins,x1=x+w-r*ins,yy=y-(r+1)*8;R(g,x0,yy,x1-x0,9,'#8c3820');
    for(let k=0,tx=x0+(r&1?5:0)-10;tx<x1;tx+=10,k++){const a=Math.max(x0,tx),e=Math.min(x1,tx+9);if(e-a<3)continue;R(g,a+1,yy,e-a-1,8,['#c85c38','#d06840','#b85030'][(k+r*2)%3]);if(e-a>5)R(g,a+2,yy,2,7,'#f09868')}}
  const t=y-rows*8,i=rows*ins;R(g,x+i-2,t-4,w-i*2+4,5,'#8c3820');R(g,x+i-1,t-3,w-i*2+2,3,'#c85c38');R(g,x+i-1,t-3,w-i*2+2,1,'#f09868');for(let k=x+i+6;k<x+w-i;k+=14)R(g,k,t-3,1,3,'#8c3820');
  R(g,x,y-1,w,2,'#5c2a18')}
const ROOF_ROWS=6,ROOF_INS=4; // la falda è alta: sotto ci sta il quarto piano, che dalla strada non si vede
function paintFacade(){const c=mk(400,712),g=c.g,rnd=seeded(maxFloor*17+4),X=PX*2,PWW=PW*2,top=(maxFloor>=4?40:ROOF_Y)*2,G=GROUND_Y*2;
  dither(g,0,0,400,G,'#4888c8','#f0dcb0');for(const[r,a]of[[46,.12],[30,.2],[17,1]]){g.fillStyle=a===1?'#fff0b0':`rgba(255,236,170,${a})`;g.beginPath();g.arc(62,58,r,0,7);g.fill()}
  skyline(g,400,250,rnd,[['#90b0c4',90,40],['#7898ac',60,34]]);dither(g,0,250,400,G-250,'#7898ac','#88a08c');
  // muro: intonaco avorio, rigato come un bugnato liscio; in cima il cornicione classico e la falda di coppi
  const att=maxFloor>=4,cor=ROOF_Y*2-8,wy=cor+32,b=(floorY(1)+10)*2;
  roofTiles(g,X-16,cor,PWW+32,ROOF_ROWS,ROOF_INS);
  if(att)for(const wx of[PX+25,PX+PW-55]){const x0=wx*2-14,w0=76,ya=(floorY(4)-FH+23)*2; // il sottotetto scoperto: due abbaini spuntano dalle tegole
    dither(g,x0,ya,w0,cor-ya,'#eadcb6','#d6c290');for(let y=ya+12;y<cor;y+=14)R(g,x0,y,w0,1,'rgba(140,116,76,.18)');R(g,x0,ya,5,cor-ya,'rgba(255,250,230,.45)');R(g,x0+w0-5,ya,5,cor-ya,'rgba(120,96,60,.28)');R(g,x0+w0,ya+4,4,cor-ya-4,'rgba(60,20,20,.3)');
    roofTiles(g,x0-8,ya,w0+16,1,6);R(g,x0-4,ya,w0+8,3,'#a8946a')}
  dither(g,X,wy,PWW,G-wy,'#f2e6c0','#dcc894');for(let i=0;i<900;i++)R(g,X+rnd()*PWW,wy+6+rnd()*(G-wy-10),2+rnd()*4,1,rnd()<.5?'rgba(255,248,224,.35)':'rgba(120,96,60,.13)');
  for(let y=wy+10;y<b-20;y+=14)R(g,X,y,PWW,1,'rgba(140,116,76,.17)');
  R(g,X,wy,8,b-wy,'rgba(255,250,230,.4)');R(g,X+8,wy,1,b-wy,'rgba(140,116,76,.25)');R(g,X+PWW-8,wy,8,b-wy,'rgba(120,96,60,.16)');R(g,X+PWW-9,wy,1,b-wy,'rgba(140,116,76,.25)');
  if(state!=='finale')for(let i=0;i<9-maxFloor;i++){const x=X+26+rnd()*(PWW-60),y=wy+26+rnd()*(G-wy-176);brickPatch(g,x,y,12+rnd()*18,10+rnd()*14,rnd)}
  // piano terra a bugnato color tufo, con lo zoccolo grigio
  R(g,X,b-9,PWW,9,'#e4d4a8');R(g,X,b-2,PWW,2,'#a8946a');
  for(let y=b,k=0;y<G-14;y+=15,k++)for(let x=X+(k&1?-26:0);x<X+PWW;x+=52){const x0=Math.max(X,x),x1=Math.min(X+PWW,x+52);if(x1-x0<3)continue;R(g,x0,y,x1-x0,15,(x+k)%3?'#d9c193':'#d0b684');R(g,x0,y,x1-x0,3,'#efdfb6');R(g,x0,y+13,x1-x0,2,'#8f7850');R(g,x0,y,2,13,'#a48c60')}
  R(g,X,G-14,PWW,14,'#b4a890');R(g,X,G-14,PWW,2,'#d8cdb6');for(let x=X+60;x<X+PWW;x+=66)R(g,x,G-12,1,12,'#8c8270');
  // marcapiani
  for(let f=1;f<=3;f++){const y=floorY(f)*2;R(g,X-6,y,PWW+12,8,'#f4ecd2');R(g,X-6,y,PWW+12,2,'#fffbee');R(g,X-6,y+8,PWW+12,3,'#a8946a');R(g,X,y+11,PWW,2,'rgba(120,96,60,.2)')}
  // cornicione: fregio, mensoline, lastra sporgente
  R(g,X-2,cor+22,PWW+4,10,'#eadfb9');R(g,X-2,cor+30,PWW+4,2,'#b8a678');R(g,X-10,cor+14,PWW+20,8,'#b09c6e');
  for(let x=X-8;x<X+PWW+4;x+=12){R(g,x,cor+14,7,8,'#dccda2');R(g,x,cor+14,7,2,'#f6eed4');R(g,x+5,cor+16,2,6,'#a08c62')}
  R(g,X-16,cor+4,PWW+32,10,'#f3ead0');R(g,X-16,cor+4,PWW+32,3,'#fffcf0');R(g,X-16,cor+12,PWW+32,2,'#a8946a');R(g,X-18,cor,PWW+36,4,'#e2d5ae');R(g,X-18,cor,PWW+36,1,'#fff8e0');
  // piano terra: botteghe con l'insegna e portone di legno sotto la piattabanda
  const gy=G-84;for(const x of[X+16,X+PWW-84]){R(g,x-6,gy-6,80,78,'#efe4c4');R(g,x-6,gy-6,80,2,'#fffbee');R(g,x-4,gy-4,76,76,'#2c2830');dither(g,x+2,gy+2,64,70,'#284868','#68a0b0');for(let i=0;i<30;i++)R(g,x+10+i,gy+6+i*2,9,2,'rgba(210,240,250,.22)');R(g,x+32,gy+2,3,70,'#2c2830');R(g,x+2,gy+2,64,10,'#201c28');for(let i=0;i<5;i++)R(g,x+12+i*9,gy+5+(i&1),6,3,i%2?'#e8d8a0':'#c8b888')}
  const dx=X+PWW/2-30,mx=dx+30;
  for(let i=-5;i<=5;i++){g.fillStyle=i?((i&1)?'#d9c193':'#ceb482'):'#e8d8ae';g.beginPath();g.moveTo(mx+i*8-4,gy-8);g.lineTo(mx+i*8+4,gy-8);g.lineTo(mx+i*11+5.5,gy-36);g.lineTo(mx+i*11-5.5,gy-36);g.fill();g.fillStyle='#8f7850';g.beginPath();g.moveTo(mx+i*8+3,gy-8);g.lineTo(mx+i*8+4,gy-8);g.lineTo(mx+i*11+5.5,gy-36);g.lineTo(mx+i*11+4.5,gy-36);g.fill()}
  R(g,dx-8,gy-8,76,92,'#efe4c4');R(g,dx-8,gy-8,76,3,'#fffbee');R(g,dx-8,gy-8,3,92,'#fff8e4');R(g,dx+65,gy-8,3,92,'#b8a678');R(g,dx,gy,60,84,'#2c160a');
  for(const s of[0,31]){const x=dx+s;R(g,x,gy,29,84,'#5a2e18');R(g,x+1,gy+1,27,82,'#8a5230');R(g,x+1,gy+1,2,82,'#b0703f');
    R(g,x+4,gy+4,21,12,'#1c120c');for(let k=0;k<6;k++)R(g,x+5+k*4,gy+4,1,12,'#7c6048');R(g,x+4,gy+9,21,1,'#7c6048');
    R(g,x+4,gy+20,21,22,'#6a3a20');R(g,x+6,gy+22,17,18,'#9a5e36');R(g,x+6,gy+22,17,2,'#c08050');
    R(g,x+4,gy+46,21,34,'#6a3a20');R(g,x+6,gy+48,17,30,'#955a34');for(const[r,c]of[[8,'#5a2e18'],[6,'#a8683c'],[3,'#6a3a20'],[1.5,'#e0b060']]){g.fillStyle=c;g.beginPath();g.arc(x+14.5,gy+63,r,0,7);g.fill()}}
  R(g,dx+29,gy,2,84,'#2c160a');R(g,dx+78,gy+26,14,16,'#f4f0e4');R(g,dx+78,gy+26,14,2,'#fff');for(let i=0;i<3;i++)R(g,dx+80+i*4,gy+35,2,4,['#4888c8','#f0c040','#d86878'][i]);
  { const gr=(x,y,w,h,a)=>{const q=g.createLinearGradient(0,y,0,y+h);q.addColorStop(0,`rgba(70,44,96,${a})`);q.addColorStop(1,'rgba(70,44,96,0)');g.fillStyle=q;g.fillRect(x,y,w,h)};
    gr(X,cor+32,PWW,26,.38);for(let f=1;f<=3;f++)gr(X,floorY(f)*2+11,PWW,12,.26);gr(X,b,PWW,8,.2);
    const rh=ROOF_ROWS*8,ri=ROOF_ROWS*ROOF_INS;g.save();g.beginPath();g.moveTo(X-16,cor);g.lineTo(X-16+ri,cor-rh-4);g.lineTo(X+PWW+16-ri,cor-rh-4);g.lineTo(X+PWW+16,cor);g.clip();
    let q=g.createLinearGradient(X,0,X+PWW,0);q.addColorStop(0,'rgba(255,230,170,.24)');q.addColorStop(.4,'rgba(255,230,170,0)');q.addColorStop(.6,'rgba(60,20,60,0)');q.addColorStop(1,'rgba(60,20,60,.34)');g.fillStyle=q;g.fillRect(X-16,cor-rh-4,PWW+32,rh+4);
    q=g.createLinearGradient(0,cor-rh,0,cor);q.addColorStop(0,'rgba(255,220,160,.14)');q.addColorStop(1,'rgba(60,20,60,.16)');g.fillStyle=q;g.fillRect(X-16,cor-rh-4,PWW+32,rh+4);g.restore();
    // vetrine: riflesso del cielo e della strada
    for(const x of[X+16,X+PWW-84]){g.fillStyle='rgba(220,244,255,.2)';g.beginPath();g.moveTo(x+4,G-16);g.lineTo(x+30,G-72);g.lineTo(x+44,G-72);g.lineTo(x+18,G-16);g.fill();g.beginPath();g.moveTo(x+40,G-16);g.lineTo(x+58,G-56);g.lineTo(x+64,G-56);g.lineTo(x+46,G-16);g.fill();R(g,x+2,G-26,64,10,'rgba(20,24,40,.3)')}}
  // finestre sigillate
  for(let f=maxFloor+1;f<=3;f++){const fy=floorY(f)*2,F=FH*2;R(g,X,fy-F+10,PWW,F-10,'rgba(30,20,50,.3)');for(const[x,y,w,h]of[[X+20,fy-F+12,56,80],[X+PWW/2-32,fy-F+28,64,52],[X+PWW-76,fy-F+12,56,80]]){R(g,x-3,y-3,w+6,h+6,'#5c4c44');R(g,x,y,w,h,'#181420');for(let j=6;j<h-6;j+=16){R(g,x-4,y+j,w+8,8,'#5c3c20');R(g,x-4,y+j,w+8,3,'#a07040');R(g,x,y+j+3,2,2,'#e0d0b0')}}}
  // marciapiede, strada, alberi, lampioni
  R(g,0,G-2,400,18,'#a89c8c');for(let x=0;x<400;x+=24){R(g,x+1,G-1,22,8,'#d8cebc');R(g,x+1,G-1,22,2,'#f8f0e0')}R(g,0,G+14,400,4,'#585058');R(g,0,G+18,400,130,'#4c4858');for(let i=0;i<400;i++)R(g,rnd()*400,G+18+rnd()*110,3+rnd()*4,2,rnd()<.5?'#585468':'#403c4c');for(let x=10;x<400;x+=46)R(g,x,G+30,22,3,'#d8d0b0');
  for(const[x,d]of[[X-20,1],[X+PWW+20,-1]]){g.fillStyle='rgba(40,30,60,.3)';g.beginPath();g.ellipse(x+10,G+6,40,7,0,0,7);g.fill();
    for(let y=G-112;y<G;y+=2){const k=(y-G+112)/112,w=7+k*k*6,sw=Math.sin(y*.05)*2;R(g,x-w/2+sw,y,w,2,'#4c3020');R(g,x-w/2+sw+1,y,w*.35,2,'#8c6040')}
    for(const[a,c,rx,ry,col,n]of[[-14*d,-112,26,22,'#1c5c38',170],[12*d,-124,26,24,'#246a3c',190],[0,-146,30,26,'#2c7440',230],[-8*d,-170,22,18,'#3c8c44',150],[8*d,-132,18,14,'#48a048',110],[2,-160,16,12,'#58b050',80]])leaves(g,x+a,G+c,rx,ry,col,rnd,n)}
  for(const x of[X-22,X+PWW+18]){R(g,x,G-58,4,60,'#282c38');R(g,x+1,G-58,1,60,'#687088');R(g,x-6,G-66,16,10,'#282c38');R(g,x-4,G-64,12,7,'#fff0a0')}
  return c}
function drawSky(){const k=maxFloor+'|'+(state==='finale');if(facKey!==k){facC=paintFacade();facKey=k}cx.drawImage(facC,0,0,W,H);
  for(const c of clouds){c.x+=c.s;if(c.x>W+80)c.x=-c.w-30;if(c.y>50)continue;const y=c.y;for(const[a,b,w]of[[0,2,1],[.12,0,.6],[.35,-2,.4]]){B2(c.x+c.w*a,y+b,c.w*w,4,'#c8dcec');B2(c.x+c.w*a,y+b,c.w*w,2.5,'#fff')}}
  // le nuvole passano dietro al cornicione e al tetto
  const i=ROOF_ROWS*ROOF_INS/2,ty=ROOF_Y-6-ROOF_ROWS*4;cx.save();cx.beginPath();cx.moveTo(PX-9,ROOF_Y+16);cx.lineTo(PX-9,ROOF_Y-4);cx.lineTo(PX-9+i,ty-3);cx.lineTo(PX+PW+9-i,ty-3);cx.lineTo(PX+PW+9,ROOF_Y-4);cx.lineTo(PX+PW+9,ROOF_Y+16);cx.closePath();if(maxFloor>=4)for(const wx of[PX+25,PX+PW-55])cx.rect(wx-11,floorY(4)-FH+18,46,14);cx.clip();cx.drawImage(facC,PX*2-18,0,PW*2+36,(ROOF_Y+16)*2,PX-9,0,PW+18,ROOF_Y+16);cx.restore()}
function drawPalazzo(){for(const w of wins)drawWin(w);for(const p of paints)drawPaintSec(p);
  {const y0=ROOF_Y+13,q=cx.createLinearGradient(PX,0,PX+PW,0);q.addColorStop(0,'rgba(255,240,190,.16)');q.addColorStop(.28,'rgba(255,240,190,0)');q.addColorStop(.55,'rgba(64,40,104,0)');q.addColorStop(1,'rgba(64,40,104,.26)');cx.fillStyle=q;cx.fillRect(PX,y0,PW,GROUND_Y-y0)}
  for(const x of[PX+44,PX+PW-47]){const y0=ROOF_Y+12,y1=GROUND_Y-7;B2(x-2,y0,7,3.5,'#8c7850');B2(x-1.5,y0,6,3,'#f0e4c0');B2(x-.5,y0+3,4,y1-y0-3,'#9c8860');B2(x,y0+3,3,y1-y0-3,'#eadcb4');B2(x,y0+3,1,y1-y0-3,'#fffbea');for(let f=1;f<=3;f++)B2(x-.5,floorY(f)+9,4,1.5,'#a8946a')}
  if(state!=='finale')for(let f=Math.min(maxFloor,3)+1;f<=3;f++){const x=PX+PW/2,y=floorY(f)-29;B2(x-8,y,16,12,'#5c3c10');B2(x-7,y+1,14,10,'#d8a830');B2(x-7,y+1,14,2,'#fff0a0');B2(x-5,y-6,2,6,'#c0c8d0');B2(x+3,y-6,2,6,'#c0c8d0');B2(x-5,y-7,10,2,'#e8f0f8');B2(x-1,y+4,2,4,'#302010');if(frame%80<50)ptxt('SIGILLATO',x,y-17,'#ff9070',{al:'c'})}
  if(maxFloor<3){const y=floorY(maxFloor)-FH+3;for(let x=0;x<PW;x+=6){B2(PX+x,y,6,4,(x/6)&1?'#f0c020':'#282028');B2(PX+x,y,6,1,(x/6)&1?'#fff0a0':'#585058')}}}
function drawWin(w){const{x,y,state:st,balcony,arch}=w,ww=w.w,h=w.h,bal=w.wtype==='balcony';
  B2(x-4,y-4,ww+8,h+6,'#8c7c68');B2(x-3.5,y-3.5,ww+7,h+5,'#f0e6d0');B2(x-3.5,y+h-1,ww+7,2,'#b8a890');B2(x-5.5,y-7,ww+11,3,'#fff8e8');B2(x-5.5,y-4.5,ww+11,1,'#988870');B2(x-4,y-3.5,2,2,'#d8ccb0');B2(x+ww+2,y-3.5,2,2,'#d8ccb0');if(arch)B2(x+ww/2-2,y-9.5,4,3,'#e0d4bc');
  if(st==='broken'){B2(x,y,ww,h,'#101828');for(const[a,b,c,d]of[[0,0,.25,.35],[.25,0,.15,.18],[.75,0,.25,.25],[0,.7,.2,.3],[.55,.8,.45,.2]])B2(x+a*ww,y+b*h,c*ww,d*h,'#6890a8');B2(x-3,y+2,3,h*.7,SH_MID);B2(x-3,y+2,1,h*.7,SH_LIGHT);cx.save();cx.translate(x+ww/2,y+h/2);cx.rotate(-.3);B2(-ww*.6,-3,ww*1.2,6,'#50341e');B2(-ww*.6,-3,ww*1.2,4.5,'#a87848');cx.restore();
    if(frame%40<26){B2(x+ww/2-5,y-10,10,10,'#140c1c');B2(x+ww/2-4,y-9,8,8,'#f04028');ptxt('!',x+ww/2-2.5,y-8.5,'#fff',{sh:null})}}
  else if(st==='framed'||st==='glazed'){const gl=st==='glazed';B2(x,y,ww,h,gl?'#3878b8':'#181c2c');if(gl){B2(x,y,ww,h*.5,'#5ca4d8');B2(x,y,ww,h*.24,'#a8e0f4');B2(x+2.5,y+h*.55,ww-5,h*.45,'rgba(24,40,80,.35)');cx.save();cx.beginPath();cx.rect(x,y,ww,h);cx.clip();cx.fillStyle='rgba(255,255,255,.34)';for(const o of[ww*.1,ww*.36]){cx.beginPath();cx.moveTo(x+o,y+h);cx.lineTo(x+o+h*.55,y);cx.lineTo(x+o+h*.55+5,y);cx.lineTo(x+o+5,y+h);cx.fill()}cx.fillStyle='rgba(255,255,255,.16)';cx.beginPath();cx.moveTo(x+ww*.62,y+h);cx.lineTo(x+ww*.62+h*.55,y);cx.lineTo(x+ww*.62+h*.55+2,y);cx.lineTo(x+ww*.62+2,y+h);cx.fill();cx.restore()}
    const f=(a,b,c,d)=>{B2(a,b,c,d,'#c89048');B2(a,b,Math.min(c,1),d,'#f0c880')};f(x,y,2.5,h);f(x+ww-2.5,y,2.5,h);f(x,y,ww,2.5);f(x+ww/2-1.5,y,3,h);if(bal){f(x,y+h/3,ww,2);f(x,y+h*2/3,ww,2)}else f(x,y+h/2,ww,2);
    if(frame%50<32){B2(x+ww/2-5,y-10,10,10,'#140c1c');B2(x+ww/2-4,y-9,8,8,gl?'#2880d8':'#d89020');ptxt(gl?'3':'2',x+ww/2-2.5,y-8.5,'#fff',{sh:null})}}
  else{for(const s of[0,1]){const X=x+s*ww/2,W1=ww/2;B2(X,y,W1,h,'#24282c');B2(X+.5,y+.5,W1-1,h-1,'#565c62');for(let j=3;j<h-3;j+=3){B2(X+2,y+j,W1-4,1.5,'#33383d');B2(X+2,y+j+1.5,W1-4,1,'#7c848a')}B2(X+.5,y+.5,1,h-1,'#949ca2')}B2(x+ww/2-2.5,y+h/2,1.5,3,'#f0d060');B2(x+ww/2+1,y+h/2,1.5,3,'#f0d060');B2(x,y,ww,3,'rgba(16,12,32,.38)');B2(x,y+3,ww,2,'rgba(16,12,32,.16)');B2(x,y,1.5,h,'rgba(16,12,32,.25)');
    const X=x+ww-2,Y=y-3;B2(X-4,Y-4,8,8,'#104820');B2(X-3,Y-3,6,6,'#40c860');B2(X-2,Y,2,2,'#fff');B2(X,Y-2,2,3,'#fff')}
  B2(x-3.5,y-3.5,ww+7,1,'rgba(70,44,96,.3)');
  if(balcony){B2(x-4,y+h+10.5,ww+14,3,'rgba(70,44,96,.3)');B2(x-2,y+h+13.5,ww+13,3,'rgba(70,44,96,.15)');for(let q=0;q<4;q++){const X=x-5+q*(ww+7)/3;B2(X,y+h+6,3,3.5,'#b8a888');B2(X,y+h+6,1,3.5,'#f4ecd2');B2(X+.5,y+h+9.5,2,1.5,'#a09070')}B2(x-7,y+h+1,ww+14,6,'#887868');B2(x-7,y+h+1,ww+14,4,'#e8dcc4');B2(x-7,y+h+1,ww+14,1,'#fffaec');for(let q=x-6;q<x+ww+6;q+=3)B2(q,y+h-8,1,9,'#1c2028');for(let q=x-6;q<x+ww+4;q+=6)B2(q+1,y+h-7.5,2,1,'#1c2028');B2(x-7,y+h-9,ww+14,1.5,'#3c4450');if(st==='shuttered')for(const q of[x-3,x+ww-3]){B2(q,y+h-5,7,5,'#c06840');B2(q,y+h-8,7,3,'#48a048');B2(q+1,y+h-10,2,2,'#ff6890');B2(q+4,y+h-9,2,2,'#f8d848')}}
  else{B2(x-4,y+h+4,ww+12,2.5,'rgba(70,44,96,.24)');B2(x-6,y+h+1,ww+12,3,'#887868');B2(x-6,y+h+1,ww+12,2,'#f0e6d0');B2(x-6,y+h+1,ww+12,.5,'#fffaec');for(const q of[x-3,x+ww])B2(q,y+h+4,3,2.5,'#b8a888')}
  if(w.progress>0&&w.progress<1)bar(x+ww/2,y-10,w.progress,st==='broken'?'#40d060':st==='framed'?'#f0a830':'#48a0f0')}
function drawPaintSec(p){const{x,y,w,h}=p;if(p.state==='damaged'){B2(x-1,y-1,w+2,h+2,'#6c5040');for(let j=0;j<2;j++)for(let i=-1;i<5;i++){const a=Math.max(x,x+i*9+(j?4:0)),b=Math.min(x+w,x+i*9+(j?4:0)+8.5);if(b>a)B2(a,y+j*4,b-a,3.5,(i+j)&1?'#a85c40':'#c07450')}B2(x-2,y-2,7,3,'#ecd09c');B2(x+w-6,y+h-2,8,3,'#e0c08c');if(frame%50<30)ptxt('!',x+w/2-2,y-9,'#ff5038')}
  else{B2(x,y,w,h,'#f8e8c0');B2(x,y,w,1.5,'#fffaf0');B2(x,y+h-1.5,w,1.5,'#d8bc88');B2(x+w-6,y+2,4,4,'#40c860')}
  if(p.progress>0&&p.progress<1)bar(x+w/2,y-7,p.progress,'#f0c040')}
function drawScafs(){for(const s of scafs){if(s.fl===-1)continue;B2(s.x,s.y,s.w,5,'#40281c');B2(s.x,s.y,s.w,4,'#a06c38');B2(s.x,s.y,s.w,1,'#e0b070');for(let x=s.x+18;x<s.x+s.w;x+=26)B2(x,s.y+1,1,3,'#6c4424');for(const x of[s.x+1,s.x+s.w-4]){B2(x,s.y-9,3,14,'#48505c');B2(x,s.y-9,1,14,'#b0bcc8');B2(x-1,s.y-2,5,2.5,'#f0c020')}}
  for(const l of lads){B2(l.x-1,l.y,3,l.h,'#5c3c20');B2(l.x-.5,l.y,1,l.h,'#d8a868');B2(l.x+l.w-2,l.y,3,l.h,'#5c3c20');B2(l.x+l.w-1.5,l.y,1,l.h,'#d8a868');for(let y=l.y+4;y<l.y+l.h;y+=5){B2(l.x+2,y,l.w-4,2,'#8c5c34');B2(l.x+2,y,l.w-4,.5,'#e8c080')}}}
function drawObs(){for(const o of obs){if(!o.active)continue;const x=o.x,y=o.y,left=o.vx<0;switch(o.t){
  case'pigeon':blit(FOE.pigeon[Math.floor(frame/4)%4],x+7,y+13,left);break;
  case'vase':cx.save();cx.translate(x+5,y+6);cx.rotate(Math.sin(frame*.15)*.25);B2(-6,-5,12,12,'#5c2c18');B2(-5,-4,10,10,'#d07c48');B2(-5,-4,3,10,'#f0a878');B2(-7,-6,14,3,'#e89860');B2(-3,-11,2,6,'#48983c');B2(1,-13,2,8,'#68b848');B2(0,-15,4,4,'#ff6890');B2(-5,-12,3,3,'#f8d848');cx.restore();break;
  case'debris':cx.save();cx.translate(x+3.5,y+3);cx.rotate(frame*.12);B2(-5,-4,10,8,'#4c4048');B2(-4,-3,8,6,'#b0a498');B2(-4,-3,8,1.5,'#e8e0d0');B2(1,0,3,3,'#a85c40');cx.restore();break;
  case'scooter':blit(FOE.scooter[(frame>>2)&1],x+o.w/2,GROUND_Y+1,left);break;
  case'signora':{const sp=o.splash>0&&o.splash<25,w=o.life>110;blit(NPCS[3].wave[sp?1:0],x+8,y+24);B2(x-3,y+13,22,3,'#e8dcc4');B2(x-3,y+16,22,1.5,'#887868');const X=x+(sp?6:14),Y=y+(sp?15:6);B2(X-1,Y-1,9,8,'#203858');B2(X,Y,7,6,'#5890d0');B2(X,Y,7,1.5,'#c0e0f8');
    if(sp)for(let i=0;i<14;i++){const k=(frame*2+i*5)%34;B2(x+3+(i*5%12)+Math.sin(i+k*.2)*2,y+20+k,2,4,i%3?'#68b8f0':'#e0f8ff')}if(w&&frame%24<14)ptxt('!',x+20,y-8,'#ff5038');break}
  case'municipale':case'finanza':{const V=VIGILI[o.t],fin=o.t==='finanza',X=x+o.w/2;if(o.looking){cx.globalAlpha=.16;cx.fillStyle=fin?'#ff5030':'#fff080';cx.beginPath();cx.moveTo(X,y-6);cx.lineTo(X-24,ROOF_Y+10);cx.lineTo(X+24,ROOF_Y+10);cx.fill();cx.globalAlpha=1;if(frame%12<7)ptxt(fin?'!!':'!',X-(fin?5:2),y-26,'#ff5038')}
    blit(o.looking?V.act[1]:V.run[Math.floor(frame/5)%8],X,GROUND_Y+1,left);if(fin)B2(X-1+(left?-3:0),y-1,4,3,'#f8d048');break}}}}
function drawPups(){for(const p of pups){if(p.life<100&&frame%6<3)continue;const y=p.y+Math.sin(frame*.08)*2;cx.globalAlpha=.3;cx.drawImage(glowC,p.x-10,y-8,32,32);cx.globalAlpha=1;if(ITEM[p.t])blit(ITEM[p.t],p.x+6,y+13)}}
function drawNPCs(){for(const n of npcs){const S=NPCS[NPC_TYPES.indexOf(n.type)]||NPCS[0],x=n.x+6,y=n.y+24;n.anim+=.04;
  if(n.state==='trapped'){blit(S.wave[Math.floor(frame/9)%4],x,y);for(let i=-2;i<=2;i++){B2(x+i*5-1,y-29,2,29,'#282830');B2(x+i*5-1,y-29,1,29,'#a0a8b8')}B2(x-12,y-30,24,2,'#282830');B2(x-12,y-2,24,2,'#282830');if(frame%90<55){B2(x-19,y-45,38,11,'#140c1c');B2(x-18,y-44,36,9,'#fff8e8');ptxt('AIUTO!',x,y-43,'#c83020',{al:'c',sh:null})}if(n.progress>0&&n.progress<1)bar(x,y-52,n.progress,'#58f070')}
  else if(n.state==='rescued'){n.rescueT++;if(n.rescueT<60){cx.globalAlpha=1-n.rescueT/60;blit(S.run[Math.floor(n.rescueT/4)%8],x+n.rescueT*1.2,y);cx.globalAlpha=1}}}}
function drawHammers(){for(const h of hammers){cx.save();cx.translate(h.x+4,h.y+4);cx.rotate(h.rot);cx.drawImage(ITEM.hammer,-6,-7,12,14);cx.restore()}}

// ---------- TETTO: cielo al tramonto e skyline ----------
STYLE.tetto={amb:'#ecd0cc',f:['#d87848','#a84c30','#f0a070'],s:['#b88c78','#a87c6c']};
SONGS.tetto=[[392,494,587,784,740,587,494,587,440,523,659,880,784,659,523,494],150];SONGS.finale=[[523,523,587,659,784,659,587,523,587,587,659,587,523,440,392,392],220];
LV_NAMES.tetto='IL TETTO';let GP2=null;
function roofParallax(L){if(!GP2){const r=seeded(8),a=mk(400,760);dither(a.g,0,0,400,520,'#4c3878','#f8a068');R(a.g,0,520,400,240,'#a85868');a.g.fillStyle='rgba(255,230,160,.3)';a.g.beginPath();a.g.arc(270,400,58,0,7);a.g.fill();a.g.fillStyle='#ffe8a8';a.g.beginPath();a.g.arc(270,400,36,0,7);a.g.fill();for(let i=0;i<12;i++){const x=r()*340,y=90+r()*250,w=40+r()*70;R(a.g,x,y,w,5,'rgba(255,190,150,.55)');R(a.g,x+10,y-4,w*.5,4,'rgba(255,220,190,.55)')}
    const b=mk(900,760);skyline(b.g,900,560,r,[['#8c5078',170,70],['#683c64',110,60]]);R(b.g,0,560,900,200,'#54305c');GP2={par1:a,par2:b}}Object.assign(L,GP2)}
LEVELS.tetto=function(){const L=new GameMap('tetto','IL TETTO','tetto',92,28);L.par=130;
  L.box(0,22,14,6).box(0,0,1,28).box(91,0,1,28).box(16,20,11,8).box(22,18,2,2).box(33,15,12,13).box(46,17,3,1,'=').box(50,19,3,1,'=').box(54,21,15,7);
  L.box(56,17,12,1,'=').box(54,13,15,1,'=').box(58,17,1,4,'H').box(65,13,1,4,'H').box(70,14,3,1,'=').box(74,16,17,12).box(81,14,2,2);L.start=[2,22];
  const pan=(x,y,w=48)=>L.movers.push({kind:'panni',x:x*T,y:y*T,y0:y*T,w});pan(28.5,21);pan(70,22);
  L.wind=[{x:33,w:13,f:-.55,ph:0},{x:74,w:16,f:.5,ph:160}];
  L.signs.push({x:4,y:22,s:'ULTIMO PIANO!\nPOI C\'È L\'ASSEMBLEA'},{x:25,y:20,s:'RIMBALZA SUI PANNI\nSTESI DELLA SIGNORA'},{x:55.4,y:21,s:'PONTEGGIO PROVVISORIO\n(DAL 1998)'});
  L.haz.push({t:'wire',x:48,y:17,h:2},{t:'wire',x:62.4,y:13,h:2,ph:60},{t:'steam',x:82,y:14,h:3});
  L.fix.push({t:'window',x:18.6,y:20},{t:'pipe',x:40.5,y:15},{t:'fuse',x:67,y:13},{t:'paint',x:77.4,y:16});L.folk.push({x:36.2,y:15,k:2},{x:61.6,y:17,k:4},{x:85.4,y:16,k:0});
  L.foes.push({t:'pigeon',x:11,y:18,r:4},{t:'cat',x:20,y:20,r:[16.5,21.8]},{t:'pigeon',x:30,y:14,r:5},{t:'cat',x:42,y:15,r:[37,44.5]},{t:'pigeon',x:51,y:15,r:4},{t:'cat',x:60,y:21,r:[56,68]},{t:'bat',x:60,y:10,r:6},{t:'pigeon',x:79,y:11,r:6});L.extra=[{t:'bat',x:38,y:11,r:5},{t:'wasp',x:72,y:11},{t:'cat',x:87,y:16,r:[84,90]}];
  L.row(20,10,11).row(17,14,15).row(16,22,23).row(17,29,30).row(13,29,30,31).row(13,38,39,43).row(15,47).row(17,51).row(19,62,63,64,65).row(15,59,60).row(11,57,58,59).row(12,71,72).row(12,81,82).row(14,79,80);L.pups.push({x:58.6,y:20,t:'arancina'},{x:49.6,y:14,t:'coffee'},{x:89,y:15,t:'hammer'});
  L.flags.push({x:26,y:20},{x:43.6,y:15},{x:75,y:16});L.exit={x:88,y:16,wall:1};L.lights=[];
  L.decor=[{t:'antenna',x:7,y:22},{t:'antenna',x:35,y:15},{t:'dish',x:12,y:22},{t:'dish',x:78.8,y:16},{t:'tank',x:9,y:22},{t:'tank',x:44-3,y:15},{t:'antenna',x:84,y:16},{t:'tubes',x:55,y:21,top:13,w:13},{t:'hut',x:86.6,y:16}];return L};

// ---------- FINALE ----------
let finT=0;
const TITOLI=['IL PALAZZO È SALVO!','','INFISSI NUOVI','TUBI CHE NON PERDONO','LUCE IN TUTTE LE SCALE','ERBA POTATA','PONTEGGI SMONTATI','CONDÒMINI LIBERI','','HANNO SOFFERTO CON TE','NONNA, IL MUSICISTA,','L\'ALLAGATO, SCATOLONI,','QUELLO AL BUIO','E QUELLO DELL\'ATTICO','','UN GIOCO DI ARTAX','','GRAZIE PER LA PAZIENZA'];
function startFinale(){finaleScene();save.fine=1;writeSave();AU.play(...SONGS.finale)}
function finaleScene(){maxFloor=4;curLvl=4;buildLevel();for(const w of wins)w.state='shuttered';paints=[];npcs=[];scafs=[];lads=[];pups=[];floats=[];finT=0;state='finale'}
function updateFinale(){finT++;updateParts();if(finT%14===0&&finT<1500)sparkType(20+Math.random()*160,20+Math.random()*90,['#F8D800','#ff6890','#58c8f0','#58f070'][finT%4],7,'confetti');if((finT>150)&&(jp.Enter||jp.Space||jp.KeyX)){if(finT<FIN_L)finT=FIN_L;else if(finT>FIN_L+70)enterHub('tetto')}}
const FIN_L=TITOLI.length*52+420;
function drawFinale(){drawSky();drawPalazzo();for(let i=0;i<5;i++)blit(NPCS[i].wave[Math.floor(frame/9+i)%4],26+i*20+(i>2?50:0),GROUND_Y+4);heroes.forEach((h,i)=>blit(HERO[two()?h.ci:selChar].jump[0],W/2+(two()?i*24-12:0),GROUND_Y+3-Math.abs(Math.sin(frame*.09+i))*12));drawParts();
  // lui se la squaglia con la valigia, perdendo le carte per strada
  if(finT<520){const x=230-finT*.62,bob=Math.abs(Math.sin(frame*.4))*2;for(let i=0;i<6;i++){const a=(finT*.9+i*23)%120,px=x+14+a*.5+Math.sin(a*.2+i)*3,py=GROUND_Y+4-Math.sin(a/120*Math.PI)*(14+i*3);if(px<W+4){B2(px,py,4,5,'#fff8e8');B2(px+1,py+1,2,1,'#a89cc0')}}
    blitS(BSPR.b_general.run[Math.floor(frame/4)&7],x,GROUND_Y+18,true,1.15);B2(x-17,GROUND_Y+5-bob,11,8,'#140c1c');B2(x-16,GROUND_Y+6-bob,9,6,'#8c5428');B2(x-16,GROUND_Y+6-bob,9,1,'#c08848');B2(x-13,GROUND_Y+3-bob,3,2,'#140c1c');B2(x-12,GROUND_Y+8-bob,1,2,'#f8d048');
    if(finT<300&&frame%80<60){const X=Math.max(66,Math.min(134,x));B2(X-62,GROUND_Y-62,124,15,'#140c1c');B2(X-61,GROUND_Y-61,122,13,'#fff8e8');ptxt('HO UN IMPEGNO...',X,GROUND_Y-58,'#701828',{al:'c',sh:null})}}
  if(finT<FIN_L){cx.fillStyle='rgba(16,10,32,.62)';cx.fillRect(0,300,W,56);cx.save();cx.beginPath();cx.rect(0,302,W,52);cx.clip();TITOLI.forEach((s,i)=>{const y=356+i*14-finT*.27*1;if(y>290&&y<360)ptxt(s,W/2,y,i===0||s.includes('ARTAX')?'#f8d048':'#fff',{al:'c'})});cx.restore()}
  else{const k=Math.min(1,(finT-FIN_L)/30),y=356-k*300;cx.fillStyle='rgba(10,6,20,.6)';cx.fillRect(0,0,W,H);B2(17,y-1,166,222,'#140c1c');B2(18,y,164,220,'#fff8e8');B2(18,y,164,14,'#c03030');ptxt('RACCOMANDATA A/R',W/2,y+4,'#fff',{al:'c',sh:null});
    ['CONVOCAZIONE DI','ASSEMBLEA STRAORDINARIA','','ORDINE DEL GIORNO:','1. COLORE DEL PORTONE','2. CHI HA ROTTO LA','   LAMPADINA','3. RIPARTIZIONE SPESE','4. VARIE ED EVENTUALI','   (LE PEGGIORI)','','PRIMA CONVOCAZIONE:','ORE 3:00 DI NOTTE'].forEach((s,i)=>ptxt(s,i<2||i>10?W/2:28,y+24+i*13,i<2?'#c03030':'#302838',{al:i<2||i>10?'c':undefined,sh:null}));if(finT>FIN_L+70&&frame%50<34)ptxt(isMobile?'TOCCA: OH NO...':'INVIO: OH NO...',W/2,y+204,'#c03030',{al:'c',sh:null})}}

// ---------- AVVISI: un solo elenco, da adattare ai guai veri del palazzo ----------
const AVVISI=['L\'ASCENSORE È GUASTO. IL TECNICO PASSA DOMANI (AVVISO DEL 2016)','SI PREGA DI NON SEGNALARE L\'INFILTRAZIONE: È GIÀ STATA SEGNALATA 14 VOLTE','IL PONTEGGIO È PROVVISORIO. AUGURI PER I SUOI 25 ANNI','CHI HA PRESO LO ZERBINO? NON È UNO SCHERZO. ERA NUOVO','ASSEMBLEA RINVIATA PER DISCUTERE DEL RINVIO DELL\'ASSEMBLEA','LA PERDITA AL SECONDO PIANO ADESSO HA UN NOME: SI CHIAMA GINA','VIETATO GIOCARE NEL CORTILE, RIDERE NELL\'ANDRONE E SPERARE NELLE SCALE','RATA STRAORDINARIA PER CAPIRE A COSA SERVE LA RATA ORDINARIA','SI CERCA VOLONTARIO PER POTARE LA SIEPE. L\'ULTIMO NON È TORNATO','IL CANTIERE FINISCE PRESTO (CARTELLO DI TRE CARTELLI FA)','PENSIAMO A TUTTO NOI. VOI PENSATE ALLE RATE','DELIBERA APPROVATA ALL\'UNANIMITÀ DAGLI ASSENTI','L\'UFFICIO RICEVE IL MARTEDÌ DALLE 11:00 ALLE 11:05','PER IL MODULO A SERVE IL MODULO B. PER IL MODULO B SERVE IL MODULO A','LA LUCE DELLE SCALE DURA 9 SECONDI: ALLENATEVI'];
function drawTicker(){const y=viewH()-13,s=AVVISI.join('   *   '),w=s.length*6;cx.fillStyle='#140c1c';cx.fillRect(0,y,W,13);cx.fillStyle='#c03030';cx.fillRect(0,y,W,1);const off=(frame*.55)%(w+W);const i0=Math.max(0,Math.floor((off-W)/6)),sub=s.slice(i0,i0+36);ptxt(sub,W-off+i0*6,y+4,'#f8e8a0',{sh:null});cx.fillStyle='#c03030';cx.fillRect(0,y,38,13);ptxt('AVVISI',1,y+4,'#fff',{sh:null})}

// ---------- DEMO: visita guidata ai livelli, alternata alla facciata ----------
let tour=0,tourN=0;const TOUR=['giardino','nonna','lusso','stagno','musicista','tetto','scatoloni','buio','ufficio','genio'];
function tourScene(){enterLevel(TOUR[tourN++%TOUR.length]);AU.stop();state='demo';lvT=200;world.signs=[];cam.x=0;Object.assign(P,{y:-900,inv:0,onG:false})}
function startTour(){heroes=[P1];P=P1;isDemo=true;selDiff=1;selChar=Math.floor(Math.random()*6);tour=1;demoT=0;tourScene()}
function updateTour(){const L=world;if(++demoT%420===0){if(demoT>=1260){tour=0;exitDemo();return}tourScene();return}lvT++;updateMovers(L);for(const s of L.swings)s.a=(s.a||0)+s.sp;P.inv=0;P.y=-900;const max=L.w*T-W;cam.x=Math.min(max,(demoT%420)*Math.min(2,max/420));cam.y=Math.max(0,L.h*T-H);P.x=cam.x+W/2;updateFoes(L);updateHaz(L);updateParts()}
function drawTour(){drawInside();cx.fillStyle='rgba(20,12,28,.85)';cx.fillRect(0,0,W,40);ptxt(world.name,W/2,8,'#f8d048',{al:'c',z:2});if(frame%60<40)ptxt(isMobile?'TOCCA PER GIOCARE':'PREMI UN TASTO',W/2,28,'#fff',{al:'c'})}
