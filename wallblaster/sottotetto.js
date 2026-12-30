// ============================================================
// SOTTOTETTO E TERRAZZA — gli ultimi quattro livelli
// La mansarda (pareti di cartongesso), il monolocale (mobili a ribalta),
// la sala macchine (piatti a contrappeso) e il ponteggio (salita in verticale, all'inseguimento)
// ============================================================
Object.assign(LV_NAMES,{mansarda:'LA MANSARDA',monolocale:'IL MONOLOCALE',macchine:'LA SALA MACCHINE',ponteggio:'IL PONTEGGIO'});
Object.assign(STYLE,{
  mansarda:{w:['#e8c898','#c09060'],f:['#f0e0c0','#a85c38','#d89060'],s:['#90766c','#846a62'],p:'assi',k:'legno',amb:'#bcaca4'},
  monolocale:{w:['#b8e0d0','#88b8b0'],f:['#f8f8f0','#58908c','#a0d0c8'],s:['#7c8c8c','#708080'],p:'mattonelle',amb:'#acbcbc',liq:['rgba(120,190,240,.72)','rgba(50,110,190,.88)','#ffffff']},
  macchine:{w:['#a8b0b8','#7c8898'],f:['#d0d0c8','#c89020','#f0c850'],s:['#747880','#686c76'],p:'cemento',amb:'#a4a8b4',liq:['rgba(50,40,60,.88)','rgba(30,24,40,.95)','#a890c0']},
  ponteggio:{w:['#f0d0b0','#d8a890'],f:['#e8dcc8','#a05c40','#d08860'],s:['#a08878','#94806f'],amb:'#f0e4e0'}});
Object.assign(SONGS,{
  mansarda:[[294,349,440,0,392,349,294,0,330,392,494,440,392,330,294,0],165],
  monolocale:[[523,392,440,0,523,392,330,0,349,440,523,587,494,392,440,0],135],
  macchine:[[196,0,196,247,196,0,294,262,196,0,196,247,233,196,175,0],140],
  ponteggio:[[330,392,440,494,440,392,440,523,494,440,494,587,523,494,440,392],112]});

// ---------- PEZZI DI LIVELLO ----------
// Parete di cartongesso alta tre caselle sopra il pavimento y; z = stanza che nasconde (indice in L.stanze)
const parete=(L,x,y,z)=>{(L.pareti=L.pareti||[]).push({x,y,z,n:0,done:false,sc:0})};
const celle=p=>[1,2,3].map(k=>[p.x,p.y-k]);
const isParete=(L,x,y)=>!!L.pareti&&L.pareti.some(p=>!p.done&&p.x===x&&y<p.y&&y>=p.y-3);
function chiudiPareti(L){if(L.pareti)for(const p of L.pareti)for(const[x,y]of celle(p))L.g[y][x]='#';L.velo=(L.stanze||[]).map(()=>1)}
const nearParete=(L,h)=>{if(!L.pareti)return null;const c=h.x+h.w/2,f=h.y+h.h;return L.pareti.find(p=>!p.done&&Math.abs(p.x*T+8-c)<22&&f>p.y*T-20&&f<p.y*T+3)||null};
// Due colpi: al primo suona vuota e si crepa, al secondo viene giù. Non consuma martelli
function sfonda(L,p){p.n++;p.sc=10;const X=p.x*T+8,Y=p.y*T-24;if(p.n<2){AU.stomp();sparkType(X,Y,'#f4f0e8',6,'dust');floatText(X-10,Y-26,'TOC TOC!','#f8d048');return}
  p.done=true;for(const[x,y]of celle(p)){L.g[y][x]='.';sparkType(x*T+8,y*T+8,'#e8e4dc',7,'dust')}doShake(4);AU.stomp();AU.pwup();floatText(X-14,Y-26,'È VUOTO!','#58f070')}
// Mobile a ribalta: avverte, poi si richiude e lancia in alto chi ci sta sopra
const RIB_T=36,ribalta=(x,y,s)=>({kind:'ribalta',x:x*T,y:y*T,y0:y*T,w:48,s,t:0,off:0,warn:false});
function chiudiRibalta(m){if(m.off>0){m.off--;return}if(riding(m)||m.t>0){if(++m.t===1)AU.sel();if(m.t===16)AU.warn();
  if(m.t>=RIB_T){for(const h of heroes)if(h.ride===m){Object.assign(h,{vy:-7,onG:false,ride:null,coyote:0,jumping:false,actT:0,actRef:null});h.y-=2}m.t=0;m.off=70;AU.jump();sparkType(m.x+24,m.y,'#fff',7,'dust')}}m.warn=m.t>0}
// Coppia di piatti a contrappeso: chi ci sale scende, e l'altro sale della stessa misura
const BIL=14;
const bilico=(L,xa,ya,xb,yb)=>{const i=L.movers.length,f=(x,y,o)=>({kind:'bilico',x:x*T,y:y*T,y0:y*T,w:34,sink:0,...o});L.movers.push(f(xa,ya,{p:i+1,capo:1}),f(xb,yb,{p:i}))};
function pesa(L,m){const o=L.movers[m.p];if(m.capo){const d=(riding(m)?1:0)-(riding(o)?1:0);m.sink=d?Math.max(-BIL,Math.min(BIL,m.sink+d*.42)):Math.abs(m.sink)<.3?0:m.sink-Math.sign(m.sink)*.25;m.y=m.y0+m.sink}else m.y=m.y0-o.sink}
// Tetto a falde: pts = profilo [x,y] in caselle; sopra il profilo è tutto tetto, poi cielo
const falda=(L,x)=>{const p=L.falda;for(let i=1;i<p.length;i++)if(x<=p[i][0]){const[a,b]=p[i-1],[c,d]=p[i];return b+(d-b)*(x-a)/(c-a)}return p[p.length-1][1]};
function coperto(L,pts,lamiera){L.falda=pts;L.lamiera=lamiera;for(let x=0;x<L.w;x++){const y=Math.floor(Math.min(falda(L,x),falda(L,x+1)));L.box(x,0,1,Math.max(1,y))}}

Object.assign(LEVELS,{
mansarda(){const L=flat('mansarda',84,24,130),G=21;coperto(L,[[0,14],[12,8],[24,5],[44,9],[56,5],[66,9],[76,5],[84,9]]);
  L.signs.push({x:4,y:G,s:'QUESTO MURO SUONA\nVUOTO: DAGLI UN COLPO!'},{x:42.6,y:G,s:'QUI MANCANO DEI METRI:\nBUSSA AI MURI BIANCHI'},{x:65.6,y:G,s:'QUESTA STANZA\nSULLA PIANTA\nNON C\'È'});
  L.stanze=[[28,3,7,12],[26,17,8,4],[51,3,12,18],[64,3,19,18]];
  L.box(9,3,1,15);parete(L,9,G);
  L.box(12,19,3,1,'=').box(14,17,3,1,'=').box(17,15,24,2);
  L.box(27,3,1,9);parete(L,27,15,0);L.box(35,3,1,9);parete(L,35,15,0);parete(L,25,G,1);parete(L,34,G,1);
  L.box(45,19,2,2).box(47,17,8,4).box(55,19,2,2).box(50,3,1,11);parete(L,50,17,2);L.box(63,3,1,15);parete(L,63,G,2);L.pareti[L.pareti.length-1].z2=3;
  L.fix.push({t:'window',x:20,y:15},{t:'paint',x:31,y:15},{t:'fuse',x:61,y:G},{t:'pipe',x:70.6,y:G});L.folk.push({x:29.6,y:G,k:2},{x:75.4,y:G,k:0});
  L.foes.push({t:'rat',x:20,y:G,r:[16,23.6]},{t:'pigeon',x:44,y:13,r:3},{t:'cat',x:38,y:15,r:[37,40]});L.extra=[{t:'rat',x:12,y:G,r:[11,16]},{t:'rat',x:73,y:G,r:[69,77]},{t:'bat',x:22,y:11,r:3}];
  L.row(20,14,18,19,22,28,31,32).row(17,13).row(15,15).row(13,22,24,30,33,38).row(15,48,53).row(20,56,60,68,69,72,73).row(17,70,71,72);L.pups.push({x:27,y:20,t:'arancina'},{x:61,y:20,t:'cannolo'});
  L.flags.push({x:11.4,y:G},{x:41.6,y:G},{x:67.4,y:G});L.exit={x:80,y:G,wall:1};
  lamps(L,[5,14.5],[14,12],[21,10],[31,10],[38,11],[20,18.4],[30,18.4],[38,18.4],[44,13],[48.4,11.6],[57,11],[69,12],[77,11]);
  L.decor=[{t:'baule',x:1.4,y:G},{t:'boxes',x:5.8,y:G},{t:'abbaino',x:15,y:15},{t:'manichino',x:18,y:15,c:'#70a090'},{t:'baule',x:23,y:15},{t:'sedia',x:21.6,y:G},{t:'lettone',x:28.6,y:15},{t:'baule',x:26.6,y:G},{t:'sofa',x:30.4,y:G,c:'#5878a0'},{t:'sedia',x:36.6,y:15},{t:'boxes',x:36.4,y:G},{t:'baule',x:52,y:17},{t:'stove',x:58.6,y:G},{t:'abbaino',x:57,y:19},{t:'curtain',x:68,y:G,c:'#d87850'},{t:'lettone',x:72,y:G},{t:'shelfb',x:77.4,y:G},{t:'picture',x:73.6,y:G-2}];
  return L},
monolocale(){const L=flat('monolocale',82,24,120),G=21;coperto(L,[[0,14],[10,7],[20,6],[30,8],[38,5],[46,8],[56,3],[68,3],[82,12]]);
  L.signs.push({x:4,y:G,s:'MONOLOCALE DI PREGIO:\nTUTTO SI RICHIUDE'},{x:7.4,y:G,s:'SALI SUL LETTO E ASPETTA:\nTI LANCIA IN ALTO'});
  L.movers.push(ribalta(10,20,'letto'));L.box(14,14,9,1,'=').box(23,17,4,4).box(27,19,2,2);
  L.movers.push(ribalta(30.4,20,'letto'));L.box(34,G,8,2,'~').box(34,14,8,1,'=');
  L.movers.push(ribalta(47,20,'letto'));L.box(51,14,8,1,'=');L.movers.push(ribalta(55.6,13,'tavolo'));L.box(60,7,8,1,'=').box(68,7,1,14,'H');
  L.fix.push({t:'window',x:17,y:14},{t:'pipe',x:24.4,y:17},{t:'paint',x:62,y:G},{t:'fuse',x:62,y:7});L.folk.push({x:18.6,y:G,k:3},{x:65.4,y:7,k:1});
  L.foes.push({t:'robot',x:16,y:G,r:[14,22]},{t:'cat',x:58,y:G,r:[51,60]});L.extra=[{t:'rat',x:73,y:G,r:[70,76]},{t:'pigeon',x:37,y:10,r:3},{t:'rat',x:45,y:G,r:[43,46]}];
  L.row(17,11).row(14,11).row(12,15,16,19,20).row(20,15,16).row(16,31).row(13,31.6).row(12,35,37,39).row(17,48).row(14,48).row(12,52,54).row(8,56.6).row(5,61,64,66).row(20,55,56,64,65);L.pups.push({x:20.6,y:13,t:'coffee'},{x:66,y:20,t:'arancina'});
  L.flags.push({x:22.2,y:G},{x:43.4,y:G},{x:70.6,y:G});L.exit={x:77.6,y:G,wall:1};
  lamps(L,[5,14],[12,11],[19,9],[25,11],[32,11],[38,9],[45,12],[53,8],[56,16],[64,3.4],[64,13],[74,12]);
  L.decor=[{t:'fornello',x:1.4,y:G},{t:'valigie',x:5.6,y:G},{t:'abbaino',x:20.4,y:13},{t:'doccia',x:15.4,y:G},{t:'fornello',x:20.2,y:G},{t:'lavatrice',x:28.6,y:19,s:1},{t:'lavatrice',x:43,y:G},{t:'valigie',x:36,y:14},{t:'doccia',x:51.4,y:G},{t:'fornello',x:55.4,y:G},{t:'shelfb',x:64.6,y:G},{t:'abbaino',x:52,y:12},{t:'lavatrice',x:70.4,y:G},{t:'curtain',x:73.6,y:G,c:'#48a098'}];
  return L},
macchine(){const L=flat('macchine',92,24,130),G=21;coperto(L,[[0,13],[16,9],[32,11],[46,11],[60,7],[78,5],[92,7]],1);
  L.signs.push({x:4,y:G,s:'IL CONTRAPPESO:\nTU SCENDI,\nL\'ALTRO SALE'},{x:7,y:G,s:'QUANDO L\'ALTRO È SU,\nSALTACI SOPRA'},{x:29.4,y:G,s:'NON FERMARTI:\nSOTTO C\'È L\'OLIO'});
  bilico(L,9,19,12.8,18.75);L.box(16,17,8,4).box(24,19,2,2);
  L.box(32,G,13,2,'~');bilico(L,32.8,20,36,20);bilico(L,39.2,20,42.4,20);
  bilico(L,49,19,52.8,18.75);L.box(56,17,4,4).box(60,19,2,2);bilico(L,61.6,15,65.4,14.75);L.box(69,13,8,1,'=').box(77,13,1,8,'H');montacarichi(L,83,14,G,3);L.box(86,14,5,7);
  L.fix.push({t:'pipe',x:21.6,y:17},{t:'paint',x:67,y:G},{t:'window',x:71,y:13},{t:'fuse',x:80.4,y:G});L.folk.push({x:27.6,y:G,k:4},{x:74,y:13,k:2});
  L.haz.push({t:'steam',x:18.6,y:17,h:3},{t:'wire',x:58,y:17,h:2,ph:40});
  L.foes.push({t:'robot',x:72,y:G,r:[69,76]},{t:'bat',x:38,y:14,r:4});L.extra=[{t:'rat',x:28,y:G,r:[26.4,31]},{t:'rat',x:74,y:13,r:[72,76]},{t:'robot',x:47.6,y:G,r:[46,48.6]}];
  L.row(17,9.6,13.4).row(15,17,18,20).row(18,33.4,36.6,39.8,43).row(17,49.6,53.4).row(13,62.2,66).row(11,70,72,75).row(20,64,65,70,71,72).row(18,84).row(15,84);L.pups.push({x:25,y:18,t:'coffee'},{x:75.4,y:20,t:'arancina'});
  L.flags.push({x:31,y:G},{x:46,y:G},{x:78.8,y:G});L.exit={x:88.4,y:14,wall:1};
  lamps(L,[5,14],[14,12],[21,12],[28,14],[38,13],[47,14],[57,11],[65,10],[72,8],[72,16],[81,12],[88,9]);
  L.decor=[{t:'quadrone',x:1.4,y:G},{t:'argano',x:16,y:17},{t:'argano',x:45.6,y:G},{t:'quadrone',x:56.6,y:17},{t:'argano',x:70.4,y:G},{t:'fustini',x:64,y:G},{t:'cartello',x:25.6,y:G}];
  return L},
ponteggio(){const L=new GameMap('ponteggio','IL PONTEGGIO','ponteggio',24,58);L.par=120;const G=55;
  L.box(0,0,1,58).box(23,0,1,58).box(1,G,22,3);L.start=[3,G];
  L.signs.push({x:5.6,y:G,s:'STA SCAPPANDO SU\nPER IL PONTEGGIO!'},{x:7,y:37,s:'RIMBALZA\nSULLA TENDA'});
  L.box(8,51,15,1,'=').box(19,51,1,4,'H');L.box(4,49,3,1,'=').box(1,47,3,1,'=').box(5,45,14,1,'=');
  L.movers.push({kind:'lift',x:19.2*T,y:45*T,w:48,y0:37*T,y1:45*T,dir:-1,wait:40,on:true});L.box(1,37,18,1,'=');
  L.movers.push(letto(1,35.9));L.box(5,30,9,1,'=');bilico(L,14.8,28,18.6,27.75);L.box(20,26,3,1,'=').box(15,24,4,1,'=').box(10,22,4,1,'=').box(2,20,7,1,'=');
  L.box(7,14,1,6,'H').box(7,14,14,1,'=').box(20,8,1,6,'H').box(5,8,16,1,'=');
  L.fix.push({t:'window',x:9,y:45},{t:'pipe',x:13,y:37},{t:'fuse',x:3.4,y:20},{t:'paint',x:16,y:14});L.folk.push({x:14.4,y:45,k:3},{x:8,y:30,k:0});
  L.foes.push({t:'pigeon',x:12,y:48,r:4},{t:'cat',x:14,y:37,r:[9,17.4]},{t:'pigeon',x:12,y:17,r:4});L.extra=[{t:'pigeon',x:12,y:26,r:4},{t:'bat',x:12,y:33,r:4},{t:'cat',x:12,y:14,r:[9,18]}];
  L.row(49,10,12,14).row(47,5).row(45,2).row(43,7,12,17).row(41,20.4).row(35,10,11,16).row(33,2).row(31,2).row(28,6,11).row(26,15.4,19.2).row(22,16,17).row(20,11,12).row(17,7).row(12,10,12,14).row(6,12,14,16);L.pups.push({x:21,y:50,t:'coffee'},{x:11.4,y:29,t:'arancina'},{x:21,y:25,t:'cannolo'});
  L.flags.push({x:6.4,y:45},{x:12.6,y:30},{x:5.4,y:20});L.exit={x:7,y:8,wall:1};L.lights=[];
  L.fuga=[[15,51],[2.4,47],[16,45],[10,37],[11,30],[17,24],[6,20],[12,14],[7.4,8]];
  L.decor=[{t:'boxes',x:1.4,y:G},{t:'betoniera',x:9.6,y:G},{t:'sacchi',x:15,y:G},{t:'sacchi',x:16,y:45},{t:'secchio',x:6.6,y:37},{t:'sacchi',x:15.6,y:37},{t:'secchio',x:10,y:30},{t:'secchio',x:6.4,y:20},{t:'sacchi',x:9.4,y:14},{t:'secchio',x:18.6,y:14},{t:'antenna',x:18,y:8}];
  return L}});

// ---------- ARREDI ----------
Object.assign(DECOR2,{
  baule(g,x,y){R(g,x,y-40,74,40,'#4c2c1c');R(g,x+2,y-38,70,36,'#94582c');R(g,x+2,y-38,70,12,'#b87840');R(g,x+2,y-38,70,3,'#e0a868');for(const a of[10,56]){R(g,x+a,y-38,7,36,'#5c3420');R(g,x+a+1,y-38,2,36,'#c89050')}R(g,x+31,y-30,12,12,'#e8c050');R(g,x+35,y-26,4,5,'#4c2c1c')},
  sedia(g,x,y){for(const a of[2,26])R(g,x+a,y-24,5,24,'#7c4c28');R(g,x,y-30,34,7,'#a86c38');R(g,x,y-30,34,2,'#d8a058');R(g,x+26,y-66,6,38,'#7c4c28');R(g,x+24,y-64,3,30,'#a86c38')},
  abbaino(g,x,y){R(g,x,y-140,72,58,'#5c3420');R(g,x+4,y-136,64,50,'#8cc8f0');dither(g,x+4,y-136,64,50,'#6878c8','#f8b890');R(g,x+34,y-136,4,50,'#e8dcc8');R(g,x+4,y-112,64,3,'#e8dcc8');R(g,x-4,y-84,80,6,'#b87840');R(g,x-4,y-84,80,2,'#e8b070');g.fillStyle='rgba(255,220,170,.12)';g.beginPath();g.moveTo(x+4,y-86);g.lineTo(x+68,y-86);g.lineTo(x+130,y);g.lineTo(x+30,y);g.fill()},
  lettone(g,x,y){R(g,x,y-62,10,62,'#5c3420');R(g,x,y-62,3,62,'#a86c38');R(g,x+10,y-32,118,24,'#48808c');R(g,x+10,y-32,118,5,'#88c8d0');for(let i=0;i<6;i++)R(g,x+46+i*14,y-24,6,6,'#f8e0a0');R(g,x+12,y-44,32,14,'#fff8f0');R(g,x+126,y-42,8,42,'#5c3420');R(g,x+10,y-8,118,5,'#5c3420')},
  fornello(g,x,y){R(g,x,y-52,84,52,'#506068');R(g,x+2,y-50,38,48,'#d8e4e0');R(g,x+42,y-50,40,48,'#c0d0cc');R(g,x+5,y-34,32,26,'#283038');R(g,x+8,y-31,26,18,'#5c3828');R(g,x-2,y-57,88,6,'#8c98a0');R(g,x-2,y-57,88,2,'#e8f0f0');R(g,x+8,y-68,24,11,'#c84838');R(g,x+6,y-70,28,4,'#e87060');R(g,x+52,y-54,24,4,'#405058');R(g,x+62,y-74,4,18,'#a0b0b8');R(g,x+54,y-74,12,4,'#a0b0b8');R(g,x+60,y-30,4,10,'#607078');R(g,x+44,y-128,40,38,'#7c8c8c');R(g,x+46,y-126,36,34,'#e0ece8');R(g,x+62,y-126,2,34,'#98a8a8')},
  doccia(g,x,y){R(g,x,y-8,66,8,'#e8f4f4');R(g,x,y-132,5,126,'#90a0a8');R(g,x+61,y-132,5,126,'#90a0a8');R(g,x,y-134,66,5,'#c8d4d8');R(g,x+5,y-128,56,120,'rgba(190,235,245,.4)');for(let i=0;i<4;i++)R(g,x+12+i*13,y-128,3,120,'rgba(255,255,255,.3)');R(g,x+26,y-128,4,14,'#788890');R(g,x+18,y-116,20,5,'#a8b8c0');for(let i=0;i<5;i++)for(let k=0;k<5;k++)R(g,x+17+i*5,y-106+k*18+i%2*6,2,7,'rgba(120,200,240,.8)')},
  lavatrice(g,x,y){R(g,x,y-52,48,52,'#506068');R(g,x+2,y-50,44,48,'#f0f4f4');R(g,x+2,y-50,44,10,'#c8d4d8');R(g,x+6,y-47,14,4,'#58a0d8');disc(g,x+38,y-45,3,'#e85040');disc(g,x+24,y-21,16,'#8898a0');disc(g,x+24,y-21,13,'#4888c0');disc(g,x+20,y-25,6,'#c0e8ff');for(const[a,b,r]of[[4,-58,6],[14,-62,8],[26,-59,6],[36,-56,5]])disc(g,x+a,y+b,r,'rgba(255,255,255,.85)')},
  valigie(g,x,y){for(const[a,b,w,h,c,d]of[[0,0,62,30,'#a84838','#d87860'],[6,30,50,24,'#487898','#88b8d0'],[12,54,38,18,'#c89838','#f0d078']]){R(g,x+a,y-b-h,w,h,'#302028');R(g,x+a+1,y-b-h+1,w-2,h-2,c);R(g,x+a+1,y-b-h+1,w-2,3,d);R(g,x+a+w/2-6,y-b-h-3,12,4,'#302028');for(const q of[8,w-12])R(g,x+a+q,y-b-h+1,4,h-2,'rgba(40,20,30,.35)')}},
  argano(g,x,y){R(g,x,y-12,120,12,'#383c48');R(g,x,y-12,120,3,'#8890a0');R(g,x+62,y-58,50,46,'#28482c');R(g,x+64,y-56,46,42,'#4c8850');for(let i=0;i<6;i++)R(g,x+68+i*7,y-54,3,38,'#2c5c34');R(g,x+64,y-56,46,4,'#90c890');disc(g,x+32,y-46,32,'#282c38');disc(g,x+32,y-46,28,'#c89020');disc(g,x+32,y-46,23,'#383c48');for(let i=0;i<5;i++){const a=i*1.257;for(let k=6;k<24;k+=2)R(g,x+30+Math.cos(a)*k,y-48+Math.sin(a)*k,5,5,'#a0a8b4')}disc(g,x+32,y-46,8,'#f0c850');for(const a of[5,55])R(g,x+a,y-160,3,112,'#282c38')},
  quadrone(g,x,y){R(g,x,y-128,62,112,'#383c48');R(g,x+3,y-125,56,106,'#a0a8a8');R(g,x+3,y-125,56,4,'#e0e8e8');R(g,x+30,y-121,2,102,'#687070');for(let j=0;j<3;j++)for(let i=0;i<2;i++){const X=x+9+i*28,Y=y-116+j*20;R(g,X,Y,14,14,'#283038');R(g,X+2,Y+2,10,10,['#58d068','#f0c040','#e85040'][(i+j)%3])}g.fillStyle='#f8d048';g.beginPath();g.moveTo(x+16,y-32);g.lineTo(x+46,y-32);g.lineTo(x+31,y-54);g.fill();R(g,x+29,y-48,4,9,'#282028');R(g,x+29,y-37,4,3,'#282028')},
  fustini(g,x,y){for(const[a,c]of[[0,'#c84838'],[34,'#4878a0']]){R(g,x+a,y-46,30,46,'#282430');R(g,x+a+1,y-45,28,44,c);R(g,x+a+3,y-45,5,44,'rgba(255,255,255,.35)');for(const b of[-34,-16])R(g,x+a,y+b,30,3,'#282430')}},
  cartello(g,x,y){R(g,x,y-118,80,30,'#282430');R(g,x+2,y-116,76,26,'#f8d048');g.fillStyle='#282430';g.font='bold 13px monospace';g.fillText('GUASTO',x+15,y-104);g.font='bold 9px monospace';g.fillText('DAL 2016',x+17,y-93)},
  betoniera(g,x,y){R(g,x+10,y-20,54,5,'#383c48');for(const a of[14,52])disc(g,x+a+4,y-8,8,'#282430');disc(g,x+38,y-46,26,'#a85820');disc(g,x+38,y-46,24,'#f08838');for(let i=0;i<3;i++)R(g,x+22+i*12,y-66,4,38,'#c06028');R(g,x+56,y-66,14,24,'#5c3828');R(g,x+22,y-62,10,6,'#ffc080')},
  sacchi(g,x,y){for(const[a,b]of[[0,0],[34,0],[17,16]]){R(g,x+a,y-b-16,34,16,'#786858');R(g,x+a+1,y-b-15,32,14,'#c8b8a0');R(g,x+a+1,y-b-15,32,3,'#f0e4d0');R(g,x+a+11,y-b-10,12,5,'#4878a0')}},
  secchio(g,x,y){R(g,x+2,y-22,20,22,'#383c48');R(g,x+4,y-20,16,19,'#8890a0');R(g,x+4,y-20,4,19,'#d0d8e0');R(g,x,y-25,24,4,'#383c48');R(g,x+16,y-40,4,18,'#a86c38')}});

// ---------- TETTO E FACCIATA (dipinti sullo sfondo, scala doppia) ----------
function paintFalde(L,g){const r=seeded(L.w*3),W2=L.w*32;for(let x=0;x<W2;x+=2){const y=Math.round(falda(L,x/32)*16)*2;for(let j=0;j<y-34;j+=8)R(g,x,j,2,8,`rgb(${Math.round(76+j*.42)},${Math.round(60+j*.22)},${Math.round(130+j*.06)})`);
    if(L.lamiera){R(g,x,y-34,2,20,(x>>3)&1?'#8c98a4':'#b0bcc8');R(g,x,y-34,2,3,'#e0e8f0')}else{const k=(x>>1)%8;for(let j=0;j<3;j++){const q=(k+j*4)%8;R(g,x,y-36+j*8,2,8,['#e08858','#d07848','#c86c40','#b85c38','#a85030','#984828','#8c4024','#c06840'][q]);R(g,x,y-30+j*8,2,2,'#783820')}}
    R(g,x,y-13,2,13,L.lamiera?'#505868':'#7c4c2c');R(g,x,y-13,2,2,L.lamiera?'#a0a8b8':'#c08850');R(g,x,y-2,2,2,'#2c1c28');R(g,x,y,2,7,'rgba(28,14,44,.4)')}
  for(let i=0;i<L.w/3;i++){const x=r()*W2,y=r()*falda(L,x/32)*20;R(g,x,y,2,2,'#fff4d0')}
  // travi, capriate, comignoli e antenne
  for(let x=6;x<L.w-3;x+=9){const X=x*32,y=falda(L,x)*32;for(const d of[-1,1])for(let k=0;k<26;k++){const Y=falda(L,x+d*k*.055)*32;R(g,X+d*k*1.76-2,Math.max(Y,y+44-k*1.6),6,5,L.lamiera?'#505868':'#7c4c2c')}R(g,X-2,y,6,48,L.lamiera?'#505868':'#7c4c2c');
    if(y>150&&!L.lamiera){if(x&1){R(g,X,y-84,30,54,'#8c4a34');R(g,X,y-84,8,54,'#b86c48');R(g,X-4,y-90,38,8,'#d89070')}else{R(g,X,y-120,4,88,'#302840');for(let i=0;i<4;i++)R(g,X-18+i*3,y-116+i*12,40-i*6,3,'#302840')}}}}
// Il palazzo visto da fuori, con tubi, tavole di calpestio e rete verde
function paintPonteggio(L,g){const W2=L.w*32,H2=L.h*32,r=seeded(17);dither(g,0,0,W2,H2,'#5c50a0','#f8b080');for(let i=0;i<16;i++){const x=r()*W2,y=40+r()*420,w=50+r()*90;R(g,x,y,w,6,'rgba(255,214,180,.6)');R(g,x+12,y-5,w*.5,5,'rgba(255,236,214,.6)')}
  const top=10*32;dither(g,0,top,W2,H2-top,'#f4d8b8','#d8a088');for(let i=0;i<500;i++)R(g,r()*W2,top+r()*(H2-top),3+r()*5,1,r()<.5?'rgba(255,250,230,.3)':'rgba(120,60,50,.16)');
  R(g,0,top-14,W2,18,'#8c5040');R(g,0,top-14,W2,5,'#e8a080');for(let i=0;i<W2;i+=22)R(g,i,top+4,12,8,'#e8d8c0');
  for(let f=0;f<6;f++){const y=top+70+f*248;R(g,0,y+176,W2,12,'#ecdcc4');R(g,0,y+176,W2,3,'#fffaf0');R(g,0,y+186,W2,4,'rgba(80,40,60,.3)');for(let i=0;i<4;i++){const x=70+i*178,k=(i*3+f*5)%4;R(g,x-10,y-10,100,130,'#ecdcc4');R(g,x-10,y-10,100,3,'#fffaf0');R(g,x-14,y+116,108,9,'#c8b098');R(g,x,y,80,114,'#40506c');if(k===0){dither(g,x+2,y+2,76,110,'#88b8d8','#5880a8');R(g,x+38,y,4,114,'#e8dcc8');R(g,x,y+50,80,4,'#e8dcc8')}else for(const a of[0,41]){R(g,x+a,y,39,114,'#286048');for(let j=5;j<110;j+=8)R(g,x+a+4,y+j,31,4,'#488c68')}
      if(k===2){R(g,x+92,y+30,26,22,'#c8c8d0');R(g,x+96,y+34,18,12,'#80889c')}if(r()<.4)brickPatch(g,x+94,y+110,40,30,r)}}
  for(const x of[1,8,15,22]){R(g,x*32+10,top-120,9,H2-top+120,'#404858');R(g,x*32+11,top-120,3,H2-top+120,'#c0c8d8')}
  for(let y=14;y<54;y+=8)for(const[a,b]of[[1,8],[15,22]])for(let k=0;k<112;k++)R(g,(a+(b-a)*k/112)*32+12,(y+(y/8&1?k:112-k)*8/112)*32,5,5,k%3?'#687084':'#a0a8bc');
  for(const[x,y,w,h]of[[8,38,7,6],[15,15,7,8],[1,22,7,7],[8,52,7,3]]){R(g,x*32+16,y*32,w*32,h*32,'rgba(40,150,90,.2)');for(let i=0;i<w*32;i+=8)R(g,x*32+16+i,y*32,1,h*32,'rgba(30,110,70,.4)');for(let j=0;j<h*32;j+=8)R(g,x*32+16,y*32+j,w*32,1,'rgba(30,110,70,.4)')}
  paintDecor(g,L)}

// ---------- DISEGNO IN GIOCO ----------
function drawPareti(L){if(!L.pareti)return;const b=(x,y,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x,y,w,h)};
  for(const p of L.pareti){const X=p.x*T+(p.sc>0?(--p.sc&2)-1:0),Y=(p.y-3)*T;if(p.done){if(L.g[p.y-1][p.x]==='#')for(const[x,y]of celle(p))L.g[y][x]='.'; // l'ospite in rete apre il varco quando arriva la notizia
      b(X-3,p.y*T-3,8,3,'#d8d4cc');b(X+8,p.y*T-4,10,4,'#f0ece4');b(X+1,Y,14,2,'#c8c4bc');b(X+3,Y+2,4,3,'#e8e4dc');b(X+11,Y+2,3,5,'#e8e4dc');continue}
    b(X-1,Y,18,48,'#4c4458');b(X,Y,16,48,'#dcd8d0');b(X,Y,5,48,'#f8f4ec');b(X+13,Y,3,48,'#b0aca8');b(X+7.5,Y,1.5,48,'#c0bcb8');b(X,Y+23,16,1.5,'#c0bcb8');for(let i=4;i<48;i+=8)for(const a of[2,12])b(X+a,Y+i,1.5,1.5,'#8c8890');
    if(p.n){for(const[a,c,w,h]of[[7,14,2,6],[9,19,2,5],[5,20,3,2],[10,24,2,7],[6,30,5,2],[4,32,2,6]])b(X+a,Y+c,w,h,'#382c40')}else if(blinkOn()&&Math.abs(P.x-X)<70){b(X+4,Y+18,8,9,'#c84828');ptxt('!',X+6,Y+19,'#fff',{sh:null})}}}
// Le stanze nascoste restano coperte finché non cade una delle loro pareti (la copertura segue il tetto, si dipinge una volta)
function coperta(L,i){const C=L.coperte=L.coperte||[];if(C[i])return C[i];const[x,y,w,h]=L.stanze[i],c=mk(w*16,h*16),g=c.g;for(let q=0;q<w*16;q++){const t=Math.max(0,Math.round((falda(L,x+q/16)-y)*16));R(g,q,t,1,h*16-t,'#5c4c50');for(let j=t;j<h*16;j++)if((q%8>0)&&(j%8>0)&&((q>>3)+(j>>3)&1))R(g,q,j,1,1,'#6c5a5c')}return C[i]=c}
function drawVelo(L){if(!L.stanze)return;L.stanze.forEach(([x,y,w,h],i)=>{if(L.velo[i]>0&&L.pareti.some(p=>p.done&&(p.z===i||p.z2===i)))L.velo[i]=Math.max(0,L.velo[i]-.04);const a=L.velo[i];if(a<=0||x*T>cam.x+W||(x+w)*T<cam.x)return;cx.globalAlpha=a;cx.drawImage(coperta(L,i),x*T,y*T,w*T,h*T);cx.globalAlpha=1})}
SKIN.monolocale={ribalta(m){const k=m.off>0?Math.min(1,(70-m.off)/5,m.off/14):0,sh=m.warn&&m.t>14?(frame&2)-1:0,c=m.s==='tavolo'?['#94582c','#d8a058','#f0d0a0']:['#4878c0','#88b8f0','#fff8f0'];
  // l'armadio in cui rientra
  pal(m,[[-9,-36,8,44,'#4c3430'],[-8,-35,6,42,'#a87450'],[-8,-35,2,42,'#d8a880']]);
  if(k>.5){pal(m,[[-1,-46,7,48,'#302838'],[0,-45,5,46,c[0]],[0,-45,1.5,46,c[1]]]);return}
  pal(m,[[-1,-.5+sh,m.w+2,8,'#302838'],[0,sh,m.w,6,c[0]],[0,sh,m.w,2,c[1]]]);if(m.s!=='tavolo')pal(m,[[3,sh-3,12,4,c[2]],[18,sh+2,m.w-20,1.5,'#f8d048']]);pal(m,[[m.w-5,7,3,Math.max(1,m.y0+16-m.y-7),'#5c4c58']]);
  if(m.t>0)for(let i=0;i<3;i++)if(m.t>i*10)pal(m,[[14+i*8,-16,5,5,'#140c1c'],[15+i*8,-15,3,3,'#f86038']])}};
SKIN.macchine=SKIN.ponteggio={bilico(m){const o=world.movers[m.p],top=Math.min(m.y0,o.y0)-84,a=m.x+m.w/2,b=o.x+o.w/2,f=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
  f(a-1,top,2,m.y-top-22,'#282430');f(a-.5,top,.8,m.y-top-22,'#a8a0b0');if(m.capo){f(Math.min(a,b)-1,top-9,Math.abs(b-a)+2,2,'#282430');for(const x of[a,b]){cx.fillStyle='#282430';cx.beginPath();cx.arc(x,top-2,7,0,7);cx.fill();cx.fillStyle='#e0a830';cx.beginPath();cx.arc(x,top-2,5.5,0,7);cx.fill();const q=m.sink*.18;f(x-1+Math.cos(q)*3,top-3+Math.sin(q)*3,2,2,'#5c3c10');f(x-1-Math.cos(q)*3,top-3-Math.sin(q)*3,2,2,'#5c3c10')}}
  cx.strokeStyle='#282430';cx.lineWidth=1.5;cx.beginPath();cx.moveTo(m.x+2,m.y);cx.lineTo(a,m.y-22);cx.lineTo(m.x+m.w-2,m.y);cx.stroke();
  pal(m,[[-1,-.5,m.w+2,9,'#282430'],[0,0,m.w,7,'#c88820'],[0,0,m.w,2,'#ffe080']]);for(let i=2;i<m.w-3;i+=8)pal(m,[[i,3,4,3,'#282430']]);const g=m.y>m.y0+3?'#f86038':m.y<m.y0-3?'#58f070':'#fff4c0';pal(m,[[m.w/2-2,3,4,3,g]])}};
// Il fuggitivo: sempre un paio di ripiani più in su, solo da guardare; perde carte per strada
function drawFuga(L){if(!L.fuga)return;const F=L.fuga,hy=Math.min(...heroes.map(h=>h.y+h.h));let s=L.fugaS;if(!s)s=L.fugaS={k:0,x:F[0][0]*T,y:F[0][1]*T,run:false,f:1};
  while(s.k<F.length-1&&F[s.k][1]*T>hy-66)s.k++;const[tx,ty]=F[s.k].map(q=>q*T),dx=tx-s.x,dy=ty-s.y,d=Math.hypot(dx,dy);s.run=d>2;if(s.run){const v=Math.min(d,1.9+d*.012);s.x+=dx/d*v;s.y+=dy/d*v;if(Math.abs(dx)>1)s.f=Math.sign(dx);if(frame%10===0)sparkType(s.x,s.y-14,'#fff8e8',1,'paint')}else s.f=-1;
  if(s.k===F.length-1&&!s.run){s.via=(s.via||0)+1;if(s.via>50)return}
  if(s.y<cam.y-10||s.y>cam.y+viewH()+40)return;blit(BSPR.b_general[s.run?'run':'idle'][Math.floor(frame/(s.run?4:14))%BSPR.b_general[s.run?'run':'idle'].length],s.x,s.y+1,s.f<0);
  if(!s.run&&s.k<F.length-1&&frame%200<90&&!bubble)say(['NON MI PRENDI!','HO UN IMPEGNO!','È TUTTO IN REGOLA!'][s.k%3],Math.max(cam.x+50,Math.min(cam.x+W-50,s.x)),s.y-42)}
