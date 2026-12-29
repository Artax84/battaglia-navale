// ============================================================
// GLI ALTRI APPARTAMENTI — un meccanismo ciascuno, spiegato da un cartello prima di servire
// Primo piano: i gemelli (letti a molla e trenino), la sarta (tende da scivolare e bottoni)
// ============================================================
Object.assign(LV_NAMES,{gemelli:'I GEMELLI',sarta:'LA SARTA'});
Object.assign(STYLE,{
  gemelli:{w:['#a8d8f0','#88b0e0'],f:['#f8f0d8','#e87858','#f8b060'],s:['#8088b0','#747ca4'],p:'stelline',k:'legno',amb:'#b4b8d4'},
  sarta:{w:['#f0c8d0','#d098b0'],f:['#f8e8e0','#a04870','#d880a0'],s:['#94788c','#886c80'],p:'cuciture',k:'legno',amb:'#bca8b8',liq:['#b83048','#8c2038','#ffb8a8']}});
Object.assign(SONGS,{
  gemelli:[[523,0,659,587,523,0,440,494,523,0,392,440,349,392,330,0],140],
  sarta:[[330,392,494,440,392,0,370,392,440,494,392,330,294,330,247,0],175]});
LOW.push('gemelli','sarta');

// Un trenino fa la spola fra due stazioni: xa = binario di partenza, xb = arrivo (in caselle)
const treno=(xa,xb,y)=>({kind:'treno',x:xa*T,x0:xa*T,x1:xb*T,y:y*T,y0:y*T,w:56,dir:1,wait:110});
const letto=(x,y)=>({kind:'panni',x:x*T,y:y*T,y0:y*T,w:48});
const bottone=(x,y)=>({kind:'lily',x:x*T,y:y*T,y0:y*T-1,w:32,giu:.11});
// Tenda tesa: dall'alto (xa,ya) si scivola in basso fino a (xb,yb)
const tenda=(xa,ya,xb,yb,c)=>({x0:xb*T,y0:yb*T,x1:xa*T,y1:ya*T,slide:1,c});

Object.assign(LEVELS,{
gemelli(){const L=flat('gemelli',80,24,110),G=21;
  L.signs.push({x:4,y:G,s:'I LETTI SONO MOLLE:\nSALTACI SOPRA!'},{x:32.4,y:19,s:'IL TRENINO TORNA\nSEMPRE: ASPETTALO'});
  L.movers.push(letto(9,20));L.box(13,15,8,1,'=').box(22,17,3,4).box(25,19,2,2);
  L.box(31,19,2,2).box(33,17,3,4).box(36,19,1,2);L.movers.push(treno(36,48.5,17));L.box(52,17,3,4);
  L.movers.push(letto(58,20));L.box(62,15,7,1,'=').box(70,17,9,4);
  L.fix.push({t:'window',x:17,y:15},{t:'fuse',x:29,y:G},{t:'pipe',x:45,y:G},{t:'paint',x:65.5,y:15});L.folk.push({x:17.5,y:G,k:4},{x:73,y:17,k:4});
  L.foes.push({t:'robot',x:42,y:G,r:[38,50]},{t:'rat',x:66,y:G,r:[63,69]});L.extra=[{t:'rat',x:29,y:G,r:[27.4,30.4]},{t:'rat',x:15,y:G,r:[13,21]},{t:'pigeon',x:60,y:11,r:4}];
  L.row(18,10).row(16,10).row(14,10,14,15,19,20).row(20,38,39,40,48,49,50).row(15,39,41,43,45,47).row(18,59).row(16,59).row(14,63,64,67,68).row(16,71,72);L.pups.push({x:23,y:16,t:'arancina'},{x:47,y:20,t:'cannolo'});
  L.flags.push({x:27.6,y:G},{x:53,y:17},{x:71,y:17});L.exit={x:76.6,y:17,wall:1};
  lamps(L,[5,13],[16,10],[24,12],[33,12],[44,12],[54,12],[65,10],[75,12]);
  L.decor=[{t:'castello',x:1.4,y:G},{t:'curtain',x:5,y:G,c:'#5890d8'},{t:'cubi',x:14,y:G},{t:'orso',x:19.4,y:G},{t:'picture',x:14,y:15},{t:'curtain',x:18.8,y:15,c:'#f0a040'},{t:'dondolo',x:39,y:G},{t:'castello',x:47.4,y:G},{t:'razzo',x:42.2,y:G},{t:'orso',x:56,y:G},{t:'cubi',x:67,y:G},{t:'curtain',x:73.6,y:17,c:'#58b070'}];
  return L},
sarta(){const L=flat('sarta',82,24,110),G=21;
  L.signs.push({x:4,y:G,s:'SALI, POI LASCIATI\nSCIVOLARE SULLA TENDA'},{x:29.4,y:G,s:'I BOTTONI AFFONDANO:\nNON FERMARTI'});
  L.box(8,13,1,8,'H').box(9,13,5,1,'=').box(10,14,3,7).box(13,13,1,8,'H');L.stairs.push(tenda(14,13,22,G,['#e85878','#fff0e0']));
  L.box(24,19,2,2).box(31,G,13,2,'~');for(const x of[31.8,34.9,38,41.1])L.movers.push(bottone(x,G));
  L.box(48,12,1,9,'H').box(49,12,8,1,'=').box(56,G,7,2,'~');L.stairs.push(tenda(57,12,66,G,['#5898c8','#f8f0d0']));for(const x of[57,60.2])L.movers.push(bottone(x,G));
  L.box(70,19,2,2).box(72,17,9,4);
  L.fix.push({t:'paint',x:11,y:13},{t:'pipe',x:27.6,y:G},{t:'fuse',x:52.4,y:G},{t:'window',x:74.4,y:17});L.folk.push({x:17,y:G,k:1},{x:53,y:12,k:0});
  L.foes.push({t:'rat',x:27,y:G,r:[26.4,30.4]},{t:'cat',x:50.4,y:G,r:[49,55]});L.extra=[{t:'rat',x:68,y:G,r:[67,69.4]},{t:'pigeon',x:37,y:16,r:4},{t:'rat',x:46,y:G,r:[44.6,47.6]}];
  L.row(14,16).row(16,18).row(18,20).row(18,33,36,39,42).row(20,14,15).row(10,50,51,55).row(13,59).row(15,61).row(17,63).row(17,70,71);L.pups.push({x:25,y:18,t:'coffee'},{x:68,y:20,t:'arancina'});
  L.flags.push({x:23,y:G},{x:45.4,y:G},{x:68,y:G});L.exit={x:78.4,y:17,wall:1};
  lamps(L,[5,13],[11,8],[20,12],[28,13],[37,13],[46,13],[53,7],[53,16],[65,11],[76,12]);
  L.decor=[{t:'macchina',x:1.6,y:G},{t:'stoffe',x:5.4,y:G},{t:'manichino',x:15.2,y:G},{t:'curtain',x:19,y:G,c:'#c06090'},{t:'rocchetti',x:27,y:G},{t:'stoffe',x:45,y:G},{t:'macchina',x:48.8,y:G},{t:'picture',x:51,y:12},{t:'manichino',x:54.6,y:12,c:'#58a0c8'},{t:'rocchetti',x:66.6,y:G},{t:'curtain',x:75.6,y:17,c:'#c06090'},{t:'manichino',x:72.2,y:17,c:'#e0b050'}];
  return L}});

// ---------- ARREDI (disegnati una volta sola sullo sfondo, scala doppia, y = pavimento) ----------
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const DECOR2={
  // letto a castello con i due cuscini
  castello(g,x,y){for(const X of[0,98]){R(g,x+X,y-110,8,110,'#7c4c28');R(g,x+X,y-110,3,110,'#b88048')}for(const[Y,c]of[[-34,'#e86850'],[-86,'#4890d8']]){R(g,x+6,y+Y,94,20,c);R(g,x+6,y+Y,94,4,'rgba(255,255,255,.4)');R(g,x+10,y+Y-10,26,12,'#fff8f0');R(g,x+6,y+Y+18,94,6,'#7c4c28')}for(let i=0;i<4;i++)R(g,x+76,y-100+i*24,24,4,'#d8a058');disc(g,x+23,y-100,7,'#e8b890');R(g,x+16,y-107,14,5,'#5c3420')},
  cubi(g,x,y){[[0,0,'#e85848','A'],[30,0,'#4898d8','B'],[60,0,'#58b060','C'],[16,28,'#f0b838','1'],[46,28,'#b868c8','2'],[30,56,'#f08848','3']].forEach(([a,b,c,s])=>{R(g,x+a,y-b-28,28,28,'#3c2838');R(g,x+a+1,y-b-27,26,26,c);R(g,x+a+1,y-b-27,26,3,'rgba(255,255,255,.45)');R(g,x+a+5,y-b-22,18,16,'#fff4e0');g.fillStyle=c;g.font='bold 15px monospace';g.fillText(s,x+a+9,y-b-9)})},
  orso(g,x,y){for(const[a,b,r,c]of[[8,-10,9,'#8c5830'],[34,-10,9,'#8c5830'],[21,-22,16,'#a87040'],[21,-20,9,'#d8a878'],[11,-54,6,'#8c5830'],[31,-54,6,'#8c5830'],[21,-44,13,'#a87040'],[21,-40,6,'#e0b888']])disc(g,x+a,y+b,r,c);R(g,x+15,y-48,3,4,'#201418');R(g,x+25,y-48,3,4,'#201418');R(g,x+19,y-43,5,3,'#201418');R(g,x+14,y-33,14,5,'#d84848')},
  dondolo(g,x,y){g.strokeStyle='#7c4c28';g.lineWidth=5;g.beginPath();g.arc(x+34,y-46,44,.75,2.4);g.stroke();R(g,x+14,y-46,42,16,'#e8d8c0');R(g,x+16,y-30,5,22,'#c8b098');R(g,x+48,y-30,5,22,'#c8b098');R(g,x+48,y-70,12,30,'#e8d8c0');R(g,x+50,y-76,24,13,'#e8d8c0');R(g,x+66,y-72,3,3,'#201418');R(g,x+44,y-74,6,26,'#c05838');R(g,x+26,y-50,18,8,'#d84848');R(g,x+8,y-48,7,20,'#c05838')},
  razzo(g,x,y){for(const[a,b,w,h,c]of[[0,-26,10,24,'#d84040'],[36,-26,10,24,'#d84040'],[10,-84,26,74,'#e8ecf4'],[10,-84,7,74,'#fff'],[14,-96,18,12,'#d84040'],[19,-104,8,8,'#d84040'],[14,-10,18,8,'#606878']])R(g,x+a,y+b,w,h,c);disc(g,x+23,y-62,8,'#305888');disc(g,x+22,y-64,5,'#90d8f8')},
  macchina(g,x,y){R(g,x,y-44,104,7,'#7c4c28');R(g,x,y-44,104,2,'#c08850');for(const a of[8,88]){R(g,x+a,y-37,5,37,'#383040');R(g,x+a-6,y-4,17,4,'#383040')}R(g,x+30,y-14,44,4,'#383040');R(g,x+22,y-54,64,10,'#282430');R(g,x+22,y-54,64,2,'#706880');R(g,x+68,y-80,16,28,'#282430');R(g,x+28,y-86,56,14,'#282430');R(g,x+28,y-86,56,2,'#706880');R(g,x+30,y-74,8,14,'#282430');R(g,x+33,y-60,2,8,'#d8dce8');disc(g,x+90,y-72,11,'#a87828');disc(g,x+90,y-72,7,'#f0c860');R(g,x+44,y-82,24,5,'#e0b040');R(g,x+4,y-50,30,7,'#e85878')},
  stoffe(g,x,y){R(g,x,y-104,70,4,'#7c4c28');R(g,x,y-54,70,4,'#7c4c28');for(const a of[0,66])R(g,x+a,y-108,4,108,'#7c4c28');for(const[Y,l]of[[-104,['#e85878','#f0b848','#58a0c8','#78b868']],[-54,['#b070c8','#f08850','#48a8a0','#e8d8c0']],[0,['#4870b8','#d84848','#f0d070','#90c070']]])l.forEach((c,i)=>{const X=x+7+i*15,h=30+(i*7+Y)%9;R(g,X,y+Y-h,12,h,c);R(g,X,y+Y-h,4,h,'rgba(255,255,255,.3)');R(g,X+4,y+Y-h-3,4,4,'#d8b888')})},
  manichino(g,x,y,d){R(g,x+15,y-40,4,36,'#7c4c28');R(g,x+5,y-5,24,5,'#7c4c28');R(g,x+5,y-92,24,30,d.c||'#d85888');R(g,x+8,y-64,18,8,'#5c3448');R(g,x+2,y-58,30,22,d.c||'#d85888');R(g,x+5,y-92,6,30,'rgba(255,255,255,.3)');R(g,x+13,y-100,8,9,'#e8d0b0');R(g,x+12,y-104,10,4,'#7c4c28');for(let i=0;i<3;i++)R(g,x+16,y-86+i*8,3,3,'#fff4e0');R(g,x+4,y-92,2,40,'#f0d050')},
  rocchetti(g,x,y){[[0,0,'#e85878'],[22,0,'#58a0c8'],[44,0,'#f0b848'],[11,30,'#78b868'],[33,30,'#b070c8']].forEach(([a,b,c])=>{R(g,x+a,y-b-28,20,5,'#c89860');R(g,x+a,y-b-5,20,5,'#a87840');R(g,x+a+3,y-b-23,14,18,c);for(let i=0;i<4;i++)R(g,x+a+3,y-b-20+i*4,14,1,'rgba(40,10,40,.3)');R(g,x+a+4,y-b-23,3,18,'rgba(255,255,255,.35)')})}};
// Tenda tesa fra il soppalco e il pavimento, con le pieghe a righe
function paintSlide(g,s){const n=Math.abs(s.x0-s.x1)*2,dir=Math.sign(s.x0-s.x1),[a,b]=s.c;for(let i=0;i<n;i+=2){const k=i/n,x=s.x1*2+dir*i,y=(s.y1+(s.y0-s.y1)*k)*2,w=Math.sin(k*Math.PI)*5,c=Math.floor(i/22)&1?a:b;R(g,x,y+w,2,20,'#2c1830');R(g,x,y+w,2,17,c);R(g,x,y+w,2,3,'rgba(255,255,255,.55)');R(g,x,y+w+11,2,6,'rgba(60,10,50,.22)')}
  R(g,s.x1*2-6,s.y1*2-6,12,12,'#7c4c28');disc(g,s.x1*2,s.y1*2,5,'#f0c860');R(g,s.x0*2-dir*4-5,s.y0*2-8,12,8,'#7c4c28')}

// ---------- PIATTAFORME ----------
const pal=(m,l)=>{for(const[a,c,w,h,f]of l){cx.fillStyle=f;cx.fillRect(m.x+a,m.y+c,w,h)}};
const SKIN={
  gemelli:{
    panni(m){const q=m.sq>0?m.sq--*.5:0;pal(m,[[-3,-9,4,25,'#7c4c28'],[-3,-9,1.5,25,'#b88048'],[m.w-1,-5,4,21,'#7c4c28'],[0,8,m.w,3,'#7c4c28']]);for(let i=0;i<5;i++){const X=5+i*9;for(let k=0;k<3;k++)pal(m,[[X+(k&1?2:0),8-k*2+q*.4,4,1,'#c8d0e0']])}pal(m,[[0,q-.5,m.w,7,'#28344c'],[1,q,m.w-2,5.5,'#4890d8'],[1,q,m.w-2,1.5,'#b8e0ff'],[2,q-3,12,4,'#fff8f0']]);for(let i=16;i<m.w-3;i+=8)pal(m,[[i,q+2,3,2,'#f8d850']])},
    treno(m){const w=m.w,b=l=>pal(m,l),go=m.wait<=0,f=m.dir>0?1:0,X=f?w-15:0;b([[0,0,w,6,'#28203c'],[1,0,w-2,4,'#e85040'],[1,0,w-2,1.5,'#ffa890'],[X,-1,15,8,'#28203c'],[X+1,-1,13,6,'#4878d0'],[f?w-3:-1,1,4,4,'#f8d850']]);
      for(const a of[6,w/2,w-8]){cx.fillStyle='#28203c';cx.beginPath();cx.arc(m.x+a+1,m.y+8,4,0,7);cx.fill();cx.fillStyle='#f0c040';cx.beginPath();cx.arc(m.x+a+1,m.y+8,2.4,0,7);cx.fill();const r=go?frame*.25*m.dir:0;cx.fillStyle='#28203c';cx.fillRect(m.x+a+.4+Math.cos(r)*1.6,m.y+7.4+Math.sin(r)*1.6,1.2,1.2)}
      if(go&&frame%14===0)sparkType(m.x+(f?w-5:5),m.y-2,'#fff',1,'dust')}},
  sarta:{lily(m){const x=m.x+m.w/2,y=m.y+4,c=['#48a8a0','#f0b040','#b070c8','#e87850'][Math.floor(m.x/48)%4];for(const[r,q,o]of[[17,'#2c1830',3],[16,'rgba(0,0,0,0)',0],[16,c,1.6],[16,c,0]]){cx.fillStyle=q;cx.beginPath();cx.ellipse(x,y+o,r,r*.28,0,0,7);cx.fill()}cx.strokeStyle='rgba(255,255,255,.6)';cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y-.4,12.5,3,0,0,7);cx.stroke();cx.fillStyle='#2c1830';for(const a of[-4,2])cx.fillRect(x+a,y-1.4,2.4,1.2),cx.fillRect(x+a,y+.6,2.4,1.2)}}};
// Il binario: traversine e piloni di mattoncini fra le due stazioni
function drawRail(m){const a=m.x0,b=m.x1+m.w,y=m.y0+12;cx.fillStyle='#28203c';cx.fillRect(a,y,b-a,3.5);cx.fillStyle='#b8c0d0';cx.fillRect(a,y,b-a,1.2);cx.fillStyle='#a06c38';for(let x=a+2;x<b-4;x+=9)cx.fillRect(x,y+2.5,5,2.5)}
// Puntaspilli: velluto rosso e capocchie colorate al posto dell'acqua
function drawPins(L,x,y){const X=x*T,Y=y*T,top=L.at(x,y-1)!=='~';cx.fillStyle=top?'#c83850':'#982840';cx.fillRect(X,Y+(top?13:0),16,top?3:16);if(!top)return;cx.fillStyle='#f07888';cx.fillRect(X,Y+13,16,1.5);for(let i=0;i<3;i++){const a=X+2+i*5.4,h=6+((x*7+i*5)%4);cx.fillStyle='#e8ecf4';cx.fillRect(a,Y+14-h,1,h);cx.fillStyle=['#f8d850','#58c8e8','#fff','#78d068'][(x+i)%4];cx.fillRect(a-1,Y+12-h,3,3)}}
