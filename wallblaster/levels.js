// ============================================================
// LIVELLI — ogni funzione costruisce una mappa nuova (coordinate in caselle)
// ============================================================
const FIXES={window:{n:'INFISSO',t:75,pts:150},paint:{n:'DIPINGI',t:55,pts:80},pipe:{n:'TUBO',t:65,pts:120},fuse:{n:'QUADRO',t:70,pts:150}};
const LEVELS={
androne(){const L=new GameMap('androne','L\'ANDRONE','androne',64,24);L.par=100;
  L.box(0,0,64,3).box(0,0,1,24).box(63,0,1,24).box(0,21,64,3);
  L.start=[2,21];
  L.signs.push({x:4,y:21,s:isMobile?'CROCE: MUOVITI\nA: SALTA':'FRECCE: MUOVITI\nSPAZIO: SALTA'},{x:9,y:21,s:(isMobile?'B':'X')+': RIPARA LE COSE ROTTE'},{x:29,y:21,s:'SU: SALI LE SCALE'},{x:47,y:21,s:'RIPARA IL QUADRO:\nRIPARTE L\'ASCENSORE'});
  L.fix.push({t:'paint',x:7,y:21},{t:'window',x:26,y:14},{t:'window',x:42,y:12},{t:'fuse',x:49,y:21},{t:'paint',x:58,y:8});
  L.box(13,20,1,1).box(14,19,2,2).box(17,18,5,1,'=').box(20,16,3,1,'=').box(24,14,6,1,'=');
  L.box(31,12,14,1,'=').box(31,12,1,9,'H');
  L.box(36,21,3,2,'.').box(36,22,3,1,'^');
  L.box(52,3,1,13).box(56,8,7,13).box(52,16,1,2);
  L.movers.push({kind:'lift',x:53*T,y:21*T,w:48,y0:8*T,y1:21*T,dir:-1,wait:40,on:false});
  L.box(53,21,3,1,'.').box(53,22,3,2);
  L.row(20,5,6,11,12,24,25,26).row(17,18,19,20).row(15,21).row(13,25,28).row(11,34,35,36,37).row(18,37).row(19,36,38).row(7,57,58,59).row(12,54).row(15,54);
  L.folk.push({x:39,y:12,k:0},{x:61,y:8,k:2});
  L.foes.push({t:'pigeon',x:20,y:12,r:7},{t:'scooter',x:42,y:21,r:[39.5,51]},{t:'pigeon',x:36,y:9,r:6});
  L.extra=[{t:'pigeon',x:46,y:15,r:5},{t:'scooter',x:22,y:21,r:[17,30]}];
  L.pups.push({x:29,y:13,t:'coffee'},{x:44,y:11,t:'hammer'});
  L.flags.push({x:33,y:21});L.exit={x:61,y:8,wall:1};L.folk[1].x=59.3;
  L.lights=[[6,16],[16,14],[26,8],[33,16],[42,7],[47,16],[59,4.5]].map(([x,y])=>({x,y}));
  L.decor=[{t:'pillar',x:11,y:21,top:3},{t:'booth',x:1.2,y:21},{t:'notice',x:16.6,y:21},{t:'mail',x:22,y:21},{t:'tubes',x:17,y:21,top:18,w:5},{t:'tubes',x:24,y:21,top:14,w:6},{t:'pillar',x:34,y:21,top:12},{t:'pot',x:33.7,y:12},{t:'bike',x:40.5,y:21},{t:'pillar',x:45,y:21,top:3},{t:'pot',x:57,y:8}];
  return L},
giardino(){const L=new GameMap('giardino','LA GIUNGLA','giardino',120,28);L.par=170;const G=24;
  L.box(0,G,120,4).box(0,0,1,28).box(119,0,1,28);L.start=[2,G];
  L.signs.push({x:4,y:G,s:'IL GIARDINO INCOLTO...\nNESSUNO LO POTA DAL 1987'},{x:9,y:G,s:'GIÙ NELL\'ERBA ALTA:\nTI NASCONDI'},{x:33,y:G,s:'SALTA SULLA LIANA\nE LASCIATI ANDARE!'},{x:53,y:G,s:'PASSA QUANDO LA PIANTA\nHA LA BOCCA CHIUSA'});
  L.grass.push({x:10,w:6,y:G},{x:43,w:3,y:G},{x:83,w:4,y:18},{x:104,w:5,y:G});
  // salita e primo albero
  L.box(18,23,12,1).box(20,22,8,2);L.box(23,20,4,1,'=').box(27,18,4,1,'=').box(22,16,4,1,'=');
  // primo stagno
  L.box(34,G,9,3,'~');L.box(34,27,9,1);for(const x of[35,37.6,40.2])L.movers.push({kind:'lily',x:x*T,y:G*T,y0:G*T-1,w:28});
  L.swings.push({x:38.5*T,y:14*T,len:118,amp:.62,sp:.028});
  // albero grande con condomino
  L.box(47,15,6,1,'=').box(47,15,1,8,'|');
  // rovi
  L.box(61,23,3,1,'^');
  // rupe con grotta
  L.box(70,18,18,3).box(69,18,1,6,'|');L.dark=[{x:70.5,y:21,w:17,h:3}];L.box(87,21,1,3);
  L.box(76,16,2,2);
  // secondo stagno
  L.box(92,G,10,3,'~');L.box(92,27,10,1);for(const x of[93.2,96,98.8])L.movers.push({kind:'lily',x:x*T,y:G*T,y0:G*T-1,w:28});
  L.swings.push({x:97*T,y:14*T,len:118,amp:.66,sp:.026});
  // albero della serra
  L.box(103,22,2,1,'=').box(106,20,3,1,'=').box(103,18,3,1,'=').box(106,16,4,1,'=');
  L.fix.push({t:'pipe',x:26,y:22},{t:'pipe',x:51,y:15},{t:'fuse',x:81,y:18},{t:'pipe',x:73,y:24},{t:'window',x:113,y:G});
  L.folk.push({x:23.4,y:16,k:1},{x:84.5,y:G,k:4},{x:108.3,y:16,k:3});
  L.foes.push({t:'cat',x:14,y:G,r:[10,17]},{t:'wasp',x:29,y:14},{t:'wasp',x:45,y:19},{t:'plant',x:58.6,y:G},{t:'cat',x:66,y:G,r:[64.5,68.5]},{t:'plant',x:79,y:G},{t:'wasp',x:78,y:13},{t:'cat',x:85,y:18,r:[79,87]},{t:'plant',x:90,y:G},{t:'wasp',x:102,y:15},{t:'cat',x:111,y:G,r:[106,116]});
  L.extra=[{t:'cat',x:24,y:22,r:[21,27]},{t:'wasp',x:64,y:14},{t:'wasp',x:112,y:14}];
  L.row(23,6,7,8,49,50,75,76,77,81,82).row(19,24,25).row(17,28,29).row(15,24).row(19,37,38,39,40).row(20,61,62,63).row(14,49,50).row(16,71,72,73).row(15,76,77).row(19,95,96,97,98).row(21,103).row(19,107).row(17,104).row(15,107);
  L.pups.push({x:30,y:17,t:'arancina'},{x:85.8,y:23,t:'cannolo'},{x:67,y:23,t:'hammer'});
  L.flags.push({x:32,y:G},{x:55,y:G},{x:89,y:G});L.exit={x:116.5,y:G,gate:1};
  L.lights=[{x:81.8,y:14.5,off:1}];
  L.decor=[{t:'tree',x:24.5,y:22,top:14,w:34},{t:'tree',x:50,y:G,top:12,w:44},{t:'tree',x:7,y:G,top:9,w:38},{t:'tree',x:65,y:G,top:10,w:30},{t:'tree',x:105.5,y:G,top:13,w:36},{t:'tree',x:86,y:18,top:8,w:28},{t:'greenhouse',x:110,y:G}];
  return L},
scala(){const L=new GameMap('scala','LA SCALA','scala',18,32);const F=i=>29-i*5;
  L.box(0,0,18,32).box(1,2,16,27,'.');L.start=[8,29];
  for(let i=1;i<=4;i++)i&1?L.box(12,F(i),5,1):L.box(1,F(i),5,1);
  for(let i=0;i<4;i++){const r=!(i&1);L.stairs.push({x0:(r?6:12)*T,y0:F(i)*T,x1:(r?12:6)*T,y1:F(i+1)*T})}
  const D=(x,f,id,n,need)=>L.doors.push({x:x*T,y:F(f)*T,id,n,need});
  D(2,0,'androne','ANDRONE');D(4.6,0,'giardino','GIARDINO','androne');D(15.4,0,'shop','PORTINERIA');L.doors.push({x:12.8*T,y:29*T,id:'map',n:'MAPPA',board:1});
  D(13.4,1,null,'NONNA');D(15.8,1,null,'MUSICISTA');D(2,2,null,'ALLAGATO');D(4.6,2,null,'INT. 4');D(13.4,3,null,'AL BUIO');D(15.8,3,null,'ATTICO');D(3.2,4,'facciata','FACCIATA');
  L.signs.push({x:8.6,y:29,s:'SU: SALI LE RAMPE\n'+(isMobile?'B':'X')+': APRI LE PORTE'});
  L.lights=[[9,26.5],[14.6,20.6],[3.4,15.6],[14.6,10.6],[3.4,5.6],[9,3]].map(([x,y])=>({x,y}));
  L.decor=[{t:'pot',x:11,y:29},{t:'notice',x:12,y:29}];
  return L},
};
