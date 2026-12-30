// ============================================================
// MAPPA DEL PALAZZO — ogni piano ha facciata, appartamenti, boss davanti alle scale.
// È sempre tutta a colori: una tappa chiusa si riconosce dal lucchetto e dalla strada non ancora posata.
// ============================================================
const MPH=282,MTOP=18; // altezza di un piano sullo schermo, altezza della barra in alto
// Tappe: w = piano, x e y = posizione nel piano; j = pianerottolo (ci si passa e basta)
const ROOMS=[
  {id:'shop',w:0,x:150,y:240},{id:'f1',w:0,x:100,y:250},{id:'androne',w:0,x:46,y:212},{id:'b_portiere',w:0,x:100,y:172},{id:'giardino',w:0,x:150,y:138},{id:'stagno',w:0,x:58,y:112},{id:'b_siepe',w:0,x:112,y:62},
  ...[['f2','nonna','gemelli','sarta','musicista','b_gatto','ufficio'],['f3','allagato','congelato','inventore','scatoloni','b_idraulico','genio'],['f4','buio','orologiaio','stregata','lusso','b_ispettore']].flatMap(([f,a,b,c,d,k,u],i)=>[
    {id:f,w:i+1,x:100,y:260},{id:'j'+(i+1),w:i+1,x:100,y:204,j:f},{id:a,w:i+1,x:48,y:204},{id:b,w:i+1,x:152,y:204},...(u?[{id:'u'+(i+1),w:i+1,x:100,y:144,j:f,u},{id:u,w:i+1,x:130,y:144}]:[]),{id:'k'+(i+1),w:i+1,x:100,y:112,j:c||b},...(c?[{id:c,w:i+1,x:48,y:112},{id:d,w:i+1,x:152,y:104}]:[]),{id:k,w:i+1,x:100,y:66}]),
  // sottotetto: due stanze sotto le tegole, poi la terrazza e il ponteggio dell'inseguimento
  {id:'f5',w:4,x:100,y:262},{id:'j4',w:4,x:100,y:214,j:'f5'},{id:'mansarda',w:4,x:46,y:214},{id:'monolocale',w:4,x:154,y:214},{id:'macchine',w:4,x:46,y:138},{id:'tetto',w:4,x:104,y:128},{id:'b_ammin',w:4,x:154,y:104},{id:'ponteggio',w:4,x:46,y:80},{id:'b_general',w:4,x:104,y:54}];
// Strade fra le tappe (eventuali punti di svolta in coordinate della mappa intera)
const ROADS=[['shop','f1'],['f1','androne'],['androne','b_portiere'],['b_portiere','giardino'],['giardino','stagno'],['stagno','b_siepe'],['b_siepe','f2'],
  // piano: facciata, primo pianerottolo con due porte (e la porticina segreta), secondo con altre due, boss, scale
  ...[1,2,3].flatMap(i=>{const o=ROOMS.filter(r=>r.w===i).map(r=>r.id),j='j'+i,k='k'+i,u='u'+i,n=o.indexOf(k);return[[o[0],j],[j,o[2]],[j,o[3]],...(o.includes(u)?[[j,u],[u,k],[u,o[5]]]:[[j,k]]),...o.slice(n+1).map(x=>[k,x]),[o[o.length-1],'f'+(i+2)]]}),
  ['f5','j4'],['j4','mansarda'],['j4','monolocale'],['j4','macchine'],['macchine','tetto'],['tetto','b_ammin'],['b_ammin','ponteggio'],['ponteggio','b_general']];
const nodeOf=id=>ROOMS.find(r=>r.id===id),mapY=r=>(4-r.w)*MPH+r.y,isBoss=id=>id.startsWith('b_');
const stageOf=k=>Object.keys(BOSS_OF).find(s=>BOSS_OF[s]===k);
function nodeOpen(id){const r=nodeOf(id);if(r&&r.j)return FAC.includes(r.j)?!!save.done[r.j]:isOpen(r.j);return isBoss(id)?bossOpen(id):isOpen(id)}
const bossOpen=k=>!!save.boss[k]||!!save.done[stageOf(k)];
const nodeDone=id=>isBoss(id)?!!save.boss[id]:!!save.done[id];
// La sorpresa del finale resta tale finché non cade la maschera
const nodeName=id=>id==='shop'?'LA PORTINERIA':nodeOf(id).j?'IL PIANEROTTOLO':isBoss(id)?(id==='b_general'&&!bossOpen(id)?'???':BOSS_NAME[id]):FACS[id]&&!isOpen(id)?'UFFICIO SEGRETO':FAC.includes(id)?'LA FACCIATA':LV_NAMES[id];
const nodeWhy=id=>nodeOf(id).j?(FAC.includes(nodeOf(id).j)?'PRIMA RIPARA LA FACCIATA':'FINISCI: '+LV_NAMES[nodeOf(id).j]):isBoss(id)?(id==='b_general'?'ANCORA UN MISTERO...':'FINISCI: '+LV_NAMES[stageOf(id)]):whyShut(id).replace('\n',' ');
// Prossima tappa da fare: il boss se il suo livello è già finito, altrimenti il livello successivo
function mapNext(from){const s=from&&isBoss(from)?stageOf(from):from,n=s&&save.done[s]&&BOSS_OF[s]&&pending(s)?s:s?nextAfter(s):nextOf(PATH);return n?(save.done[n]?bossOf(n):n):null}

let mapSel=0,mapT=0,mapPos={x:100,y:0,face:1,run:false},mapWay=[],mapGoal=null,mapNew=[],mapSeen=null,mapHub=false,mapCam=0,mapPeek=-1,mapLook=-1,mapLookT=0,mapSign=-1,mapSignT=0;
const mapIdx=id=>Math.max(0,ROOMS.findIndex(r=>r.id===id));
const openNodes=()=>ROOMS.filter(r=>nodeOpen(r.id)).map(r=>r.id);
const camOf=w=>(4-w)*MPH;
// from = tappa da cui si torna; go = il protagonista cammina da solo fino alla prossima
function openMap(from,go){mapHub=state==='inside'&&!!world&&world.hub;toP1();state='map';const next=mapNext(from),at=from||next||'b_general',r=nodeOf(at),now=openNodes();
  mapNew=mapSeen?now.filter(k=>!mapSeen.includes(k)):[];mapSeen=now;mapSel=mapIdx(at);mapPos={x:r.x,y:mapY(r),face:1,run:false};mapWay=[];mapT=0;mapPeek=-1;mapLook=-1;if(!mapHub){mapSign=-1;mapSignT=0}mapGoal=go&&next&&next!==at?next:null;mapCam=camOf(r.w);insideMusic()}
function closeMap(){if(mapHub){state='inside';insideMusic();return}const r=ROOMS[mapSel],id=isBoss(r.id)?stageOf(r.id):r.id;enterHub(INT.includes(id)||id==='shop'?id:'facciata')}
function mapRoute(a,b){const prev={[a]:null},q=[a];while(q.length){const c=q.shift();if(c===b)break;for(const[x,y]of ROADS){const n=x===c?y:y===c?x:null;if(n&&!(n in prev)&&(n===b||nodeOpen(n))){prev[n]=c;q.push(n)}}}
  if(!(b in prev))return[b];const w=[];for(let c=b;c!==a;c=prev[c])w.unshift(c);return w}
function walkTo(id){mapGoal=null;mapPeek=-1;const a=ROOMS[mapSel].id;if(id===a)return;mapWay=mapRoute(a,id).map(k=>nodeOf(k));mapSel=mapIdx(id)}
function lookAt(id){mapLook=mapIdx(id);mapLookT=110;AU.nope()}
function mapArrive(){if(mapGoal){mapSel=mapIdx(mapGoal);mapGoal=null}const r=ROOMS[mapSel];mapWay=[];mapPos.x=r.x;mapPos.y=mapY(r);mapPos.run=false}
function goRoom(){mapArrive();const id=ROOMS[mapSel].id;if(ROOMS[mapSel].j||!nodeOpen(id)){AU.nope();return}
  if(id==='shop'){openShop();return}AU.shutter();known=openList();lives=maxLives();hammerCount=startHammers();
  if(isBoss(id)){onPath=!save.boss[id];enterBoss(id);return}
  // la prima stanza di ogni piano si raggiunge dal portone appena riaperto
  const p=PATH.indexOf(id);if(!save.done[id]&&p>0&&FAC.includes(PATH[p-1])){openPorta(id);return}
  // sulla mappa il boss ha la sua tappa: qui si rifà proprio il livello
  if(FAC.includes(id))goTo(id);else{onPath=pending(id);enterLevel(id)}}
function mapCamera(){const pw=Math.max(0,Math.min(4,4-Math.floor(mapPos.y/MPH))),aim=camOf(mapPeek>=0?mapPeek:pw);mapCam+=(aim-mapCam)*.14;if(Math.abs(aim-mapCam)<.4)mapCam=aim;const w=mapPeek>=0?mapPeek:pw;if(w!==mapSign){mapSign=w;mapSignT=110}else if(mapSignT>0)mapSignT--;}
function updateMap(){mapT++;if(mapLookT>0&&--mapLookT===0)mapLook=-1;
  if(mapGoal&&mapT>(mapNew.length?56:18)){const g=mapGoal;walkTo(g);mapGoal=null}
  mapPos.run=mapWay.length>0;let left=mapWay.length>3?3.4:2.4;while(left>0&&mapWay.length){const r=mapWay[0],dx=r.x-mapPos.x,dy=mapY(r)-mapPos.y,d=Math.hypot(dx,dy);if(Math.abs(dx)>1)mapPos.face=dx>0?1:-1;if(d<=left){mapPos.x=r.x;mapPos.y=mapY(r);mapWay.shift();left-=d}else{mapPos.x+=dx/d*left;mapPos.y+=dy/d*left;left=0}}
  mapCamera();
  for(let i=0;i<5;i++)if(jp['Digit'+i]){mapPeek=i;AU.sel()} // 0 = piano terra, 4 = sottotetto
  const dx=(jp.ArrowRight||jp.KeyD?1:0)-(jp.ArrowLeft||jp.KeyA?1:0),dy=(jp.ArrowDown||jp.KeyS?1:0)-(jp.ArrowUp||jp.KeyW?1:0);
  if((dx||dy)&&!mapWay.length&&!mapGoal){const a=ROOMS[mapSel];let best=null,bd=.4;for(const[x,y]of ROADS){let o=x===a.id?nodeOf(y):y===a.id?nodeOf(x):null;if(o&&o.u&&!isOpen(o.u))o=nodeOf((a.id[0]==='j'?'k':'j')+o.w); // finché l'ufficio è segreto non ci si ferma
      if(!o||(FACS[o.id]&&!isOpen(o.id)))continue;const vx=o.x-a.x,vy=mapY(o)-mapY(a),q=(vx*dx+vy*dy)/Math.hypot(vx,vy);if(q>bd){bd=q;best=o}}
    mapPeek=-1;if(best){if(nodeOpen(best.id)){mapLook=-1;AU.sel();walkTo(best.id)}else lookAt(best.id)}}
  if(mapT>12&&(jp.Enter||jp.KeyX||jp.Space))goRoom();else if(jp.Escape||jp.KeyM||jp.KeyP||jp.KeyQ)closeMap()}
function clickMap(x,y){if(hitRect(x,y,104,330,92,26)){closeMap();return}if(hitRect(x,y,4,330,92,26)){goRoom();return}
  if(x>180&&y>MTOP&&y<118){const w=4-Math.floor((y-24)/18);if(w>=0&&w<5){mapPeek=w;AU.sel()}return}if(y<MTOP||y>MTOP+MPH)return;
  let best=null,bd=20;for(const r of ROOMS){const d=Math.hypot(r.x-x,mapY(r)-mapCam+MTOP-4-y);if(d<bd){bd=d;best=r}}if(!best)return;
  if(best.id===ROOMS[mapSel].id&&!mapGoal){if(!best.j)goRoom()}else if(!nodeOpen(best.id))lookAt(best.id);else{mapLook=-1;AU.sel();walkTo(best.id)}}

// ---------- DISEGNO DEI MONDI (2 pixel = 1 unità, dipinti una volta sola) ----------
const mEll=(g,x,y,rx,ry,c)=>{for(let j=-ry;j<ry;j+=2){const w=Math.round(rx*Math.sqrt(1-(j+1)*(j+1)/(ry*ry))/2)*2;R(g,x-w,y+j,w*2,2,c)}};
const mProps=(g,x,y,l)=>paintDecor(g,{decor:l.map(([t,a,b,o])=>({t,x:(x+a)/32,y:(y+b)/32,...o}))});
const FLOORS={
  legno(g,x,y,w,h,r){R(g,x,y,w,h,'#b47c48');for(let j=0;j<h;j+=10){R(g,x,y+j,w,1,'#7c5030');R(g,x,y+j+1,w,1,'#cc9860');for(let i=(j/10&1)*26;i<w;i+=52){R(g,x+i,y+j,1,10,'#7c5030');if(r()<.5)R(g,x+i+3,y+j+3,46,5,'rgba(90,50,30,.13)')}}},
  piastre(g,x,y,w,h,r,a='#dfe6e8',b='#a9bec8'){for(let j=0;j<h;j+=16)for(let i=0;i<w;i+=16){R(g,x+i,y+j,16,16,((i+j)/16&1)?a:b);R(g,x+i,y+j,16,1,'rgba(255,255,255,.35)');R(g,x+i+15,y+j,1,16,'rgba(40,40,70,.18)')}},
  buio(g,x,y,w,h,r){FLOORS.legno(g,x,y,w,h,r);R(g,x,y,w,h,'rgba(24,16,72,.62)')},
  marmo(g,x,y,w,h,r){FLOORS.piastre(g,x,y,w,h,r,'#f0e6d4','#c8a878')}};
// Una stanza vista dall'alto: parete di fondo, pavimento, muri spessi e varco verso il pianerottolo
function mRoom(g,x,y,w,h,o,r){g.save();g.beginPath();g.rect(x,y,w,h);g.clip();FLOORS[o.f](g,x,y+64,w,h-64,r);dither(g,x,y,w,58,o.a,o.b);for(let i=6;i<w;i+=14)R(g,x+i,y,3,58,'rgba(255,255,255,.12)');R(g,x,y+56,w,8,'#5c3828');R(g,x,y+56,w,2,'#c89868');
  const q=g.createLinearGradient(0,y+64,0,y+92);q.addColorStop(0,'rgba(30,14,50,.42)');q.addColorStop(1,'rgba(30,14,50,0)');g.fillStyle=q;g.fillRect(x,y+64,w,28);if(o.p)o.p(g,x,y,w,h,r);mProps(g,x,y,o.d||[]);g.restore();
  for(const[X,Y,ww,hh]of[[x-8,y-8,w+16,8],[x-8,y+h,w+16,8],[x-8,y-8,8,h+16],[x+w,y-8,8,h+16]]){R(g,X,Y,ww,hh,'#2a1c34');R(g,X+2,Y+2,ww-4,hh-4,'#f0e0c8')}
  if(o.v){const[s,Y]=o.v,X=s>0?x+w:x-8;R(g,X-1,Y-22,10,44,'#c89868');R(g,X-1,Y-22,10,4,'#2a1c34');R(g,X-1,Y+18,10,4,'#2a1c34')}}
// Cielo continuo da un piano all'altro: mattina in basso, tramonto sul tetto
const SKY=['#c0e8f0','#98d4f0','#88b8ec','#9c98dc','#d08cb8','#f8a878'];
function mSky(g,w){dither(g,0,0,400,MPH*2,SKY[w+1],SKY[w]);const r=seeded(w*7+2);for(let i=0;i<7;i++){const x=r()*380,y=(r()<.6?r()*50:500+r()*60),n=3+Math.floor(r()*3);for(let k=0;k<n;k++)mEll(g,x+k*16,y+(k&1?-5:0),18,9,'rgba(255,255,255,.5)')}}
function mTree(g,x,y,r,k=1){mEll(g,x,y,26*k,8*k,'rgba(16,30,40,.35)');R(g,x-4*k,y-26*k,8*k,28*k,'#5c3824');R(g,x-4*k,y-26*k,3*k,28*k,'#94623c');leaves(g,x,y-44*k,28*k,24*k,'#2c7440',r,190);leaves(g,x-5*k,y-52*k,19*k,15*k,'#58a848',r,110)}
function mPalm(g,x,y,r){mEll(g,x,y,20,6,'rgba(16,30,40,.35)');for(let i=0;i<46;i+=2){const s=Math.sin(i*.05)*8;R(g,x-4+s,y-i,8,2,i%8?'#8c6038':'#5c3824');R(g,x-4+s,y-i,2,2,'#c09058')}const X=x+6,Y=y-48;for(let a=0;a<7;a++){const an=a/7*6.28+.3;for(let i=0;i<30;i+=2){const px=X+Math.cos(an)*i,py=Y+Math.sin(an)*i*.55+i*i*.018;R(g,px-3,py-2,7,5,a&1?'#2c8048':'#48a850');R(g,px-2,py-2,4,1,'#98d868')}}}
const mShade=(g,x,y,w,h,a)=>R(g,x,y,w,h,`rgba(24,14,60,${a})`);
const WORLD_ART=[
  c=>{const g=c.g,r=seeded(5);mSky(g,0);dither(g,0,56,400,304,'#3c8c48','#5ca850');for(let i=0;i<26;i++)leaves(g,i*16,52+(i%3)*5,20,18,['#1c5434','#2c7440','#3c8c48'][i%3],r,130);dither(g,0,350,400,220,'#5ca850','#6cae58');for(let i=0;i<420;i++){const x=r()*400,y=66+r()*414;R(g,x,y,2,4,r()<.5?'#2c7440':'#88c858');if(r()<.07){R(g,x,y,4,4,['#f8d048','#ff90b8','#fff'][i%3]);R(g,x+1,y+4,2,4,'#2c7440')}}
    // strada, marciapiede e strisce
    R(g,0,474,400,44,'#cdbb9c');for(let i=0;i<400;i+=22)R(g,i,474,1,44,'#a08c70');R(g,0,474,400,2,'#f0e4c8');R(g,0,516,400,4,'#8c8078');R(g,0,520,400,50,'#4c4c5c');for(let i=6;i<400;i+=44)R(g,i,542,24,3,'#d8d0b8');for(let i=0;i<5;i++)R(g,176+i*10,522,6,36,'#f0ead8');
    // stagno con pontile
    mEll(g,104,168,84,46,'#1c4c5c');mEll(g,104,164,80,42,'#2c7ca0');mEll(g,98,156,64,28,'#48a4c4');for(let i=0;i<9;i++)R(g,44+r()*110,136+r()*50,14,2,'#b8ecf4');for(const[x,y]of[[60,178],[146,150],[82,140]]){mEll(g,x,y,11,5,'#2c8048');mEll(g,x-1,y-1,8,3,'#68c058');R(g,x+2,y-6,5,4,'#ff98c0')}R(g,102,176,30,44,'#5c3824');for(let i=0;i<44;i+=8)R(g,103,177+i,28,6,'#b07c48');
    // siepi in alto con il varco
    for(const[a,b,c]of[[66,34,'#7cc058'],[56,27,'#a0d870']])mEll(g,224,114,a,b,c);for(let i=0;i<17;i++){if(i>6&&i<12)continue;const x=18+i*23;leaves(g,x,92+(i%3)*4,24,22,i&1?'#1c5434':'#2c6c3c',r,150)}
    // cancello del giardino
    for(let x=236;x<390;x+=12){R(g,x,318,4,34,'#30303c');R(g,x,318,1,34,'#8890a0');R(g,x-1,314,6,5,'#d8a840')}R(g,232,326,160,3,'#30303c');R(g,232,344,160,3,'#30303c');for(const x of[166,228]){R(g,x,302,12,54,'#b8a08c');R(g,x,302,3,54,'#e8d8c0');R(g,x-2,298,16,6,'#e8d8c0')}
    for(const[x,y,k]of[[350,250,1],[236,214,.8],[36,266,.8],[362,412,.9],[214,150,.7]])mTree(g,x,y,r,k);for(const[x,y]of[[338,190],[256,300],[372,316],[214,262]])mPalm(g,x,y,r);
    // androne e portineria
    mRoom(g,22,336,140,124,{f:'marmo',a:'#e8b888',b:'#c88858',v:[1,430],d:[['mail',8,96],['pot',104,96]]},r);
    R(g,262,380,96,78,'#2a1c34');R(g,265,383,90,72,'#e8c890');R(g,265,383,90,10,'#fff0c8');for(let i=0;i<6;i++){R(g,259+i*17,404,17,18,i&1?'#f8f0e0':'#d04838');mEll(g,267+i*17,422,8,6,i&1?'#f8f0e0':'#d04838')}R(g,276,430,30,26,'#6c4028');R(g,314,430,34,18,'#8cc8e0');R(g,314,430,34,2,'#fff');mEll(g,310,393,8,8,'#b07808');mEll(g,310,393,6,6,'#f8d048');
    for(const x of[30,232,374]){R(g,x,446,4,40,'#30303c');mEll(g,x+2,444,8,7,'#fff0a8')}},
  (c,w)=>mFloor(c,{a:['#f0b8a8','#d88c88'],rooms:[
    {f:'legno',a:'#f4c8b0',b:'#dc9c90',d:[['curtain',12,146],['picture',92,140],['sofa',12,206],['pot',116,208]],p:(g,x,y)=>{mEll(g,x+76,y+136,58,26,'#8c3048');mEll(g,x+76,y+136,52,22,'#c85868');mEll(g,x+76,y+136,38,14,'#e89890')}},
    {f:'legno',a:'#a0d0f0',b:'#80a8dc',d:[['curtain',96,146],['castello',10,176],['cubi',26,218]],p:(g,x,y)=>{mEll(g,x+94,y+140,44,26,'#3c70a8');mEll(g,x+94,y+140,38,22,'#f0c050');mEll(g,x+94,y+140,26,14,'#e87050');for(let i=0;i<6;i++)R(g,x+16+i*20,y+12+(i&1)*16,8,3,'#fff8c0')}},
    {f:'legno',a:'#f0c0d0',b:'#c88ca8',d:[['stoffe',10,154],['manichino',96,150],['macchina',20,218]],p:(g,x,y)=>{R(g,x+34,y+112,76,46,'#f8e8d0');R(g,x+34,y+112,76,3,'#fff');for(let i=0;i<76;i+=8)R(g,x+34+i,y+134,4,2,'#c04870')}},
    {f:'legno',a:'#8878b8',b:'#604c90',d:[['disc',10,152],['disc',56,152,{c:'#58b8d8'}],['curtain',94,146],['piano',30,204]],p:(g,x,y)=>{mEll(g,x+76,y+134,56,22,'#38306c');mEll(g,x+76,y+134,50,18,'#5c50a0')}}],u:1},w),
  (c,w)=>mFloor(c,{a:['#a8c8d8','#7098b0'],rooms:[
    {f:'piastre',a:'#a8dce4',b:'#68a8c0',d:[['picture',90,140],['bath',30,208]],p:(g,x,y,w,h,r)=>{for(const X of[14,60]){R(g,x+X,y,6,60,'#687080');R(g,x+X+1,y,2,60,'#c0c8d8')}R(g,x+10,y+40,54,6,'#8890a0');mEll(g,x+72,y+136,72,52,'rgba(30,110,170,.62)');mEll(g,x+70,y+132,58,38,'rgba(80,180,220,.6)');for(let i=0;i<14;i++)R(g,x+14+r()*110,y+92+r()*84,12,2,'#d8f8ff')}},
    {f:'piastre',a:'#c0e0f0',b:'#88b0d0',d:[['condiz',6,146],['pupazzo',98,166],['pinguini',18,214]],p:(g,x,y,w,h,r)=>{mEll(g,x+70,y+134,56,34,'rgba(210,244,255,.85)');mEll(g,x+66,y+130,40,22,'#f4ffff');for(let i=0;i<40;i++)R(g,x+r()*w,y+66+r()*130,3,3,'#fff')}},
    {f:'legno',a:'#e0cc88',b:'#a88c58',d:[['lavagna',8,150],['bobina',104,168],['banco',12,216]],p:(g,x,y)=>{mEll(g,x+76,y+128,34,18,'#486068');mEll(g,x+76,y+128,28,14,'#78a0a0')}},
    {f:'legno',a:'#e8cc90',b:'#c09858',d:[['curtain',84,146],['boxes',4,146],['boxes',98,210],['boxes',6,216]]}],u:1},w),
  (c,w)=>mFloor(c,{a:['#786890','#50446c'],rooms:[
    {f:'buio',a:'#3c3468',b:'#241c48',d:[['clock',14,156],['bed',14,208]],p:(g,x,y)=>{for(const[X,Y]of[[118,150],[24,140]]){mEll(g,x+X,y+Y,34,16,'rgba(255,210,110,.16)');mEll(g,x+X,y+Y,18,8,'rgba(255,220,130,.3)');R(g,x+X-3,y+Y-14,6,14,'#f0e8d0');mEll(g,x+X,y+Y-18,3,5,'#ffc040')}for(let i=0;i<60;i++)R(g,x+8+i*2,y+92+Math.sin(i*.3)*7,3,3,'#141020')}},
    {f:'legno',a:'#a8d8b8',b:'#70a08c',d:[['cucu',92,140],['pendola',12,176],['sveglie',28,218]],p:(g,x,y)=>{mEll(g,x+78,y+132,48,26,'#7c4c28');mEll(g,x+78,y+132,45,23,'#fff8e0');for(let i=0;i<12;i++)R(g,x+76+Math.cos(i*.5236)*38,y+130+Math.sin(i*.5236)*19,4,3,'#a03828')}},
    {f:'legno',a:'#c0a0e0',b:'#8060b0',d:[['ritratto',14,146],['armadio',54,150],['specchio',94,216],['candelabro',10,216]],p:(g,x,y)=>{mEll(g,x+72,y+130,52,24,'#50307c');mEll(g,x+72,y+130,47,20,'#8858b8');mEll(g,x+72,y+130,32,12,'#c898e0')}},
    {f:'marmo',a:'#e8c060',b:'#b07c30',d:[['curtain',8,146],['curtain',84,146],['statue',10,206],['statue',104,206]],p:(g,x,y)=>{R(g,x+50,y+64,52,170,'#a02838');R(g,x+54,y+64,3,170,'#f0c860');R(g,x+95,y+64,3,170,'#f0c860')}}]},w),
  c=>{const g=c.g,r=seeded(9);mSky(g,4);mEll(g,330,40,30,30,'rgba(255,240,170,.5)');mEll(g,330,40,20,20,'#fff0b0');
    // terrazza chiara con parapetto
    R(g,8,176,384,384,'#171030');R(g,12,180,376,150,'#2a1c34');R(g,14,182,372,146,'#f4e8d8');FLOORS.piastre(g,22,190,356,136,r,'#e0cdb4','#c8b094');mShade(g,22,190,356,8,.25);
    // il ponteggio che sale oltre la terrazza, fino all'ultimo boss
    for(const x of[24,132,240,340]){R(g,x,70,6,130,'#404858');R(g,x,70,2,130,'#c0c8d8')}for(let k=0;k<54;k++){R(g,28+k*2,180-k*1.2,4,4,k%3?'#687084':'#a0a8bc');R(g,244+k*1.8,116+k*1.2,4,4,k%3?'#687084':'#a0a8bc')}R(g,136,122,104,56,'rgba(40,150,90,.3)');for(let i=0;i<104;i+=7)R(g,136+i,122,1,56,'rgba(30,110,70,.5)');for(let j=0;j<56;j+=7)R(g,136,122+j,104,1,'rgba(30,110,70,.5)');
    for(const[x,y,w]of[[14,160,136],[180,116,174]]){R(g,x-1,y-1,w+2,20,'#2a1c34');R(g,x,y,w,17,'#a87038');R(g,x,y,w,3,'#e8b878');R(g,x,y+9,w,1,'#784c28');for(const q of[0,w-14])for(let i=0;i<14;i+=7){R(g,x+q+i,y,4,17,'#f0c020')}}
    R(g,150,130,5,40,'#704828');R(g,170,120,5,50,'#704828');for(let i=0;i<5;i++)R(g,152,126+i*9,22,3,'#d8a058');
    // torrino dell'ascensore con la grande puleggia
    R(g,26,214,132,92,'#2a1c34');R(g,29,217,126,86,'#a8b0b8');R(g,29,217,126,12,'#d8e0e8');for(let i=0;i<126;i+=9)R(g,29+i,217,2,12,'#8c98a4');R(g,29,296,126,7,'#606878');mEll(g,56,264,22,22,'#282c38');mEll(g,56,264,18,18,'#c89020');mEll(g,56,264,13,13,'#383c48');mEll(g,56,264,5,5,'#f0c850');R(g,122,246,24,50,'#383c48');R(g,124,248,20,46,'#5c6878');R(g,133,248,2,46,'#282c38');
    // panni, antenne e serbatoio; il tappeto dell'assemblea
    mProps(g,0,0,[['antenna',194,234],['dish',232,304]]);mEll(g,308,222,58,24,'#502870');mEll(g,308,222,53,20,'#8048a8');for(let i=0;i<3;i++){const x=264+i*34;R(g,x,268,16,4,'#d8a840');R(g,x,254,16,14,'#a87828');R(g,x,272,3,8,'#604018');R(g,x+13,272,3,8,'#604018')}
    // falda di tegole: sotto si nascondono le due stanze
    R(g,2,318,396,42,'#2a1c34');for(let j=0;j<4;j++)for(let i=0;i<33;i++){const x=5+i*12-(j&1)*6,X=Math.max(5,x),w=Math.min(395,x+11)-X;if(w>0){R(g,X,321+j*9,w,9,i+j&1?'#c86c40':'#d07848');R(g,X,321+j*9,w,2,'#f0a070');R(g,X,328+j*9,w,2,'#8c4024')}}
    R(g,170,360,60,130,'#e8dcc8');FLOORS.piastre(g,170,360,60,130,r,'#e8c8a0','#c89868');R(g,184,306,32,56,'#2a1c34');for(let i=0;i<5;i++){R(g,187,310+i*10,26,8,'#d8ccc0');R(g,187,310+i*10,26,3,'#fffaf0')}
    mRoom(g,20,370,142,108,{f:'legno',a:'#e8c898',b:'#c09060',v:[1,428],d:[['abbaino',40,146],['baule',58,104]],p:(g,x,y)=>{for(let k=0;k<58;k++)R(g,x+k,y+58-k,4,4,'#7c4c2c');R(g,x+104,y+6,34,54,'#dcd8d0');R(g,x+104,y+6,4,54,'#f8f4ec');for(let i=8;i<50;i+=9)R(g,x+112,y+6+i,2,2,'#8c8890')}},r);
    mRoom(g,238,370,142,108,{f:'piastre',a:'#b8e0d0',b:'#88b8b0',v:[-1,428],d:[['fornello',50,60],['valigie',74,104]],p:(g,x,y)=>{R(g,x+6,y+4,30,56,'#a87450');R(g,x+6,y+4,3,56,'#d8a880');R(g,x+36,y+50,0,0,'#fff')}},r);
    // cornicione con la balaustra
    dither(g,14,488,372,60,'#e8c0a0','#c89078');for(let i=0;i<372;i+=20)R(g,14+i,488,1,60,'rgba(80,30,40,.25)');R(g,14,488,372,4,'rgba(40,20,50,.35)');mProps(g,0,0,[['pot',40,538],['pot',330,538]]);for(let x=16;x<386;x+=9)R(g,x,532,3,18,'#30303c');R(g,12,528,376,5,'#484858');R(g,12,528,376,2,'#a8b0c8')}];
// Pianta di un piano: quattro appartamenti attorno al pianerottolo, balcone sulla facciata in basso
const FLATS=[[20,272,142,200],[238,272,142,200],[20,56,142,200],[238,56,142,200]];
function mFloor(c,o,w){const g=c.g,r=seeded(c.height+o.rooms.length*7);mSky(g,w);R(g,8,44,384,512,'#171030');R(g,170,48,60,440,'#e8dcc8');FLOORS.piastre(g,170,48,60,440,r,'#f0e8dc','#c0b0a8');
  // scale verso il piano dopo
  R(g,170,40,60,56,'#2a1c34');for(let i=0;i<6;i++){R(g,176+i,42+i*9,48-i*2,8,'#d8ccc0');R(g,176+i,42+i*9,48-i*2,3,'#fffaf0')}mShade(g,170,96,60,8,.3);
  FLATS.forEach(([x,y,w,h],i)=>{const q=o.rooms[i];mRoom(g,x,y,w,h,{...q,v:[i&1?-1:1,i<2?408:224]},r)});
  // lo sgabuzzino dell'ufficio segreto, ricavato fra due appartamenti
  if(o.u){R(g,226,252,72,64,'#2a1c34');R(g,229,255,66,58,'#f0e0c8');R(g,233,259,58,50,'#8c8478');FLOORS.piastre(g,233,275,58,34,r,'#c8d0c0','#a0a898');R(g,233,259,58,16,'#98a498');for(const[X,n]of[[238,3],[270,4]])for(let i=0;i<n;i++){R(g,X+(i&1)*2,276-i*4,18,4,'#584838');R(g,X+(i&1)*2+1,276-i*4,16,3,i&1?'#e8d8a8':'#f8f0e0')}R(g,224,274,10,28,'#c89868');R(g,224,274,10,3,'#2a1c34');R(g,224,299,10,3,'#2a1c34')}
  // balcone con ringhiera e vasi
  dither(g,14,488,372,60,o.a[0],o.a[1]);for(let i=0;i<372;i+=20)R(g,14+i,488,1,60,'rgba(80,30,40,.25)');R(g,14,488,372,4,'rgba(40,20,50,.35)');mProps(g,0,0,[['pot',40,536],['pot',84,536],['pot',290,536],['pot',334,536]]);for(let x=16;x<386;x+=9)R(g,x,532,3,18,'#30303c');R(g,12,528,376,5,'#484858');R(g,12,528,376,2,'#a8b0c8')}

const MAPC=[];
function mapArt(w){if(!MAPC[w]){MAPC[w]=mk(400,MPH*2);WORLD_ART[w](MAPC[w],w)}return MAPC[w]}
// Pietre e piazzole si disegnano una volta sola e poi si copiano
const MSPR={};
function mapSprite(k,l){if(MSPR[k])return MSPR[k];const c=mk(28,24);for(const[rx,ry,q,o]of l){c.g.fillStyle=q;c.g.beginPath();c.g.ellipse(14,11+o*2,rx*2,ry*2,0,0,7);c.g.fill()}return MSPR[k]=c}
function mapStep(x,y,on,k){if(!on){B2(x-1,y-1,2,2,'rgba(50,28,60,.5)');return}const s=k?3:2.5,c=mapSprite('p'+s,[[s+1,s*.7+1,'#3c2430',.5],[s,s*.7,'#fff0c8',0]]);cx.drawImage(c,x-7,y-5.5,14,12)}
function mapPad(x,y,c,hi){let m=MSPR[c[0]];if(!m){m=MSPR[c[0]]=mk(52,40);for(const[rx,ry,q,o]of[[12,8,'#171030',1.5],[11,7,c[2],1],[10.5,6.2,c[0],-.5],[8,4.2,c[1],-.8]]){m.g.fillStyle=q;m.g.beginPath();m.g.ellipse(26,20+o*2,rx*2,ry*2,0,0,7);m.g.fill()}}cx.drawImage(m,x-13,y-10,26,20);if(hi){cx.strokeStyle=hi;cx.lineWidth=1.5;cx.beginPath();const p=1+Math.sin(frame*.1)*.12;cx.ellipse(x,y,13.5*p,9*p,0,0,7);cx.stroke()}}
const PADS={todo:['#f8b820','#ffe880','#a05808'],done:['#38a858','#90e890','#186038'],shut:['#8c8498','#b8b0c0','#544c64'],boss:['#d83828','#ff8868','#781410'],shop:['#3888c8','#90d0f8','#184878']};
function mapLock(x,y){B2(x-4.5,y-3.5,9,7,'#171030');B2(x-3.5,y-2.5,7,5,'#f0c040');B2(x-3.5,y-2.5,7,1,'#fff0a0');B2(x-3.5,y-7,7,1,'#171030');B2(x-3,y-6.5,1.5,3.5,'#d8dce8');B2(x+1.5,y-6.5,1.5,3.5,'#d8dce8');B2(x-3,y-6.5,6,1.5,'#d8dce8')}
function mapNode(r,y,next){const id=r.id,x=r.x,o=nodeOpen(id),d=nodeDone(id),sec=FACS[id];if(r.j){mapStep(x,y,o,1);return}
  if(sec&&!o){if(nodeOpen(sec.dove==='DALLA NONNA'?'nonna':'scatoloni')){mapPad(x,y,PADS.shut);ptxt('?',x-2.5,y-5,'#fff')}return}
  const hot=id===next;mapPad(x,y,id==='shop'?PADS.shop:!o?PADS.shut:d?PADS.done:isBoss(id)?PADS.boss:PADS.todo,hot?(frame%30<18?'#fff8c0':'#f8c028'):null);
  if(isBoss(id)){if(d)medal(x,y-3,5,save.boss[id]);else{mapBoss(id,x+(ROOMS[mapSel]===r&&!mapWay.length&&!mapGoal?19:0),y,o);if(!o)mapLock(x,y+4)}return}
  if(!o){mapLock(x,y);return}
  if(id==='shop')icon(ITEM.coin[0],x-4.5,y-6);else if(FAC.includes(id))icon(ITEM.hammer,x-5,y-8,.75);else if(sec)ptxt('!',x-2.5,y-4,'#fff');else ptxt(PATH.filter(k=>INT.includes(k)&&nodeOf(k).w===r.w).indexOf(id)+1,x-2.5,y-4.5,'#fff');
  if(d)for(let k=0;k<3;k++)star(x-8+k*8,y+11+(k===1?1:0),3.2,k<Math.floor(save.done[id]),save.hard[id]>k)}
function mapBoss(id,x,y,o){cx.save();const k=Math.floor(frame/16);if(id==='b_general'&&!o){cx.restore();ptxt('?',x-5,y-20,'#fff',{z:2});return}
  if(id==='b_siepe')cx.drawImage(HEDGE,x-15+Math.sin(frame*.04),y-36,30,40);else if(id==='b_gatto')blitS(FOE.catSit[0],x,y+1,false,1.25);else blitS(BSPR[id].idle[k%BSPR[id].idle.length],x,y+1,false,1);
  if(id==='b_siepe')for(const e of[-5,4]){B2(x+e-1,y-26,5,4,'#0c1c14');B2(x+e,y-25,3,2,'#f8e040')}cx.restore()}
// Un condomino saluta dalle stanze già sistemate
const FREED={androne:0,nonna:0,gemelli:4,sarta:1,musicista:1,allagato:2,congelato:2,inventore:4,scatoloni:3,buio:1,orologiaio:1,stregata:3,lusso:3,mansarda:0,monolocale:1,macchine:2};
function drawMap(){const next=mapNext(ROOMS[mapSel].id),top=MTOP-Math.round(mapCam*2)/2;
  cx.save();cx.beginPath();cx.rect(0,MTOP,W,MPH);cx.clip();
  for(let w=0;w<5;w++){const Y=top+(4-w)*MPH;if(Y>MTOP+MPH||Y+MPH<MTOP)continue;cx.drawImage(mapArt(w),0,Y,200,MPH)}
  for(const[a,b]of ROADS){const A=nodeOf(a),C=nodeOf(b);if((FACS[a]&&!isOpen(a))||(FACS[b]&&!isOpen(b)))continue;const x0=A.x,y0=top+mapY(A),x1=C.x,y1=top+mapY(C);if(Math.min(y0,y1)>MTOP+MPH||Math.max(y0,y1)<MTOP)continue;
    const L=Math.hypot(x1-x0,y1-y0),n=Math.max(1,Math.round((L-(A.j?6:14)-(C.j?6:14))/8)),s=(A.j?6:14)/L,e=1-(C.j?6:14)/L,on=nodeOpen(a)&&nodeOpen(b),fr=on&&(mapNew.includes(a)||mapNew.includes(b));for(let i=0;i<=n;i++){const t=s+(e-s)*i/n;mapStep(x0+(x1-x0)*t,y0+(y1-y0)*t,on&&(!fr||mapT>22+i*4))}}
  const vis=ROOMS.map(r=>[r,top+mapY(r)]).filter(([,y])=>y>MTOP-20&&y<MTOP+MPH+40).sort((p,q)=>p[1]-q[1]);
  for(const[r,y]of vis){mapNode(r,y,next);const f=FREED[r.id];if(f!==undefined&&nodeDone(r.id))blitS(NPCS[f].wave[Math.floor(frame/12+f)%4],r.x+(r.x<100?-26:26),y+24,r.x>100,.8)}
  // la prossima tappa è segnata da una freccia che rimbalza
  const nx=next&&nodeOf(next);if(nx&&next!==ROOMS[mapSel].id){const X=nx.x,Y=top+mapY(nx)-(isBoss(next)?46:16)+Math.sin(frame*.14)*2;for(const[d,q]of[[1,'#171030'],[0,'#f8d048']])for(let i=0;i<6+d;i++)B2(X-6-d+i,Y-d+i,12+d*2-i*2,1.2,q)}
  heroes.slice().reverse().forEach((h,i,l)=>{const lead=i===l.length-1,x=mapPos.x-(lead?0:mapPos.face*11),y=top+mapPos.y+2,A=HERO[two()?h.ci:selChar],F=mapPos.run?A.run[Math.floor(frame/5+i*3)%A.run.length]:A.idle[Math.floor(frame/14+i)%A.idle.length];cx.fillStyle='rgba(20,10,40,.4)';cx.beginPath();cx.ellipse(x,y,7,2.6,0,0,7);cx.fill();blitS(F,x,y,mapPos.face<0,1)});
  cx.restore();
  // cartello all'arrivo in un piano
  if(mapSignT>0){const a=Math.min(1,mapSignT/20,(111-mapSignT)/10),n=PIANI[mapSign],w=Math.max(96,n.length*12+20);cx.globalAlpha=a;frameBox(W/2-w/2-8,MTOP+118,w,40,'#c84828','#f8d048');ptxt(['SI COMINCIA DAL','SI SALE AL','SI SALE AL','SI SALE AL','SI SALE NEL'][mapSign],W/2-8,MTOP+123,'#ffe0a0',{al:'c'});ptxt(n,W/2-8,MTOP+137,'#fff',{al:'c',z:2});cx.globalAlpha=1}
  // barra in alto: piano, stelle e monete
  const vw=Math.max(0,Math.min(4,4-Math.round(mapCam/MPH)));B2(0,0,W,MTOP,INKC);B2(0,0,W,MTOP-1,'#403458');B2(0,0,W,1,'#786898');B2(0,MTOP-2,W,1,'#f8c028');ptxt(PIANI[vw],5,5,'#f8d048');
  {const ks=ROOMS.filter(r=>NEED[r.id]&&r.w===vw&&!FACS[r.id]).map(r=>r.id);star(116,8,4.5,true);ptxt(ks.reduce((a,k)=>a+Math.floor(save.done[k]||0),0)+'/'+ks.length*3,124,5);icon(ITEM.coin[0],158,3);ptxt(save.coins,169,5,'#f8d048')}
  // il palazzo in piccolo: cinque piani, si toccano per guardarli
  for(let w=0;w<5;w++){const y=24+(4-w)*18,on=nodeOpen('f'+(w+1)),k=save.boss[['b_siepe','b_gatto','b_idraulico','b_ispettore','b_general'][w]];B2(181,y-1,16,17,INKC);B2(182,y,14,15,w===vw?'#f8c028':k?'#38a858':on?'#8870b0':'#304880');B2(182,y,14,1.5,'rgba(255,255,255,.4)');ptxt('T123S'[w],186.5,y+4,'#fff')}
  // riquadro in basso: dove sono e che cosa mi aspetta
  const s=mapLook>=0?mapLook:mapGoal?mapIdx(mapGoal):mapSel,r=ROOMS[s],id=r.id,o=nodeOpen(id),d=nodeDone(id);B2(0,300,W,56,INKC);B2(0,301,W,55,'#403458');B2(0,301,W,1,'#f8c028');ptxt(nodeName(id),W/2,307,'#f8d048',{al:'c'});
  ptxt(!o?nodeWhy(id):r.j?'SCEGLI DOVE ANDARE':id==='shop'?'SPENDI LE TUE MONETE':isBoss(id)?(d?'SCONFITTO! RIVINCITA?':'TI ASPETTA IL BOSS!'):!d?(FAC.includes(id)?'RIPARA DA FUORI: '+PIANI[r.w]:'DA RISTRUTTURARE'):'STELLE '+Math.floor(save.done[id])+'/3 - SI PUÒ RIFARE',W/2,319,o?'#fff':'#ff9070',{al:'c'});
  button(press('ENTRA','X: ENTRA'),8,334,88,o&&!r.j&&mapLook<0?'#187048':'#504a5c');button(press('SCALA','ESC: SCALA'),104,334,88,'#405898')}
