// ============================================================
// LIVELLI — ogni funzione costruisce una mappa nuova (coordinate in caselle)
// ============================================================
const FIXES={window:{n:'INFISSO',t:75,pts:150},paint:{n:'DIPINGI',t:55,pts:80},pipe:{n:'TUBO',t:65,pts:120},fuse:{n:'QUADRO',t:70,pts:150}};
const LV_NAMES={androne:'L\'ANDRONE',giardino:'LA GIUNGLA',stagno:'LO STAGNO',nonna:'LA NONNA',musicista:'IL MUSICISTA',allagato:'L\'ALLAGATO',scatoloni:'GLI SCATOLONI',buio:'AL BUIO',lusso:'L\'ATTICO'};
// Appartamento vuoto: soffitto, muri e pavimento
function flat(id,w,h,par){const L=new GameMap(id,LV_NAMES[id],id,w,h);L.par=par;L.box(0,0,w,3).box(0,0,1,h).box(w-1,0,1,h).box(0,h-3,w,3);L.start=[2,h-3];return L}
const lamps=(L,...a)=>{L.lights=a.map(([x,y,f])=>f===undefined?{x,y}:{x,y,f,off:1})};
const LEVELS={
nonna(){const L=flat('nonna',80,24,110),G=21;
  L.signs.push({x:4,y:G,s:'NONNA HA MESSO\nSU IL SUGO...'},{x:7.6,y:G,s:'IL COPERCHIO TREMA:\nARRIVA IL VAPORE'});
  L.box(9,19,8,2).box(19,17,3,1,'=').box(23,15,3,1,'=').box(27,13,20,1,'=').box(27,13,1,8,'H').box(33,19,3,2);
  L.box(50,G,4,2,'~').box(51,19,2,1,'=').box(57,G,6,2,'~').box(59,19,2,1,'=').box(66,19,3,2).box(69,17,11,4);
  L.haz.push({t:'steam',x:11,y:19,h:3},{t:'steam',x:14,y:19,h:3,ph:95},{t:'steam',x:39,y:G,h:4},{t:'steam',x:54.5,y:G,h:4,ph:60},{t:'steam',x:43.5,y:13,h:3,ph:40});
  L.fix.push({t:'window',x:34,y:13},{t:'pipe',x:43.5,y:G},{t:'fuse',x:30.5,y:G},{t:'paint',x:71.3,y:17});L.folk.push({x:45.4,y:13,k:0},{x:74,y:17,k:1});
  L.foes.push({t:'rat',x:22,y:G,r:[18,26]},{t:'cat',x:38,y:13,r:[32,42]},{t:'rat',x:46,y:G,r:[37,49]});L.extra=[{t:'rat',x:64,y:G,r:[63,66]},{t:'pigeon',x:55,y:15,r:4}];
  L.row(17,10,12,13,15).row(15,20).row(13,24).row(11,30,31,36,37,38).row(20,28,29,36,37).row(17,51,52,59,60).row(15,76,77);L.pups.push({x:24.5,y:14,t:'arancina'},{x:34,y:18,t:'cannolo'});
  L.flags.push({x:25.5,y:G},{x:48,y:G},{x:64.5,y:G});L.exit={x:76.8,y:17,wall:1};
  // la via alta: dal fondo della passerella al soppalco con la porta dell'Ufficio tecnico
  L.box(47,12,3,1,'=').box(52,11,3,1,'=').box(57,10,4,1,'=').box(63,10,16,1).box(63,9,1,1);L.secret='ufficio';L.doors.push({x:74.5*T,y:10*T,id:'ufficio',n:'UFF. TECNICO',secret:1});
  L.signs.push({x:40.6,y:13,s:'UFFICIO TECNICO:\nSEMPRE PIÙ IN ALTO'});L.row(10,48).row(9,53).row(8,58,59).row(8,66,67).pups.push({x:69.5,y:9,t:'arancina'});
  lamps(L,[6,14],[18,9],[31,7],[42,7],[41,16],[55,9],[66,11],[75,8]);
  L.decor=[{t:'fridge',x:1.2,y:G},{t:'curtain',x:4.6,y:G},{t:'cabinet',x:10,y:19,w:6},{t:'picture',x:19,y:15},{t:'cabinet',x:36,y:G,w:5},{t:'stove',x:46,y:G},{t:'sofa',x:20,y:G,c:'#a07838'},{t:'curtain',x:38,y:13,c:'#5890a8'},{t:'picture',x:29,y:13},{t:'picture',x:63.6,y:G},{t:'shelfb',x:79-2.2,y:17},{t:'curtain',x:73.4,y:17},{t:'notice',x:71,y:10},{t:'shelfb',x:76.6,y:10}];
  return L},
musicista(){const L=flat('musicista',88,24,120),G=21,B=(x,y,ph)=>L.movers.push({kind:'beat',x:x*T,y:y*T,y0:y*T,w:34,ph,dir:1,wait:BEAT});
  L.signs.push({x:4,y:G,s:'LE NOTE VOLANO ALTE:\nABBASSATI O SALTA'},{x:16,y:G,s:'SALTA A TEMPO:\nROSA, POI AZZURRO'});
  L.box(18,G,8,2,'~');B(18.6,20,1);B(21.2,19,-1);B(23.6,20,1);
  L.box(30,19,2,1,'=').box(33,17,3,1,'=').box(37,15,3,1,'=').box(41,13,16,1,'=').box(56,13,1,8,'H');
  L.box(60,G,12,2,'~');B(60.6,20,1);B(63.4,19,-1);B(66.2,20,1);B(69,19,-1);
  L.box(76,19,2,2).box(78,17,9,4);
  L.haz.push({t:'amp',x:13,y:G,d:-1},{t:'amp',x:53.5,y:13,d:-1,ph:30},{t:'amp',x:52.5,y:G,d:-1,ph:60});
  L.fix.push({t:'window',x:44,y:13},{t:'fuse',x:36,y:G},{t:'paint',x:73.4,y:G},{t:'pipe',x:9,y:G});L.folk.push({x:48.5,y:13,k:3},{x:81,y:17,k:1});
  L.foes.push({t:'rat',x:44,y:G,r:[39,51]},{t:'pigeon',x:34,y:12,r:4},{t:'cat',x:75,y:G,r:[72.5,76]});L.extra=[{t:'bat',x:66,y:14,r:5},{t:'rat',x:32,y:G,r:[29,40]}];
  L.row(17,19,22,24).row(15,34).row(13,38).row(11,42,43,46,47,51,52).row(20,40,41,42,43).row(17,61,64,67,70).row(15,79,80);L.pups.push({x:38,y:14,t:'coffee'},{x:58,y:20,t:'hammer'});
  L.flags.push({x:27,y:G},{x:58.6,y:G});L.exit={x:84.4,y:17,wall:1};
  lamps(L,[8,13],[22,11],[34,10],[46,7],[46,16],[66,11],[82,8]);
  L.decor=[{t:'piano',x:6,y:G},{t:'disc',x:11,y:G},{t:'disc',x:13,y:G,c:'#58b8e8'},{t:'disc',x:28,y:G,c:'#f8d048'},{t:'sofa',x:31,y:G,c:'#5848a0'},{t:'shelfb',x:46,y:G},{t:'curtain',x:49.8,y:13,c:'#8858c0'},{t:'piano',x:79,y:17},{t:'disc',x:73,y:G}];
  return L},
allagato(){const L=flat('allagato',24,52,150),G=49;L.flood={y:53*T,v:.085,hold:0,max:53*T};
  L.signs.push({x:4,y:G,s:'L\'ACQUA SALE!\nOGNI TUBO LA FERMA'});
  L.box(6,47,4,1,'=').box(11,45,4,1,'=').box(15,43,8,1).box(21,37,1,6,'H').box(8,37,13,1,'=').box(4,35,3,1,'=').box(1,33,3,1,'=').box(5,31,3,1,'=').box(9,29,14,1);
  L.box(19,27,3,1,'=').box(15,25,3,1,'=').box(11,23,3,1,'=').box(1,21,9,1).box(1,15,1,6,'H').box(2,15,8,1,'=').box(11,13,3,1,'=').box(15,11,3,1,'=').box(18,9,5,1);
  L.fix.push({t:'pipe',x:18,y:43},{t:'pipe',x:14,y:29},{t:'pipe',x:5.5,y:21},{t:'window',x:6,y:15});L.folk.push({x:11.5,y:37,k:4},{x:19.6,y:29,k:0});
  L.foes.push({t:'rat',x:15,y:37,r:[13,20]},{t:'pigeon',x:12,y:33,r:5},{t:'rat',x:12,y:29,r:[10,18]},{t:'pigeon',x:12,y:19,r:6});L.extra=[{t:'bat',x:12,y:40,r:6},{t:'bat',x:12,y:11,r:5}];
  L.row(45,7,8).row(43,12,13).row(41,16,20).row(33,5).row(31,2).row(29,6).row(25,20).row(23,16).row(21,12).row(13,3,4,8).row(11,12).row(9,16);L.pups.push({x:2,y:32,t:'arancina'},{x:12,y:22,t:'coffee'});
  L.flags.push({x:16,y:43},{x:10.4,y:29},{x:3,y:21});L.exit={x:20.4,y:9,wall:1};
  lamps(L,[8,40],[16,38],[5,27],[16,20],[6,10],[20,4]);
  L.decor=[{t:'bath',x:8,y:G},{t:'cabinet',x:14,y:G,w:4},{t:'fridge',x:20,y:G},{t:'curtain',x:12,y:29,c:'#70b0a0'},{t:'curtain',x:15.4,y:37,c:'#70b0a0'},{t:'bath',x:2,y:21},{t:'picture',x:18,y:43}];
  return L},
scatoloni(){const L=flat('scatoloni',72,30,130),G=27,C=(x,y)=>L.movers.push({kind:'crumble',x:x*T,y:y*T,y0:y*T,w:32,t:0});
  L.signs.push({x:4,y:G,s:'NON BUTTA NIENTE\nDAL 1974'},{x:30,y:21,s:'GLI SCATOLONI CEDONO:\nNON FERMARTI!'});
  L.box(8,25,3,2).box(11,23,4,4).box(15,21,3,6).box(18,21,14,2).box(32,21,1,6,'H');C(34,21);C(36.8,20);C(39.4,21);
  L.box(42,19,10,8).box(50,17,2,2);C(53,15);C(50,13);L.box(54,11,9,1,'=').box(64,25,2,2);
  L.fix.push({t:'pipe',x:25,y:G},{t:'window',x:46,y:19},{t:'paint',x:60.5,y:11},{t:'fuse',x:60.5,y:G});L.folk.push({x:19,y:G,k:0},{x:57,y:11,k:2});
  L.foes.push({t:'rat',x:26,y:21,r:[19,31]},{t:'rat',x:28,y:G,r:[22,40]},{t:'rat',x:58,y:G,r:[54,63]},{t:'bat',x:38,y:16,r:4},{t:'rat',x:45,y:19,r:[43,50]});L.extra=[{t:'rat',x:36,y:G,r:[22,41]},{t:'bat',x:57,y:18,r:5}];
  L.row(23,9).row(21,12,13).row(19,20,21,22,23).row(26,21,22,23,35,36,37,38).row(19,35).row(18,37).row(19,40).row(17,43,44,48).row(13,53).row(11,50).row(9,55,56,59).row(26,54,55,56);L.pups.push({x:40,y:26,t:'cannolo'},{x:51,y:16,t:'hammer'});
  L.flags.push({x:16,y:21},{x:43,y:19},{x:54,y:G});L.exit={x:68.4,y:G,wall:1};
  // il vano nascosto nella montagna di scatoloni: una parete crepata e, dietro, la porta del Genio civile
  L.box(44,23,6,4,'.').box(50,25,2,2,'.');L.weak=[[50,25],[51,25],[50,26],[51,26]];L.secret='genio';L.doors.push({x:46.5*T,y:G*T,id:'genio',n:'GENIO CIVILE',secret:1});
  L.signs.push({x:52.3,y:G,s:'QUESTA PARETE SUONA\nVUOTA: CI VUOLE\nUN MARTELLO'});L.pups.push({x:58.5,y:26,t:'hammer'});L.lights.push({x:47,y:23.7});
  lamps(L,[6,19],[20,14],[27,24],[38,11],[47,12],[57,6],[61,20]);
  L.decor=[{t:'boxes',x:1.4,y:G},{t:'shelfb',x:5.6,y:G},{t:'boxes',x:35,y:G},{t:'bike',x:38,y:G},{t:'boxes',x:57,y:G},{t:'shelfb',x:66,y:G},{t:'boxes',x:24,y:21},{t:'picture',x:49,y:19}];
  return L},
buio(){const L=flat('buio',84,24,130),G=21,c='#30365c';
  L.dark=[{x:7,y:3,w:27,h:18,f:0,c},{x:34,y:3,w:26,h:18,f:1,c},{x:60,y:3,w:23,h:18,f:2,c}];
  L.signs.push({x:4,y:G,s:'NIENTE LUCE DAL 2019.\nRIPARA I QUADRI!'});
  L.box(20,19,3,2).box(23,17,3,4).box(33,19,2,2).box(36,17,3,1,'=').box(40,15,3,1,'=').box(44,13,13,1,'=').box(56,13,1,8,'H').box(60,G,4,2,'.').box(60,22,4,1,'^').box(61,19,2,1,'=');
  L.haz.push({t:'wire',x:11,y:G,h:2},{t:'wire',x:16,y:G,h:2,ph:75},{t:'wire',x:40,y:G,h:2},{t:'wire',x:46,y:G,h:2,ph:50},{t:'wire',x:49.5,y:13,h:2},{t:'wire',x:67,y:G,h:2,ph:20},{t:'wire',x:76,y:G,h:2,ph:90});
  L.fix.push({t:'fuse',x:28.5,y:G},{t:'fuse',x:53,y:13},{t:'fuse',x:71,y:G},{t:'window',x:51,y:G});L.folk.push({x:46.5,y:13,k:3},{x:78,y:G,k:0});
  L.foes.push({t:'bat',x:18,y:14,r:5},{t:'bat',x:39,y:11,r:4},{t:'rat',x:43,y:G,r:[36,55]},{t:'rat',x:73,y:G,r:[65,76]});L.extra=[{t:'bat',x:62,y:15,r:5},{t:'rat',x:14,y:G,r:[9,19]}];
  L.row(20,8,9,13,14).row(17,21).row(15,24).row(15,37).row(13,41).row(11,48,51,52).row(20,42,43,44,54).row(17,61,62).row(20,69,74);L.pups.push({x:34,y:18,t:'helmet'},{x:58,y:20,t:'arancina'});
  L.flags.push({x:31,y:G},{x:58.4,y:G});L.exit={x:80.6,y:G,wall:1};
  lamps(L,[4,14],[13,12,0],[25,10,0],[38,9,1],[50,7,1],[50,16,1],[66,12,2],[77,12,2]);
  L.decor=[{t:'curtain',x:1.6,y:G,c:'#6070a0'},{t:'bed',x:12,y:G},{t:'shelfb',x:17.6,y:G},{t:'sofa',x:36,y:G,c:'#485080'},{t:'picture',x:43,y:G},{t:'fridge',x:47.8,y:G},{t:'bed',x:72,y:G,c:'#785078'},{t:'picture',x:69,y:G}];
  return L},
lusso(){const L=flat('lusso',80,24,120),G=21;L.dmg=.25;
  L.signs.push({x:4,y:G,s:'IL LASER LAMPEGGIA\nPRIMA DI ACCENDERSI'},{x:26,y:17,s:'SALTA SUL LAMPADARIO!'});
  L.box(18,19,4,2).box(22,17,5,4).box(28,G,10,2,'~');for(const x of[28.8,34.6])L.movers.push({kind:'lily',x:x*T,y:G*T,y0:G*T-1,w:32});
  L.swings.push({x:33*T,y:11*T,len:118,amp:.62,sp:.028,k:'lamp'});
  L.box(42,13,1,8,'H').box(43,13,13,1,'=').box(60,19,2,2).box(62,17,3,4).box(65,15,14,6);
  L.haz.push({t:'laser',x:9,y:G,h:18},{t:'laser',x:13,y:G,h:18,ph:100},{t:'laser',x:46,y:13,h:10},{t:'laser',x:50,y:13,h:10,ph:100},{t:'laser',x:53,y:G,h:7,ph:50},{t:'laser',x:70.5,y:15,h:12,ph:20});
  L.fix.push({t:'window',x:48,y:13},{t:'pipe',x:45.5,y:G},{t:'fuse',x:57,y:G},{t:'paint',x:67.5,y:15});L.folk.push({x:53.3,y:13,k:1},{x:73,y:15,k:3});
  L.foes.push({t:'robot',x:16,y:G,r:[11,18]},{t:'robot',x:49,y:G,r:[43,60]},{t:'pigeon',x:58,y:12,r:4});L.extra=[{t:'robot',x:47,y:13,r:[43,53]},{t:'robot',x:56,y:G,r:[50,60]}];
  L.row(20,7,11,15).row(17,19,20).row(15,23,24).row(16,30,31,35,36).row(11,44,47,51).row(20,47,48,49,50).row(17,60).row(15,63).row(13,66,75);L.pups.push({x:39.5,y:20,t:'coffee'},{x:55,y:12,t:'cannolo'});
  L.flags.push({x:24.5,y:17},{x:40,y:G},{x:59,y:G});L.exit={x:76.6,y:15,wall:1};
  lamps(L,[5,12],[17,9],[41,9],[49,6],[49,16],[62,9],[73,7]);
  L.decor=[{t:'statue',x:6.4,y:G},{t:'statue',x:15,y:G},{t:'chandelier',x:10,y:G,top:3},{t:'sofa',x:49,y:G,c:'#c8a050'},{t:'picture',x:43.6,y:13},{t:'curtain',x:39,y:G,c:'#c04858'},{t:'chandelier',x:56,y:G,top:3},{t:'statue',x:65.3,y:15},{t:'curtain',x:72,y:15,c:'#c04858'}];
  return L},
stagno(){const L=new GameMap('stagno','LO STAGNO','giardino',100,28),G=24;L.par=140;L.amb='#f0c4a8';
  L.box(0,G,100,4).box(0,0,1,28).box(99,0,1,28);L.start=[2,G];
  const pond=(x,w,...l)=>{L.box(x,G,w,3,'~');for(const a of l)L.movers.push({kind:'lily',x:a*T,y:G*T,y0:G*T-1,w:28})};
  L.signs.push({x:5,y:G,s:'LE NINFEE AFFONDANO:\nNON FERMARTI'});
  pond(10,16,10.8,14,17.4,20.8,23.6);pond(33,17,34,37.4,40.8,44.2,47.4);pond(66,14,75.6);
  L.box(28,22,3,1,'=').box(31,20,3,1,'=').box(26,18,4,1,'=');L.swings.push({x:42*T,y:14*T,len:118,amp:.66,sp:.026});
  L.box(52,22,2,2).box(54,20,8,4).box(67,22,2,1,'=').box(70,20,3,1,'=').box(74,22,2,1,'=');
  L.grass.push({x:62.5,w:3,y:G},{x:80.5,w:5,y:G});
  L.fix.push({t:'pipe',x:30.5,y:G},{t:'pipe',x:58.5,y:20},{t:'fuse',x:63.5,y:G},{t:'window',x:90,y:G});L.folk.push({x:26.3,y:18,k:1},{x:71.2,y:20,k:2},{x:86.5,y:G,k:4});
  L.foes.push({t:'frog',x:7,y:G,r:[5,10]},{t:'wasp',x:18,y:17},{t:'frog',x:28,y:G,r:[26,32]},{t:'wasp',x:45,y:16},{t:'plant',x:56.5,y:20},{t:'frog',x:60,y:20,r:[57,62]},{t:'wasp',x:74,y:15},{t:'cat',x:83,y:G,r:[81,86]},{t:'frog',x:92,y:G,r:[88,95]});L.extra=[{t:'plant',x:88,y:G},{t:'wasp',x:64,y:17},{t:'frog',x:84,y:G,r:[80.5,88]}];
  L.row(21,12,15,18,21,24,35,38,48).row(18,31,32).row(16,28).row(19,40,41,42,43,44).row(18,55,56).row(20,67,74).row(18,72);L.pups.push({x:27.6,y:17,t:'cannolo'},{x:51,y:23,t:'arancina'});
  L.flags.push({x:32,y:G},{x:51.2,y:G},{x:81,y:G});L.exit={x:96.2,y:G,gate:1};L.lights=[{x:64.3,y:20,off:1}];
  L.decor=[{t:'tree',x:8,y:G,top:10,w:32},{t:'tree',x:28.4,y:G,top:14,w:36},{t:'tree',x:60,y:20,top:9,w:30},{t:'tree',x:82,y:G,top:11,w:38},{t:'greenhouse',x:87,y:G}];
  return L},
androne(){const L=new GameMap('androne','L\'ANDRONE','androne',64,24);L.par=100;
  L.box(0,0,64,3).box(0,0,1,24).box(63,0,1,24).box(0,21,64,3);
  L.start=[2,21];
  L.signs.push({x:4,y:21,s:padUI()?'CROCE: MUOVITI\nA: SALTA':isMobile?'TIENI PREMUTO: VAI\nDITO IN SU: SALTA':'FRECCE: MUOVITI\nSPAZIO: SALTA'},{x:9,y:21,s:(padUI()?'B: RIPARA LE COSE ROTTE':isMobile?'TOCCA LE COSE ROTTE:\nLE RIPARI':'X: RIPARA LE COSE ROTTE')},{x:29,y:21,s:isMobile&&!padOn?'PREMI IN ALTO:\nSALI LE SCALE':'SU: SALI LE SCALE'},{x:47,y:21,s:'RIPARA IL QUADRO:\nRIPARTE L\'ASCENSORE'});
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
scala(){const L=new GameMap('scala','LA SCALA','scala',28,37);const F=i=>34-i*5;
  L.box(0,0,28,37).box(1,2,26,32,'.');L.start=[5.6,34];
  for(let i=1;i<=5;i++)i&1?L.box(17,F(i),10,1):L.box(1,F(i),10,1);
  for(let i=0;i<5;i++){const r=!(i&1);L.stairs.push({x0:(r?11:17)*T,y0:F(i)*T,x1:(r?17:11)*T,y1:F(i+1)*T})}
  const D=(x,f,id,n,need)=>L.doors.push({x:x*T,y:F(f)*T,id,n,need});
  D(2,0,'androne','ANDRONE');D(4.4,0,'giardino','GIARDINO');D(6.8,0,'stagno','STAGNO');D(14.4,0,'facciata','FACCIATA');D(23,0,'shop','PORTINERIA');L.doors.push({x:18.6*T,y:34*T,id:'map',n:'MAPPA',board:1});
  D(18.4,1,'nonna','NONNA');D(20.8,1,'gemelli','GEMELLI');D(23.2,1,'sarta','SARTA');D(25.6,1,'musicista','MUSICISTA');D(2,2,'allagato','ALLAGATO');D(4.4,2,'congelato','CONGELATO');D(6.8,2,'inventore','INVENTORE');D(9.2,2,'scatoloni','SCATOLONI');D(18.4,3,'buio','AL BUIO');D(20.8,3,'orologiaio','OROLOGIAIO');D(23.2,3,'stregata','STREGATA');D(25.6,3,'lusso','ATTICO');D(2,4,'ufficio','UFF. TECNICO');D(4.6,4,'genio','GENIO CIVILE');D(18,5,'mansarda','MANSARDA');D(19.9,5,'monolocale','MONOLOCALE');D(21.8,5,'macchine','MACCHINE');D(23.7,5,'tetto','TETTO');D(25.6,5,'ponteggio','PONTEGGIO');
  L.signs.push({x:8.8,y:34,s:isMobile&&!padOn?'TOCCA UNA PORTA:\nCI VAI DA SOLO':'SU: SALI LE RAMPE\n'+(isMobile?'B':'X')+': APRI LE PORTE'});
  L.lights=[[7,31],[20,31],[22,25.6],[6,20.6],[22,15.6],[6,10.6],[22,5],[12,3]].map(([x,y])=>({x,y}));
  L.decor=[{t:'notice',x:17.8,y:34},{t:'pot',x:26,y:34},{t:'pot',x:21,y:34}];
  return L},
};
