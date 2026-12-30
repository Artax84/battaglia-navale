// ============================================================
// GLI ALTRI APPARTAMENTI — un meccanismo ciascuno, spiegato da un cartello prima di servire
// Primo piano: i gemelli (letti a molla e trenino), la sarta (tende da scivolare e bottoni)
// Secondo piano: il congelato (ghiaccio e ghiaccioli), l'inventore (ogni quadro accende il suo ascensore)
// Terzo piano: l'orologiaio (pendoli, lancette e ingranaggi), la casa stregata (mobili che spariscono e tornano)
// ============================================================
Object.assign(LV_NAMES,{gemelli:'I GEMELLI',sarta:'LA SARTA',congelato:'IL CONGELATO',inventore:'L\'INVENTORE',orologiaio:'L\'OROLOGIAIO',stregata:'LA CASA STREGATA'});
Object.assign(STYLE,{
  gemelli:{w:['#a8d8f0','#88b0e0'],f:['#f8f0d8','#e87858','#f8b060'],s:['#8088b0','#747ca4'],p:'stelline',k:'legno',amb:'#b4b8d4'},
  sarta:{w:['#f0c8d0','#d098b0'],f:['#f8e8e0','#a04870','#d880a0'],s:['#94788c','#886c80'],p:'cuciture',k:'legno',amb:'#bca8b8',liq:['#b83048','#8c2038','#ffb8a8']},
  congelato:{w:['#c8e4f0','#90b8d4'],f:['#f0f8ff','#5890b8','#a0d0e8'],s:['#7c90a8','#70849c'],p:'brina',amb:'#a8c0d8',liq:['rgba(90,170,220,.7)','rgba(40,100,170,.88)','#f0ffff']},
  inventore:{w:['#d8c890','#a88c58'],f:['#e8dcc0','#486068','#88a0a0'],s:['#7c7c80','#707074'],p:'formule',k:'legno',amb:'#b4aa9c',liq:['rgba(110,210,70,.72)','rgba(50,130,50,.9)','#e0ffa0']},
  orologiaio:{w:['#a8d0b8','#6c9c88'],f:['#f0e4c8','#7c4c38','#c89058'],s:['#807868','#746c5c'],p:'ore',k:'legno',amb:'#b0b4a4',liq:['rgba(200,130,30,.75)','rgba(130,70,20,.92)','#ffe090']},
  stregata:{w:['#c8a8e0','#8868b8'],f:['#e8dcf0','#584080','#a080c8'],s:['#746890','#685c84'],p:'damasco',k:'legno',amb:'#a89cc4'}});
Object.assign(SONGS,{
  gemelli:[[523,0,659,587,523,0,440,494,523,0,392,440,349,392,330,0],140],
  sarta:[[330,392,494,440,392,0,370,392,440,494,392,330,294,330,247,0],175],
  congelato:[[659,0,587,523,494,0,523,587,440,0,494,392,440,0,392,0],195],
  inventore:[[262,330,392,0,294,370,440,0,330,415,494,440,392,330,294,247],130],
  orologiaio:[[392,0,330,0,392,440,349,0,330,0,294,0,330,349,262,0],150],
  stregata:[[330,0,311,330,392,0,247,0,294,311,330,0,220,247,262,0],185]});
LOW.push('gemelli','sarta','congelato','inventore','orologiaio','stregata');

// Un trenino fa la spola fra due stazioni: xa = binario di partenza, xb = arrivo (in caselle)
const treno=(xa,xb,y)=>({kind:'treno',x:xa*T,x0:xa*T,x1:xb*T,y:y*T,y0:y*T,w:56,dir:1,wait:110});
const letto=(x,y)=>({kind:'panni',x:x*T,y:y*T,y0:y*T,w:48});
const bottone=(x,y)=>({kind:'lily',x:x*T,y:y*T,y0:y*T-1,w:32,giu:.11});
// Ascensore collegato al quadro numero f: sta fermo finché quel quadro è rotto
const montacarichi=(L,x,su,giu,f)=>{L.box(x,giu,3,1,'.').box(x,giu+1,3,2);L.movers.push({kind:'lift',x:x*T,y:giu*T,w:48,y0:su*T,y1:giu*T,dir:-1,wait:40,on:f===undefined,f})};
// Mobile stregato della stanza z, di tipo s; lancetta del gruppo ph
const mobile=(x,y,z,s)=>({kind:'mobile',x:x*T,y:y*T,y0:y*T,w:34,z,s});
const lancetta=(x,y,ph)=>({kind:'beat',x:x*T,y:y*T,y0:y*T,w:34,ph,dir:1,wait:BEAT});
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
  return L},
congelato(){const L=flat('congelato',80,24,120),G=21,Z=(x,ph)=>L.haz.push({t:'ghiaccio',x,y:G,h:7,ph});L.slip=1;
  L.signs.push({x:4,y:G,s:'QUI SI SCIVOLA:\nFRENA IN ANTICIPO'},{x:8.4,y:G,s:'SE IL GHIACCIOLO TREMA,\nASPETTA CHE CADA'},{x:42.4,y:G,s:'IL CONDIZIONATORE!\nRIPARA IL SUO QUADRO'});
  Z(11.6,0);L.box(15,19,3,2).box(18,17,4,4).box(22,19,2,2);Z(26.4,60);Z(29.6,165);
  L.box(34,G,7,2,'~').box(44,13,1,8,'H').box(45,13,12,1,'=').box(59,G,7,2,'~');for(const x of[34.7,38,59.7,63])L.movers.push(bottone(x,G));Z(69.4,30);
  L.box(72,19,2,2).box(74,17,5,4);
  L.fix.push({t:'pipe',x:19.6,y:17},{t:'fuse',x:52,y:13},{t:'window',x:50,y:G},{t:'paint',x:67,y:G});L.folk.push({x:32,y:G,k:2},{x:55,y:13,k:3});
  L.foes.push({t:'rat',x:49,y:13,r:[46,51]},{t:'cat',x:54,y:G,r:[46,57]});L.extra=[{t:'rat',x:28,y:G,r:[24.4,32]},{t:'pigeon',x:37,y:15,r:4},{t:'bat',x:62,y:15,r:4}];
  L.row(20,6,13,25,28).row(17,16).row(15,19,20,21).row(17,35.4,38.7,60.4,63.7).row(11,47,48,49,50).row(20,46,47,53).row(17,72,73);L.pups.push({x:23,y:18,t:'coffee'},{x:57,y:20,t:'cannolo'});
  L.flags.push({x:24.6,y:G},{x:43.2,y:G},{x:66.4,y:G});L.exit={x:76.6,y:17,wall:1};
  lamps(L,[5,14],[14,12],[21,11],[33,14],[43,10],[50,7],[50,16],[62,14],[74,12]);
  L.decor=[{t:'stufa',x:1.6,y:G},{t:'curtain',x:5.6,y:G,c:'#80b8e0'},{t:'pinguini',x:12.8,y:G},{t:'fridge',x:24.6,y:G},{t:'pupazzo',x:30.2,y:G},{t:'condiz',x:46,y:13},{t:'sofa',x:52.6,y:G,c:'#4880b0'},{t:'stufa',x:46.6,y:G},{t:'condiz',x:69,y:G},{t:'pinguini',x:70.4,y:G},{t:'curtain',x:74.4,y:17,c:'#80b8e0'}];
  return L},
inventore(){const L=flat('inventore',84,24,130),G=21;
  L.signs.push({x:4,y:G,s:'OGNI QUADRO ACCENDE\nIL SUO MONTACARICHI'},{x:30.6,y:G,s:'LA CALAMITA TI REGGE:\nSALTACI E DONDOLA'});
  montacarichi(L,13,13,G,0);L.box(16,13,6,8).box(22,13,1,8,'H');
  L.box(34,G,10,2,'~');for(const x of[34.8,40.6])L.movers.push(bottone(x,G));L.swings.push({x:39*T,y:11*T,len:118,amp:.62,sp:.026,k:'calamita'});
  montacarichi(L,51,12,G,1);L.box(54,12,9,1,'=').box(63,14,3,7).box(66,14,1,8,'H');
  montacarichi(L,73,13,G,2);L.box(76,13,7,8);
  L.fix.push({t:'fuse',x:8,y:G},{t:'fuse',x:47,y:G},{t:'fuse',x:70,y:G},{t:'window',x:57.6,y:12});L.folk.push({x:26,y:G,k:1},{x:60.8,y:12,k:4});
  L.foes.push({t:'robot',x:27,y:G,r:[24,32]},{t:'robot',x:57,y:G,r:[55,60]});L.extra=[{t:'rat',x:19,y:13,r:[17,21]},{t:'bat',x:39,y:14,r:4},{t:'robot',x:69,y:G,r:[67.6,72]}];
  L.row(20,10,11,24,28,29).row(17,14).row(14,14).row(11,17,18,19,20).row(17,36,38,40,42).row(18,52).row(15,52).row(10,55,56,59).row(20,56,57,60,61).row(17,74).row(11,77,78);L.pups.push({x:20,y:12,t:'arancina'},{x:62,y:20,t:'hammer'});
  L.flags.push({x:23.6,y:G},{x:45,y:G},{x:67.6,y:G});L.exit={x:80.4,y:13,wall:1};
  lamps(L,[5,13],[11,11],[19,8],[27,13],[39,9],[48,11],[58,7],[58,16],[70,11],[79,8]);
  L.decor=[{t:'lavagna',x:1.4,y:G},{t:'bobina',x:10,y:G},{t:'shelfb',x:18.4,y:13},{t:'banco',x:23.8,y:G},{t:'bobina',x:44.4,y:G},{t:'lavagna',x:48.2,y:G},{t:'automa',x:55.4,y:12},{t:'banco',x:55.4,y:G},{t:'automa',x:60,y:G},{t:'bobina',x:68.4,y:G},{t:'lavagna',x:76.6,y:13}];
  return L},
orologiaio(){const L=flat('orologiaio',92,24,130),G=21;
  L.signs.push({x:4,y:G,s:'LANCETTE A TEMPO:\nTIC ROSSA, TAC BLU'},{x:27,y:G,s:'AFFERRA IL PENDOLO\nE LASCIATI PORTARE'},{x:44.4,y:G,s:'L\'INGRANAGGIO SALE\nE SCENDE DA SOLO'});
  L.movers.push(lancetta(9,19,1),lancetta(12.4,17,-1));L.box(16,15,8,1,'=');
  const pozza=x=>{L.box(x,G,10,2,'~');for(const q of[.8,6.6])L.movers.push(bottone(x+q,G));L.swings.push({x:(x+5)*T,y:11*T,len:118,amp:.62,sp:.026,k:'pendolo'})};pozza(30);
  montacarichi(L,48,14,G);L.box(51,14,5,7);montacarichi(L,56,8,14);L.box(56,15,3,6).box(59,8,7,1,'=').box(66,8,1,13,'H');
  pozza(71);L.box(84,19,2,2).box(86,17,5,4);
  L.fix.push({t:'window',x:18.6,y:15},{t:'pipe',x:42.4,y:G},{t:'fuse',x:61.4,y:8},{t:'paint',x:69,y:G});L.folk.push({x:21.4,y:15,k:1},{x:63.6,y:8,k:0});
  L.foes.push({t:'robot',x:22,y:G,r:[17,25.4]},{t:'rat',x:53,y:14,r:[52,55]});L.extra=[{t:'pigeon',x:35,y:14,r:4},{t:'rat',x:62,y:G,r:[60,65]},{t:'bat',x:76,y:14,r:4}];
  L.row(17,9.5).row(15,13).row(13,17,20,23).row(20,18,19,24).row(17,32,34,36,38).row(18,49).row(16,49).row(12,53).row(11,57).row(6,60,62,65).row(20,61,62,63).row(17,73,75,77,79).row(15,87);L.pups.push({x:23,y:14,t:'coffee'},{x:64,y:20,t:'arancina'});
  L.flags.push({x:28.6,y:G},{x:46,y:G},{x:68,y:G});L.exit={x:88.4,y:17,wall:1};
  lamps(L,[5,13],[13,11],[20,9],[27,13],[35,9],[46,12],[53,8],[62,3],[62,14],[76,9],[87,12]);
  L.decor=[{t:'pendola',x:1.6,y:G},{t:'cucu',x:6,y:G},{t:'sveglie',x:17,y:G},{t:'pendola',x:22.6,y:G},{t:'cucu',x:16.8,y:15},{t:'curtain',x:24.4,y:G,c:'#c87840'},{t:'sveglie',x:44,y:G},{t:'pendola',x:52,y:14},{t:'cucu',x:60,y:G},{t:'pendola',x:63,y:G},{t:'sveglie',x:67.4,y:G},{t:'cucu',x:81.6,y:G},{t:'pendola',x:86.2,y:17}];
  return L},
stregata(){const L=flat('stregata',84,24,120),G=21;
  L.signs.push({x:4,y:G,s:'IL FANTASMA SPOLVERA:\nI MOBILI SPARISCONO,\nMA TORNANO SUBITO'},{x:29.6,y:G,s:'SE LAMPEGGIA,\nSALTA SUL PROSSIMO'});
  L.spettri=[{x0:6*T,x1:28*T,y:15*T,ph:300},{x0:29*T,x1:48*T,y:15*T,ph:700},{x0:51*T,x1:72*T,y:13*T,ph:120}];L.saluto={x:75.6*T,y:G*T};
  L.movers.push(mobile(10,19,0,'tavolo'),mobile(13.4,17,0,'como'));L.box(17,15,8,1,'=');
  L.movers.push(mobile(33,19,1,'poltrona'),mobile(36.6,18,1,'tavolo'),mobile(40.2,18,1,'como'));L.box(44,17,4,4).box(48,19,2,2);
  L.movers.push(mobile(55,19,2,'tavolo'),mobile(58.4,17,2,'poltrona'),mobile(61.8,15,2,'como'));L.box(65,13,8,1,'=').box(73,13,1,8,'H');
  L.fix.push({t:'window',x:19.4,y:15},{t:'pipe',x:21,y:G},{t:'fuse',x:39,y:G},{t:'paint',x:67,y:13});L.folk.push({x:22.6,y:15,k:3},{x:70.4,y:13,k:2});
  L.foes.push({t:'bat',x:26,y:14,r:3},{t:'cat',x:64,y:G,r:[58,71]});L.extra=[{t:'rat',x:36,y:G,r:[32,42]},{t:'rat',x:16,y:G,r:[12,20]},{t:'bat',x:50,y:13,r:3}];
  L.row(17,10.5).row(15,14).row(13,18,21,24).row(20,16,17,18).row(17,33.5).row(16,37,40.7).row(15,45,46).row(20,41,42).row(17,55.5).row(15,59).row(13,62.4).row(11,66,69,72).row(20,66,67,68);L.pups.push({x:24,y:14,t:'cannolo'},{x:70,y:20,t:'arancina'});
  L.flags.push({x:27.6,y:G},{x:46,y:17},{x:52.6,y:G});L.exit={x:79.4,y:G,wall:1};
  lamps(L,[5,13],[13,11],[21,9],[28,13],[38,12],[46,11],[53,13],[60,10],[69,7],[69,16],[78,13]);
  L.decor=[{t:'specchio',x:1.4,y:G},{t:'candelabro',x:6.2,y:G},{t:'curtain',x:12.4,y:G,c:'#704898'},{t:'ritratto',x:16.8,y:15},{t:'armadio',x:17,y:G},{t:'candelabro',x:24.6,y:G},{t:'specchio',x:34.6,y:G},{t:'ritratto',x:40.6,y:G},{t:'candelabro',x:44.4,y:17},{t:'armadio',x:53.6,y:G},{t:'curtain',x:60,y:G,c:'#704898'},{t:'specchio',x:66.6,y:G},{t:'ritratto',x:68.6,y:13},{t:'candelabro',x:77,y:G}];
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
  stufa(g,x,y){R(g,x,y-44,46,40,'#584048');R(g,x+2,y-42,42,36,'#c8b8a8');for(let i=0;i<4;i++){R(g,x+6,y-38+i*8,34,4,'#604038');R(g,x+6,y-38+i*8,34,1,'#ff9050')}R(g,x+4,y-4,8,4,'#383040');R(g,x+34,y-4,8,4,'#383040')},
  pinguini(g,x,y){for(const[a,k]of[[0,1],[24,.7]]){const e=(X,Y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x+a+X*k,y-Y*k,rx*k,ry*k,0,0,7);g.fill()};e(12,18,11,18,'#28344c');e(13,16,7,13,'#f8f8f0');e(12,38,8,8,'#28344c');R(g,x+a+14*k,y-40*k,3*k,3*k,'#fff');R(g,x+a+18*k,y-37*k,7*k,3*k,'#f0a030');R(g,x+a+5*k,y-3,7*k,3,'#f0a030');R(g,x+a+14*k,y-3,7*k,3,'#f0a030');R(g,x+a+4*k,y-32*k,17*k,4*k,'#d84848')}},
  pupazzo(g,x,y){for(const[a,b,r]of[[20,-16,17],[20,-42,12],[20,-60,9]]){disc(g,x+a,y+b,r+1,'#6888a8');disc(g,x+a-1,y+b-1,r-1,'#fff')}R(g,x+10,y-72,20,3,'#282838');R(g,x+13,y-84,14,13,'#282838');R(g,x+17,y-62,2,3,'#201828');R(g,x+23,y-62,2,3,'#201828');R(g,x+24,y-58,9,3,'#f08030');R(g,x+11,y-52,18,4,'#d84848');for(const b of[-44,-36])R(g,x+20,y+b,3,3,'#282838')},
  condiz(g,x,y){R(g,x,y-134,76,28,'#48607c');R(g,x+2,y-132,72,24,'#f0f4f8');R(g,x+2,y-132,72,4,'#fff');R(g,x+6,y-114,64,4,'#6880a0');R(g,x+58,y-126,10,5,'#58d8f8');for(let i=0;i<11;i++){const h=5+(i*7)%11;for(let k=0;k<h;k++)R(g,x+4+i*6.4+k*.2,y-106+k,4-k*.4*4/h*2.2,1,k<2?'#fff':'#b8e8ff')}},
  lavagna(g,x,y){R(g,x,y-122,96,62,'#7c4c28');R(g,x+4,y-118,88,54,'#28583c');g.strokeStyle='#e8f8e8';g.lineWidth=1.5;g.beginPath();g.arc(x+24,y-96,11,0,7);g.moveTo(x+24,y-96);g.lineTo(x+33,y-104);g.moveTo(x+42,y-84);g.lineTo(x+52,y-108);g.lineTo(x+62,y-84);g.closePath();g.stroke();for(const[a,b,w]of[[68,-108,16],[68,-100,12],[68,-92,18],[12,-76,40],[60,-74,20]])R(g,x+a,y+b,w,2,'#d8f0d8');R(g,x+8,y-62,80,4,'#a87038');R(g,x+20,y-65,10,3,'#fff')},
  bobina(g,x,y){R(g,x+4,y-10,32,10,'#403848');R(g,x+16,y-78,8,68,'#805038');for(let i=0;i<12;i++)R(g,x+11,y-66+i*5,18,3,i&1?'#e89048':'#b86028');disc(g,x+20,y-84,11,'#687088');disc(g,x+17,y-87,5,'#d8e0f0');g.strokeStyle='#a0e8ff';g.lineWidth=2;for(const d of[-1,1]){g.beginPath();g.moveTo(x+20+d*11,y-86);g.lineTo(x+20+d*18,y-94);g.lineTo(x+20+d*20,y-86);g.lineTo(x+20+d*28,y-92);g.stroke()}},
  banco(g,x,y){R(g,x,y-46,110,8,'#7c4c28');R(g,x,y-46,110,2,'#c89058');for(const a of[6,96])R(g,x+a,y-38,8,38,'#5c3820');R(g,x+20,y-16,72,4,'#5c3820');R(g,x+8,y-64,14,18,'#90d8f0');R(g,x+8,y-56,14,10,'#58c068');R(g,x+12,y-70,6,6,'#c8d0d8');R(g,x+30,y-58,10,12,'#e8a8f0');R(g,x+50,y-68,30,22,'#586878');R(g,x+53,y-65,16,12,'#183828');R(g,x+55,y-60,12,1,'#68f080');disc(g,x+75,y-62,3,'#e85040');R(g,x+88,y-54,16,8,'#d0a040')},
  automa(g,x,y){R(g,x+8,y-22,8,22,'#606878');R(g,x+24,y-22,8,22,'#606878');R(g,x+4,y-56,32,36,'#383c48');R(g,x+6,y-54,28,32,'#90a0b0');R(g,x+6,y-54,28,4,'#d0dce8');R(g,x+12,y-46,16,10,'#283038');for(const[a,c]of[[14,'#e85040'],[19,'#f0c040'],[24,'#58d068']])R(g,x+a,y-43,3,4,c);R(g,x+9,y-78,22,20,'#383c48');R(g,x+11,y-76,18,16,'#b0bcc8');R(g,x+14,y-71,4,5,'#58d8f8');R(g,x+22,y-71,4,5,'#58d8f8');R(g,x+19,y-88,2,10,'#606878');disc(g,x+20,y-89,3,'#e85040');R(g,x-2,y-52,6,24,'#788898');R(g,x+36,y-52,6,24,'#788898')},
  pendola(g,x,y){R(g,x-4,y-8,44,8,'#5c3420');R(g,x,y-118,36,112,'#4c2c1c');R(g,x+2,y-116,32,108,'#94582c');R(g,x+2,y-116,6,108,'#c08448');R(g,x-4,y-124,44,8,'#5c3420');R(g,x+6,y-132,24,8,'#94582c');disc(g,x+18,y-100,14,'#4c2c1c');disc(g,x+18,y-100,12,'#fff8e0');R(g,x+17,y-109,2,10,'#302028');R(g,x+18,y-101,7,2,'#302028');for(const[a,b]of[[17,-111],[17,-91],[7,-101],[27,-101]])R(g,x+a,y+b,2,2,'#c03828');R(g,x+7,y-82,22,66,'#38201c');R(g,x+17,y-82,2,44,'#e8c050');disc(g,x+18,y-34,8,'#a87820');disc(g,x+17,y-35,6,'#f8d860')},
  cucu(g,x,y){g.fillStyle='#4c2c1c';g.beginPath();g.moveTo(x-6,y-104);g.lineTo(x+20,y-128);g.lineTo(x+46,y-104);g.fill();R(g,x,y-106,40,40,'#4c2c1c');R(g,x+2,y-104,36,36,'#b06c34');disc(g,x+20,y-84,12,'#4c2c1c');disc(g,x+20,y-84,10,'#fff8e0');R(g,x+19,y-91,2,8,'#302028');R(g,x+20,y-85,6,2,'#302028');R(g,x+13,y-114,14,12,'#302018');R(g,x+17,y-111,8,7,'#58a8e0');R(g,x+25,y-108,5,3,'#f0a030');R(g,x+20,y-110,2,2,'#101018');for(const[a,h]of[[8,26],[30,36]]){R(g,x+a,y-66,2,h,'#c8a040');R(g,x+a-3,y-66+h,8,12,'#587848')}},
  sveglie(g,x,y){R(g,x,y-44,92,7,'#6c4028');R(g,x,y-44,92,2,'#b88048');for(const a of[6,80])R(g,x+a,y-37,6,37,'#50301c');R(g,x+12,y-14,68,4,'#50301c');[[14,'#e05048',11],[44,'#48a0d0',14],[76,'#58b060',10]].forEach(([a,c,r])=>{const Y=y-44-r-3;for(const d of[-1,1]){disc(g,x+a+d*r*.65,Y-r*.8,r*.42,'#e8c050');R(g,x+a+d*r*.6-1.5,Y+r-2,3,6,'#403038')}disc(g,x+a,Y,r+1,'#302028');disc(g,x+a,Y,r,c);disc(g,x+a,Y,r*.7,'#fffcf0');R(g,x+a-1,Y-r*.55,2,r*.6,'#302028');R(g,x+a,Y-1,r*.45,2,'#302028')});for(const[a,r]of[[26,9],[56,7]]){disc(g,x+a,y-20,r,'#a87820');disc(g,x+a,y-20,r-3,'#f0cc58');disc(g,x+a,y-20,2,'#50301c')}},
  specchio(g,x,y){const e=(X,Y,a,b,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(X,Y,a,b,0,0,7);g.fill()};R(g,x+17,y-26,8,22,'#a87820');R(g,x+4,y-6,34,6,'#a87820');R(g,x+4,y-6,34,2,'#f8d860');e(x+21,y-72,23,46,'#7c5418');e(x+21,y-72,21,44,'#e8b840');e(x+21,y-72,16,38,'#6088b8');e(x+18,y-76,11,30,'#a8d8f0');for(let i=0;i<24;i++)R(g,x+12+i*.5,y-62-i*1.4,4,2,'rgba(255,255,255,.6)');disc(g,x+21,y-120,6,'#d84878')},
  candelabro(g,x,y){R(g,x+15,y-66,5,62,'#b08028');R(g,x+15,y-66,2,62,'#f8dc70');R(g,x+6,y-5,23,5,'#b08028');R(g,x,y-68,35,4,'#d8a838');for(const[a,h]of[[0,0],[15,10],[30,0]]){R(g,x+a-1,y-72-h,7,5,'#d8a838');R(g,x+a,y-90-h,5,18,'#fff8e8');disc(g,x+a+2.5,y-95-h,9,'rgba(255,220,120,.28)');disc(g,x+a+2.5,y-95-h,4,'#ffb030');disc(g,x+a+2.5,y-94-h,2,'#fff8c0')}},
  ritratto(g,x,y){R(g,x,y-122,54,64,'#7c5418');R(g,x+2,y-120,50,60,'#e8b840');R(g,x+7,y-115,40,50,'#487868');R(g,x+15,y-82,26,17,'#583070');disc(g,x+28,y-94,11,'#f0c8a0');R(g,x+16,y-110,24,8,'#f0f0f0');R(g,x+15,y-104,5,14,'#f0f0f0');R(g,x+36,y-104,5,14,'#f0f0f0');for(const a of[22,31]){R(g,x+a,y-97,5,4,'#fff');R(g,x+a+3,y-97,2,3,'#201828')}R(g,x+21,y-88,14,3,'#a86030');R(g,x+25,y-80,7,5,'#f8d860')},
  armadio(g,x,y){R(g,x,y-116,78,116,'#402448');R(g,x+2,y-114,74,108,'#7c4c88');R(g,x-4,y-122,86,8,'#5c3468');for(const a of[6,41]){R(g,x+a,y-106,31,92,'#5c3468');R(g,x+a+2,y-104,27,42,'#9868a8');R(g,x+a+2,y-56,27,40,'#9868a8');R(g,x+a+2,y-104,27,3,'#c898d0')}disc(g,x+34,y-60,3,'#f8d860');disc(g,x+44,y-60,3,'#f8d860');R(g,x+4,y-6,10,6,'#402448');R(g,x+64,y-6,10,6,'#402448')},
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
  // lastre di ghiaccio alla deriva
  congelato:{lily(m){pal(m,[[-1,-1,m.w+2,10,'#386890'],[0,0,m.w,8,'#88c8e8'],[0,0,m.w,3,'#f8ffff'],[3,8,m.w-7,3,'rgba(160,220,250,.6)'],[5,4,8,1,'#fff'],[18,5,6,1,'#fff']])}},
  inventore:{lily(m){pal(m,[[-1,-1,m.w+2,11,'#302830'],[0,0,m.w,9,'#c86038'],[0,0,m.w,2,'#f8a878'],[3,3,3,6,'#e88858'],[0,6,m.w,1.5,'#803820'],[m.w/2-4,2.5,8,3,'#f0d060']])},
    lift(m){for(const a of[3,m.w-5]){cx.fillStyle='#484450';cx.fillRect(m.x+a,m.y0-8,2,m.y1-m.y0+8);cx.fillStyle='#a09cb0';for(let y=m.y0-6;y<m.y1;y+=6)cx.fillRect(m.x+a-1,y,4,1)}pal(m,[[-1,-1,m.w+2,10,'#282430'],[0,0,m.w,8,'#c89848'],[0,0,m.w,2,'#ffe098'],[m.w/2-5,2.5,10,4,'#282430'],[m.w/2-4,3.5,8,2,m.on?'#68f080':'#f04838']]);
      const r=m.on&&m.wait<=0?frame*.14*m.dir:0;for(const a of[9,m.w-9])ruota(m.x+a,m.y+11,5,6,r*(a>20?-1:1),m.on?'#e0b050':'#888090')}},
  orologiaio:{lily(m){const r=frame*.01;cx.save();cx.translate(m.x+m.w/2,m.y+3);cx.scale(1,.3);for(const[o,c,q]of[[7,'#50301c',16.5],[0,'#e8b840',16]]){cx.fillStyle=c;for(let i=0;i<10;i++){const a=r+i*.6283;cx.fillRect(Math.cos(a)*15-2.4,Math.sin(a)*15-2.4+o,4.8,4.8)}cx.beginPath();cx.arc(0,o,q-1.5,0,7);cx.fill()}cx.fillStyle='#fff0a8';cx.beginPath();cx.arc(0,0,10,0,7);cx.fill();cx.fillStyle='#94602c';cx.beginPath();cx.arc(0,0,4,0,7);cx.fill();cx.restore()},
    lift(m){for(let y=m.y0-8;y<m.y1+4;y+=4)for(const a of[6,m.w-8]){cx.fillStyle=(y/4&1)?'#907030':'#d8b050';cx.fillRect(m.x+a,y,2,3)}const r=(m.y1-m.y)*.09;ruota(m.x+m.w/2,m.y+9,9,10,r,'#d89838');ruota(m.x+8,m.y+9,5,6,-r*1.7,'#b8b8c8');ruota(m.x+m.w-8,m.y+9,5,6,-r*1.7,'#b8b8c8');pal(m,[[-1,-1,m.w+2,7,'#38241c'],[0,0,m.w,5,'#c88040'],[0,0,m.w,1.5,'#ffd898']])},
    beat(m){const off=moverOff(m),c=m.ph>0?['#d03838','#ff9080']:['#2868c0','#80c0ff'],go=m.dir*m.ph<0||m.wait<24,X=m.x+m.w/2,Y=m.y+3;cx.globalAlpha=.75;cx.fillStyle='#7c4c28';cx.beginPath();cx.arc(X,Y,13,0,7);cx.fill();cx.fillStyle='#fff8e0';cx.beginPath();cx.arc(X,Y,11.5,0,7);cx.fill();cx.fillStyle='#a08868';for(let i=0;i<12;i++)cx.fillRect(X+Math.cos(i*.5236)*9.5-.6,Y+Math.sin(i*.5236)*9.5-.6,1.4,1.4);cx.globalAlpha=1;
      if(off){cx.fillStyle=c[0];cx.globalAlpha=.7;const a=-.9*m.ph;for(let i=2;i<11;i++)cx.fillRect(X+Math.sin(a)*i-.8,Y-Math.cos(a)*i-.8,1.8,1.8);cx.globalAlpha=1;return}if(go&&frame%6>3)return;pal(m,[[-1,-1,m.w+2,8,'#281820'],[0,0,m.w,6,c[0]],[0,0,m.w,1.8,c[1]],[m.w/2-3,1,6,4,'#f8d860']])}},
  stregata:{mobile(m){const b=l=>pal(m,l),w=m.w;if(m.off){cx.globalAlpha=m.off>95&&frame%8<4?.6:.22;cx.strokeStyle='#fff';cx.lineWidth=1;cx.setLineDash([3,3]);cx.strokeRect(m.x+.5,m.y+.5,w-1,15);cx.setLineDash([]);cx.globalAlpha=1;return}
      cx.globalAlpha=m.warn&&frame%8<4?.35:1;if(m.s==='tavolo')b([[-1,-1,w+2,7,'#38201c'],[0,0,w,5,'#c07840'],[0,0,w,1.5,'#ffc890'],[3,5,4,14,'#38201c'],[w-7,5,4,14,'#38201c'],[4,5,2,13,'#985828'],[w-6,5,2,13,'#985828'],[9,5,w-18,4,'#f8f0f8'],[11,9,w-22,2,'#d8c8e8']]);
      else if(m.s==='como')b([[-1,-1,w+2,20,'#38201c'],[0,0,w,18,'#58907c'],[0,0,w,2,'#a8e0c8'],[2,4,w-4,6,'#78b098'],[2,11.5,w-4,5.5,'#78b098'],[w/2-3,6,6,1.8,'#f8d860'],[w/2-3,13,6,1.8,'#f8d860'],[2,18,4,3,'#38201c'],[w-6,18,4,3,'#38201c']]);
      else b([[-1,-1,w+2,20,'#401828'],[0,0,w,18,'#c03860'],[0,0,w,2.5,'#ff98b0'],[0,7,5,11,'#e05880'],[w-5,7,5,11,'#e05880'],[6,10,w-12,5,'#f07898'],[2,18,3,3,'#e0b040'],[w-5,18,3,3,'#e0b040'],[11,4,1.6,1.6,'#f8d860'],[w/2-.8,4,1.6,1.6,'#f8d860'],[w-13,4,1.6,1.6,'#f8d860']]);
      cx.globalAlpha=1;if(frame%24===0&&Math.random()<.5)sparkType(m.x+Math.random()*w,m.y+20,'#e0b0ff',1,'dust')}},
  sarta:{lily(m){const x=m.x+m.w/2,y=m.y+4,c=['#48a8a0','#f0b040','#b070c8','#e87850'][Math.floor(m.x/48)%4];for(const[r,q,o]of[[17,'#2c1830',3],[16,'rgba(0,0,0,0)',0],[16,c,1.6],[16,c,0]]){cx.fillStyle=q;cx.beginPath();cx.ellipse(x,y+o,r,r*.28,0,0,7);cx.fill()}cx.strokeStyle='rgba(255,255,255,.6)';cx.lineWidth=1;cx.beginPath();cx.ellipse(x,y-.4,12.5,3,0,0,7);cx.stroke();cx.fillStyle='#2c1830';for(const a of[-4,2])cx.fillRect(x+a,y-1.4,2.4,1.2),cx.fillRect(x+a,y+.6,2.4,1.2)}}};
// Ruota dentata
function ruota(x,y,r,n,a,c){cx.fillStyle='#282430';cx.beginPath();cx.arc(x,y,r+1.2,0,7);cx.fill();cx.fillStyle=c;for(let i=0;i<n;i++){const q=a+i*6.283/n;cx.fillRect(x+Math.cos(q)*r-1.3,y+Math.sin(q)*r-1.3,2.6,2.6)}cx.beginPath();cx.arc(x,y,r-.6,0,7);cx.fill();cx.fillStyle='#282430';cx.beginPath();cx.arc(x,y,r*.32,0,7);cx.fill()}
// Ganci a cui appendersi: disegnati al posto della liana
const GANCI={calamita(X,Y,a,s){for(let i=0;i<s.len-12;i+=5){const k=i/s.len;cx.fillStyle=i%10?'#586070':'#a8b4c8';cx.fillRect(s.x+(X-s.x)*k-1,s.y+(Y-s.y)*k,2.4,3.6)}cx.save();cx.translate(X,Y-8);cx.rotate(-a*.6);for(const[p,q,w,h,c]of[[-10,-6,20,8,'#282430'],[-10,0,8,10,'#282430'],[2,0,8,10,'#282430'],[-9,-5,18,6,'#e03838'],[-9,0,6,6,'#e03838'],[3,0,6,6,'#e03838'],[-9,-5,18,1.5,'#ff9080'],[-9,6,6,3,'#e8ecf4'],[3,6,6,3,'#e8ecf4']]){cx.fillStyle=c;cx.fillRect(p,q,w,h)}cx.restore();if(frame%20<6){cx.strokeStyle='#a0e8ff';cx.lineWidth=1;cx.beginPath();cx.arc(X,Y+4,7+frame%20,.6,2.5);cx.stroke()}}};

GANCI.pendolo=(X,Y,a,s)=>{const n=s.len-6;cx.save();cx.translate(s.x,s.y);cx.rotate(-a);cx.fillStyle='#50301c';cx.fillRect(-2,0,4,n);cx.fillStyle='#f0cc58';cx.fillRect(-1,0,1.4,n);cx.fillStyle='#50301c';cx.fillRect(-5,-3,10,6);for(const[r,c]of[[11,'#50301c'],[10,'#c08c28'],[8,'#f8d860']]){cx.fillStyle=c;cx.beginPath();cx.arc(0,s.len-2,r,0,7);cx.fill()}cx.fillStyle='#fff8c8';cx.fillRect(-5,s.len-7,3,3);cx.restore()};

// ---------- FANTASMA ----------
// Va e viene nella sua stanza; dov'è lo dice solo il tempo del livello, così in due giocatori si vede uguale
const SPER=960,SVIA=120;
const spettroX=z=>{const k=(lvT+z.ph)%SPER/SPER*2;return z.x0+(z.x1-z.x0)*(k<1?k:2-k)};
function mobilio(L,m){const z=L.spettri[m.z],u=(m.x+m.w/2-z.x0)/(z.x1-z.x0)*SPER/2,t=(lvT+z.ph)%SPER,q=[(t-u+SPER)%SPER,(t+u)%SPER],via=Math.min(...q);
  m.warn=SPER-Math.max(...q)<54;const o=via<SVIA?Math.floor(via)+1:0;if(!!o!==!!m.off&&Math.abs(m.x-cam.x-W/2)<W/2+20){sparkType(m.x+m.w/2,m.y+6,'#e0b0ff',8,'dust');AU.sel()}m.off=o}
// Un lenzuolo a righe con la berretta da notte e il piumino per la polvere
function spettro(x,y,f,ciao){const s=Math.sin(frame*.07);cx.save();cx.translate(x,y+s*2.5);cx.scale(f,1);cx.globalAlpha=.2;cx.fillStyle='#e8d0ff';cx.beginPath();cx.arc(0,-13,22,0,7);cx.fill();cx.globalAlpha=.92;
  for(let i=-10;i<=10;i++){const h=Math.abs(i)>8?17:Math.abs(i)>5?22:25,b=Math.sin(i*.9+frame*.12)*2,e=Math.abs(i)===10;cx.fillStyle=e?'#5c4888':((i+12)%6<2?'#a8c8f0':'#fff8ff');cx.fillRect(i-.5,-h,1.1,h+b);cx.fillStyle='#5c4888';cx.fillRect(i-.5,b,1.1,1);cx.fillRect(i-.5,-h-1,1.1,1)}
  cx.fillStyle='#302040';cx.fillRect(1,-17,2.4,frame%150<6?1:4);cx.fillRect(6,-17,2.4,frame%150<6?1:4);cx.fillRect(2.4,-10.5,4.6,1.2);cx.fillRect(1.6,-11.5,1,1);cx.fillRect(7,-11.5,1,1);cx.fillStyle='rgba(255,130,160,.75)';cx.fillRect(-1.6,-12.5,2.6,1.6);cx.fillRect(8,-12.5,1.6,1.6);
  cx.fillStyle='#5c4888';cx.fillRect(-9,-27,18,5);cx.fillStyle='#58b070';cx.fillRect(-8,-26,16,3.4);for(let i=0;i<13;i++){cx.fillStyle=i%5<2?'#f8d860':'#58b070';cx.fillRect(3-i*1.15,-29+Math.abs(i-4)*.75-(i<5?2:0),4.6-i*.15,4)}cx.fillStyle='#fff';cx.beginPath();cx.arc(-12.5,-21+s,2.4,0,7);cx.fill();
  const a=ciao?Math.sin(frame*.18)*.5-.9:Math.sin(frame*.22)*.45;cx.translate(9,-9);cx.rotate(a);cx.fillStyle='#fff8ff';cx.fillRect(0,-1.5,6,3.4);cx.fillStyle='#94582c';cx.fillRect(5,-.7,7,1.6);['#f08850','#f8c860','#f08850','#e06888'].forEach((c,i)=>{cx.fillStyle=c;cx.fillRect(11+i*1.6,-3.6+Math.abs(i-1.5)*.7,2,7.2-Math.abs(i-1.5)*1.4)});cx.restore()}
function drawSpettri(L){for(const z of L.spettri){const x=spettroX(z);if(Math.abs(x-cam.x-W/2)<W/2+30)spettro(x,z.y+Math.sin(lvT*.021)*26+8,(lvT+z.ph)%SPER<SPER/2?1:-1)}
  const c=L.saluto;if(Math.abs(c.x-cam.x-W/2)<W/2+30){const h=P1.x<c.x?-1:1;spettro(c.x,c.y-7,h,1);if(Math.abs(P1.x-c.x)<90)ptxt('CIAO CIAO!',c.x,c.y-52+Math.sin(frame*.07)*2,'#fff',{al:'c'})}}

// ---------- GHIACCIO ----------
HAZ.ghiaccio={per:230,on:46,w:12};
// Quanto è sceso il ghiacciolo: 0 appeso, 1 a terra; oltre, schegge
const caduta=z=>{const n=(lvT+(z.ph||0))%HAZ.ghiaccio.per-(HAZ.ghiaccio.per-HAZ.ghiaccio.on);return n<0?0:n*n/400};
function iceHits(z){const k=caduta(z),x=z.x*T+8,y=z.y*T-z.h*T+16+(z.h*T-16)*k;if(k>0&&k<1)each(()=>{const c=P.x+P.w/2;if(Math.abs(x-c)<9&&y>P.y&&y-14<P.y+P.h)hurt(c<x?-1.8:1.8)});if(k>=1&&k<1.11)sparkType(x,z.y*T-4,'#d8f4ff',7,'dust')}
function drawIcicle(z,x,y){const p=hazPhase(z),k=caduta(z),top=y-z.h*T,g=(lvT+(z.ph||0))%HAZ.ghiaccio.per,s=p?1:Math.min(1,g/90),X=x+(p===1?(frame&2)-1:0),Y=top+(z.h*T-16)*Math.min(1,k);
  cx.fillStyle='rgba(230,248,255,.85)';cx.fillRect(x-9,top,18,2.5);if(k>=1){cx.globalAlpha=Math.max(0,1-(k-1)*.35);for(let i=0;i<6;i++)cx.fillRect(x-10+i*3.6,y-3-(i*5)%4,2.6,3);cx.globalAlpha=1;return}
  if(p){cx.fillStyle='rgba(20,30,70,.28)';cx.beginPath();cx.ellipse(x,y-1,7,2,0,0,7);cx.fill()}
  for(let i=0;i<18*s;i++){const w=(1-i/(18*s))*5;cx.fillStyle='#4880a8';cx.fillRect(X-w-1,Y+i,w*2+2,1);cx.fillStyle=p===1&&frame%8<4?'#fff':'#a8e0f8';cx.fillRect(X-w,Y+i,w*2,1);cx.fillStyle='#fff';cx.fillRect(X-w,Y+i,w*.6,1)}}
// Brina sui pavimenti finché il condizionatore è guasto
function drawIce(L){const x0=Math.max(1,Math.floor(cam.x/T)),x1=Math.min(L.w-1,x0+15),y0=Math.max(1,Math.floor(cam.y/T)),y1=Math.min(L.h,y0+24);for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){if(!(L.solid(x,y)&&!L.solid(x,y-1)||L.g[y][x]==='=')||L.slabs&&L.slabs.has(x+','+y))continue;const X=x*T,Y=y*T;cx.fillStyle='rgba(190,236,255,.86)';cx.fillRect(X,Y,16,3.5);cx.fillStyle='#fff';cx.fillRect(X,Y,16,1);for(let i=0;i<3;i++){const h=1.5+(x*5+i*7)%4;cx.fillStyle='rgba(200,240,255,.8)';cx.fillRect(X+2+i*5,Y+3.5,2,h)}if((x*7+(frame>>3))%23===0){cx.fillStyle='#fff';cx.fillRect(X+6,Y-2,1,4);cx.fillRect(X+4.5,Y-.5,4,1)}}}
function melt(L){if(L.theme!=='congelato'||!L.slip)return;L.slip=0;L.haz=L.haz.filter(z=>z.t!=='ghiaccio');bubble={s:'SI SCIOGLIE TUTTO!\nNON SI SCIVOLA PIÙ',x:P.x+5,y:P.y-34,t:170}}
// Il binario: traversine e piloni di mattoncini fra le due stazioni
function drawRail(m){const a=m.x0,b=m.x1+m.w,y=m.y0+12;cx.fillStyle='#28203c';cx.fillRect(a,y,b-a,3.5);cx.fillStyle='#b8c0d0';cx.fillRect(a,y,b-a,1.2);cx.fillStyle='#a06c38';for(let x=a+2;x<b-4;x+=9)cx.fillRect(x,y+2.5,5,2.5)}
// Puntaspilli: velluto rosso e capocchie colorate al posto dell'acqua
function drawPins(L,x,y){const X=x*T,Y=y*T,top=L.at(x,y-1)!=='~';cx.fillStyle=top?'#c83850':'#982840';cx.fillRect(X,Y+(top?13:0),16,top?3:16);if(!top)return;cx.fillStyle='#f07888';cx.fillRect(X,Y+13,16,1.5);for(let i=0;i<3;i++){const a=X+2+i*5.4,h=6+((x*7+i*5)%4);cx.fillStyle='#e8ecf4';cx.fillRect(a,Y+14-h,1,h);cx.fillStyle=['#f8d850','#58c8e8','#fff','#78d068'][(x+i)%4];cx.fillRect(a-1,Y+12-h,3,3)}}
