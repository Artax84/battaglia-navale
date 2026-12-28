// ============================================================
// GLI UFFICI — Ufficio tecnico (timbri in ordine, sportelli che chiudono)
// e Genio civile (crepe da puntellare prima che scada l'ispezione)
// ============================================================
FIXES.stamp={n:'TIMBRO',t:60,pts:200};FIXES.crack={n:'PUNTELLO',t:60,pts:200};
Object.assign(LV_NAMES,{ufficio:'UFFICIO TECNICO',genio:'GENIO CIVILE'});
Object.assign(STYLE,{
  ufficio:{w:['#c8d0b8','#98a890'],f:['#d8d8c8','#587068','#88a898'],s:['#88888c','#7c7c84'],p:'righe',k:'legno',amb:'#b4b4b0'},
  genio:{w:['#b8b0a8','#847c80'],f:['#c8c4bc','#706868','#989090'],s:['#908888','#847c7c'],p:'muffa',amb:'#a8a0a8'}});
Object.assign(SONGS,{ufficio:[[262,0,262,294,262,0,247,262,220,0,220,247,262,0,196,0],210],genio:[[196,0,196,233,196,0,185,196,175,0,175,208,196,185,175,156],135]});
HAZ.press={per:230,on:34,w:22};
const IMPIEGATI=(()=>{const L=o=>buildSet({skin:'#e8c098',hair:'#706058',shoes:'#282020',bw:6.4,...o},['run','idle','act']);return[
  L({shirt:'#7088a0',pants:'#403c50',tie:true,kind:'none',hat:'#333'}),L({shirt:'#f0f0f0',pants:'#506078',tie:true,kind:'cap',hat:'#f8f8f8'})]})();
Object.assign(LEVELS,{
ufficio(){const L=flat('ufficio',46,36,170),A=33,B=26,C=19,D=12;L.dmg=.35;
  L.box(1,B,44,1).box(1,C,44,1).box(1,D,44,1);
  L.box(22,27,1,6).box(28,20,1,6).box(16,13,1,6).box(30,3,1,9);
  for(const[x,y]of[[12,B],[36,B],[4,C],[24,C],[40,C],[10,D],[34,D]])L.box(x,y,1,7,'H');
  L.signs.push({x:4,y:A,s:'SERVONO 4 TIMBRI,\nNELL\'ORDINE GIUSTO'},{x:14.4,y:A,s:'IL TIMBRO TREMA:\nSTA PER SCENDERE'},{x:14.6,y:B,s:'BOLLI: TERZO PIANO\nFIRMA: PIANO TERRA'},{x:26.4,y:C,s:'USCITA: DI SOPRA\nFIRMA: DI SOTTO'},{x:39.4,y:D,s:'SENZA 4 TIMBRI\nNON SI ESCE'});
  L.fix.push({t:'stamp',x:18,y:A,n:'PROTOCOLLO',ph:0},{t:'stamp',x:23,y:D,n:'BOLLI',ph:90},{t:'stamp',x:41,y:A,n:'FIRMA',ph:200},{t:'stamp',x:18.6,y:B,n:'COPIE',ph:300});
  L.folk.push({x:28.6,y:D,k:0},{x:43,y:B,k:3},{x:1.6,y:C,k:2});
  const hard=selDiff===2; // i pericoli in più solo a chi li ha chiesti
  for(const[x,y,h,ph]of[[8.6,A,6,0],[15,D,9,20],[31,A,6,90],[37,D,9,70],...hard?[[8,B,6,60],[13.4,C,6,0],[18.5,D,9,110],[30,C,6,40],[33,B,6,0]]:[]])L.haz.push({t:'press',x,y,h,ph});
  L.haz.push({t:'amp',x:17.6,y:C,d:1,ph:50});if(hard)L.haz.push({t:'amp',x:24.2,y:A,d:1});
  L.foes.push({t:'usciere',x:28,y:C,r:[26,33]},{t:'usciere',x:17,y:D,r:[13,20]});
  L.extra=[{t:'usciere',x:20,y:B,r:[15,23]},{t:'usciere',x:38,y:A,r:[33,43]},{t:'rat',x:7,y:C,r:[5,12]},{t:'usciere',x:36,y:D,r:[33,41]},{t:'rat',x:38,y:B,r:[29,42]}];
  L.row(32,6,7,10,26,28,29,38).row(25,6,9,10,22,30,31,38,39).row(18,6,7,20,21,22,36,37,43).row(11,12,13,20,21,25,26,32,35,36);
  L.pups.push({x:43,y:18,t:'coffee'},{x:2,y:25,t:'cannolo'},{x:28.4,y:32,t:'hammer'});
  L.flags.push({x:21,y:B},{x:12,y:D},{x:38.4,y:B});L.exit={x:42.4,y:D,wall:1};
  lamps(L,[5,28.6],[17,28.6],[27,28.6],[38,28.6],[8,21.6],[20,21.6],[33,21.6],[42,21.6],[7,14.6],[21,14.6],[31,14.6],[42,14.6],[5,6],[17,6],[26,6],[36,6]);
  L.decor=[{t:'notice',x:5.6,y:A},{t:'shelfb',x:1.2,y:A},{t:'clock',x:20.6,y:A},{t:'shelfb',x:26,y:A},{t:'shelfb',x:43,y:A},{t:'files',x:1.4,y:B},{t:'clock',x:25.8,y:B},{t:'shelfb',x:29.4,y:B},{t:'files',x:41,y:B},{t:'files',x:6,y:C},{t:'shelfb',x:20,y:C},{t:'files',x:37,y:C},{t:'shelfb',x:43,y:C},{t:'files',x:1.4,y:D},{t:'shelfb',x:4.6,y:D},{t:'clock',x:21,y:D},{t:'files',x:25,y:D},{t:'notice',x:31.6,y:D},{t:'pot',x:44,y:D}];
  return L},
genio(){const L=flat('genio',84,24,75),G=21,C=(x,y)=>L.movers.push({kind:'crumble',x:x*T,y:y*T,y0:y*T,w:32,t:0});L.dmg=1.6;
  L.insp={t:Math.round(95*60*[1.35,1,.8][selDiff])};L.quake=1;
  L.signs.push({x:4,y:G,s:'ISPEZIONE A SORPRESA!\nPUNTELLA LE CREPE'},{x:11.4,y:G,s:'QUANDO TREMA, OCCHIO\nAI CALCINACCI'},{x:78,y:15,s:'FIRMO SOLO SE\nREGGE TUTTO'});
  L.box(14,G,8,2,'.').box(14,22,8,1,'^');C(15.2,20);C(18.8,19);
  L.box(26,19,3,2).box(29,17,3,4).box(34,15,3,1,'=').box(38,13,10,1,'=').box(47,13,1,8,'H');
  L.box(52,G,10,2,'.').box(52,22,10,1,'^');C(53.2,20);C(56.2,19);C(59.4,20);
  L.box(65,19,2,2).box(67,17,3,4).box(70,15,13,6);
  L.fix.push({t:'crack',x:7.6,y:G},{t:'crack',x:42,y:13},{t:'crack',x:38,y:G},{t:'crack',x:63,y:G},{t:'crack',x:73,y:15});
  L.folk.push({x:45,y:13,k:0},{x:33.6,y:G,k:2});
  L.foes.push({t:'rat',x:43,y:G,r:[35,46]},{t:'bat',x:25,y:12,r:4},{t:'pigeon',x:57,y:13,r:4});L.extra=[{t:'rat',x:76,y:15,r:[71,77]},{t:'bat',x:40,y:9,r:5}];
  L.row(20,10,12,24).row(18,16,27).row(17,19,20).row(15,30).row(13,35).row(11,40,41,44).row(20,40,41,50).row(17,57).row(18,60).row(17,65).row(15,68).row(13,71,75,76);
  L.pups.push({x:36,y:20,t:'coffee'},{x:57,y:16,t:'arancina'});L.flags.push({x:24,y:G},{x:49.6,y:G},{x:71.4,y:15});L.exit={x:81,y:15,wall:1};L.perito={x:79.6,y:15};
  lamps(L,[4,13],[11,12],[24,9],[33,9],[43,7],[41,16],[50,12],[63,12],[72,8],[80,8]);
  L.decor=[{t:'files',x:1.4,y:G},{t:'boxes',x:22.4,y:G},{t:'plan',x:9.6,y:G},{t:'plan',x:39,y:13},{t:'shelfb',x:44,y:G},{t:'pillar',x:49,y:G,top:3},{t:'pillar',x:12.6,y:G,top:3},{t:'plan',x:75,y:15}];
  return L}});

// ---------- REGOLE ----------
const nextStamp=L=>L.fix.find(f=>f.t==='stamp'&&!f.done);
// Lo sportello lavora quasi sei secondi e fa una pausa di poco più di uno
const deskShut=f=>(lvT+(f.ph||0))%420>340;
// Perché adesso non si può lavorare lì ('' = si può)
function refuse(L,r){if(r.t!=='stamp')return'';const n=nextStamp(L);return n&&n!==r?'PRIMA: '+(L.fix.indexOf(n)+1)+' '+n.n:deskShut(r)?'PAUSA CAFFÈ...\nTORNO SUBITO':''}
function exitShut(L){const n=L.fix.filter(f=>!f.done&&(f.t==='stamp'||f.t==='crack')).length;return!n?'':L.insp?(n>1?'MANCANO '+n+' PUNTELLI':'MANCA UN PUNTELLO'):(n>1?'MANCANO '+n+' TIMBRI':'MANCA UN TIMBRO')}
function noWay(s,x,y,stop){if(!bubble){AU.nope();bubble={s,x,y,t:80}}if(goal&&mine(P)){if(stop)goal=null;else goal.n=0}} // alla pausa caffè si aspetta, senza rinunciare
function officeDone(L,r){if(r.t==='stamp'){doShake(3);AU.stomp();const n=nextStamp(L);bubble={s:n?'ORA: '+(L.fix.indexOf(n)+1)+' '+n.n:'PRATICA COMPLETA!\nVAI ALL\'USCITA',x:r.px+8,y:r.py-62,t:150}}
  if(r.t==='crack'&&L.insp&&!exitShut(L)){L.insp.ok=1;L.shots=[];doFlash('#80ffa0',6);AU.pwup();bubble={s:'AGIBILE!\nVAI A FAR FIRMARE',x:r.px+8,y:r.py-56,t:170}}}
function updateOffice(L){const I=L.insp;if(!I||I.ok)return;
  if(I.t%60===0&&I.t<=900&&I.t>0)AU.sn(I.t<=300?880:660,.06);
  if(--I.t<=0){doShake(9);doFlash('#c0b0a0',10);AU.stomp();for(const h of heroes)sparkType(h.x+5,h.y,'#c0b8b0',24,'dust');state='iover';resT=0;AU.stop();AU.over();saveHi();return}
  // scossa ogni 10 secondi: prima cade la polvere, poi i calcinacci
  const q=lvT%600;if(q===520){AU.warn();for(const h of heroes)for(const d of selDiff===2?[-46,h.vx*34,52]:[h.vx*30]){const x=Math.max(T+8,Math.min((L.w-1)*T-8,h.x+5+d));L.shots.push({k:'deb',w:58+Math.abs(d)*.3,x,y:ceilAt(L,x,h.y)*T+5,y0:0,vx:0,vy:.4,n:0})}}
  if(q>520&&q<590&&frame%8===0)doShake(1.5)}

// ---------- DISEGNO ----------
function drawOfficeFix(r){const x=r.px+8,y=r.py,g=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a,y+b,w,h)},L=world,i=L.fix.indexOf(r),mark=()=>{const b=Math.sin(frame*.1)*1.5;g(-5,-70+b,10,10,'#140c1c');g(-4,-69+b,8,8,'#f04028');ptxt('!',x-2.5,y-68.5+b,'#fff',{sh:null})};
  if(r.t==='stamp'){const shut=!r.done&&deskShut(r),nx=nextStamp(L)===r;
    g(-20,-42,40,42,'#38281c');g(-19,-41,38,40,'#906840');g(-19,-41,38,2,'#d0a070');g(-15,-37,30,21,'#203038');
    if(shut){for(let k=0;k<7;k++){g(-15,-37+k*3,30,3,'#707888');g(-15,-37+k*3,30,1,'#a8b0c0')}g(-13,-31,26,9,'#f8f4e8');ptxt('CAFFÈ',x,y-30,'#a03028',{al:'c',sh:null})}
    else{g(-15,-37,30,21,'#486878');cx.save();cx.beginPath();cx.rect(x-15,y-37,30,21);cx.clip();const A=IMPIEGATI[0];blit(A.idle[Math.floor(frame/14+i)%A.idle.length],x,y-6);cx.restore();g(-12,-36,2,19,'rgba(255,255,255,.25)');g(-8,-36,1,19,'rgba(255,255,255,.2)')}
    g(-22,-17,44,4,'#38281c');g(-22,-17,44,2,'#e8c088');g(-14,-11,28,9,'#785030');
    g(8,-23,7,2,'#282028');g(10,-28,3,5,'#a03028');g(-14,-20,12,3,'#f8f4e8');g(-13,-22,11,2,'#e8e0c8');
    const w=(r.n.length+2)*6+6;g(-w/2,-56,w,12,'#140c1c');g(-w/2+1,-55,w-2,10,r.done?'#187048':nx?'#c03028':'#505868');ptxt((i+1)+' '+r.n,x,y-53,'#fff',{al:'c',sh:null});
    if(r.done){cx.save();cx.translate(x,y-27);cx.rotate(-.2);cx.strokeStyle='#40e070';cx.lineWidth=1.5;cx.strokeRect(-14,-6,28,12);ptxt('OK',0,-4,'#40e070',{al:'c',sh:null});cx.restore()}else if(nx&&!(r.prog>0))mark();return}
  // crepa: si allarga col passare del tempo
  const I=L.insp,k=r.done?.35:I?1-Math.min(1,I.t/5700)*.6:.6;
  let a=0,b=-46;cx.fillStyle='#281c20';for(let q=0;q<15;q++){const w=(1.5+Math.sin(q*.45)*4)*k+1;cx.fillRect(x+a-w/2,y+b,w,3.2);if(q%4===2)for(let j=1;j<4+k*5;j++)cx.fillRect(x+a+(q&1?-1:1)*(w/2+j*1.6),y+b-j*(q%3?.8:-.7),2,1.5);a+=Math.sin(q*2.3+i)*3;b+=3}
  if(r.done){g(-20,-46,40,5,'#402818');g(-20,-46,40,3,'#c89050');for(const s of[-15,11]){g(s,-41,5,41,'#381820');g(s+1,-41,3,41,'#d84030');g(s+1,-41,1,41,'#ff9070');g(s-1,-24,7,3,'#d8d8e0');g(s-2,-2,9,2,'#282028')}}
  else{if(frame%16<8)g(Math.sin(frame)*6,-20+frame%20,2,2,'#d8d0c0');if(!(r.prog>0))mark()}}
function drawPress(z,x,y){const p=hazPhase(z),n=(lvT+(z.ph||0))%HAZ.press.per-(HAZ.press.per-HAZ.press.on),top=y-z.h*T,d=p===2?Math.min(1,n/5)*Math.min(1,(HAZ.press.on-n)/9):0,X=x+(p===1?(frame&2)-1:0),Y=top+16+(z.h*T-16)*d,b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(X+a,c,w,h)};
  b(-15,y-1.5,30,1.5,p?'#e03828':'#803838');b(-4,top,8,Math.max(0,Y-top-14),'#301818');b(-3,top,6,Math.max(0,Y-top-14),'#a04830');b(-3,top,2,Math.max(0,Y-top-14),'#e08860');b(-9,Y-16,18,5,'#301818');b(-8,Y-15,16,3,'#c06040');b(-14,Y-11,28,9,'#201820');b(-13,Y-10,26,7,'#584c60');b(-13,Y-10,26,2,'#a098b0');b(-13,Y-3,26,3,'#d02838');
  if(p===2&&n<7&&n>3)sparkType(x,y,'#e8dcc8',3,'dust');if(d===1){cx.save();cx.translate(x,Y-24);ptxt('RESPINTO',0,0,'#ff5040',{al:'c'});cx.restore()}}
function drawPrinter(z,x,y){const k=(lvT+(z.ph||0))%110>98?1:0,b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x+a,y+c,w,h)};b(-13,-28-k,26,28+k,'#201c28');b(-12,-27-k,24,26+k,'#b8bcc0');b(-12,-27-k,24,2,'#f0f4f8');b(-8,-35-k,16,8,'#f8f4e8');b(-10,-20,20,5,'#282830');b(-10,-11,20,8,'#8c9098');b(6,-25-k,4,2,k?'#ff5050':'#40c060')}
function drawOfficeShot(s,b){const X=Math.round(s.x),Y=Math.round(s.y);if(s.k==='deb'){if(s.w>0){for(let i=0;i<4;i++)b(X-5+i*3,Y+(frame*1.5+i*9)%26,1.5,2,'#d8d0c0');b(X-4+(frame&2)-1,Y-4,8,5,'#605858')}else{b(X-6,Y-6,12,11,'#302428');b(X-5,Y-5,10,9,'#a89890');b(X-5,Y-5,10,2,'#e0d4c8');b(X+1,Y,4,4,'#a85c40')}return true}
  if(world.theme==='ufficio'){cx.save();cx.translate(X,Y);cx.rotate(Math.sin(s.n*.15)*.4);b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(a,c,w,h)};b(-6,-7,12,14,'#302830');b(-5,-6,10,12,'#fffaf0');for(let i=0;i<4;i++)b(-3,-4+i*2.5,6,1,'#8088a0');cx.restore();return true}return false}
function drawUsciere(o){blit(IMPIEGATI[0].run[Math.floor(o.n/5)%IMPIEGATI[0].run.length],o.x+o.w/2,o.y+o.h+1,o.d<0);const x=o.x+o.w/2+o.d*7,y=o.y+9;for(let i=0;i<5;i++){cx.fillStyle=i&1?'#e8d8a8':'#f8f8f0';cx.fillRect(x-5+(i%3-1),y-i*2.5,10,2.5)}if(o.n%200<70&&heroes.some(h=>Math.abs(h.x-o.x)<75&&Math.abs(h.y+h.h-o.y-o.h)<30))say('TORNI DOMANI',o.x+o.w/2,o.y-6)}
function drawOffice(L){if(L.perito){const p=L.perito;blit(IMPIEGATI[1].idle[Math.floor(frame/16)%IMPIEGATI[1].idle.length],p.x*T,p.y*T+1,true)}
  // freccia ai bordi verso il prossimo sportello o la crepa più vicina
  const h=camHero(),t=nextStamp(L)||(L.insp&&L.fix.filter(f=>!f.done).sort((a,b)=>Math.abs(a.px-h.x)-Math.abs(b.px-h.x))[0])||L.exit;if(!t||!(L.insp||L.theme==='ufficio'))return;
  const X=(t.px===undefined?t.x*T:t.px)+8-cam.x,Y=(t.py===undefined?t.y*T:t.py)-24-cam.y,vh=viewH();if(X>8&&X<W-8&&Y>30&&Y<vh-8)return;
  const x=Math.max(13,Math.min(W-13,X))+cam.x,y=Math.max(44,Math.min(vh-26,Y))+cam.y,a=Math.atan2(Y+cam.y-y,X+cam.x-x)||0,k=Math.sin(frame*.12)*1.5;cx.save();cx.translate(x,y);cx.rotate(a);for(const[q,c]of[[9,'#140c1c'],[6.5,'#f8c028']]){cx.fillStyle=c;cx.beginPath();cx.moveTo(q+k,0);cx.lineTo(-q*.7+k,-q);cx.lineTo(-q*.7+k,q);cx.fill()}cx.restore()}
const inspText=I=>{const s=Math.max(0,Math.ceil(I.t/60));return I.ok?'AGIBILE':'ISP '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const inspCol=I=>I.ok?'#58f070':I.t<900&&frame%30<15?'#ff5038':I.t<1800?'#f8a050':'#fff';

// ---------- UNA MANO DAI CONDÒMINI ----------
// Solo negli uffici, che sono livelli bonus: chi perde di nuovo riparte con più vite, più tempo e poi il casco (non in difficile)
let stuck={id:'',n:0};
function lendHand(id){if(id!=='ufficio'&&id!=='genio')return;stuck=stuck.id===id?{id,n:stuck.n+1}:{id,n:1};const k=selDiff===2?0:Math.min(4,stuck.n-1);if(!k)return;lives+=k;
  if(world.insp&&!world.insp.ok)world.insp.t+=k*1200;hammerCount+=k;if(k>1)heroes.forEach(h=>h.shield=true);bubble={s:'I CONDÒMINI\nTI AIUTANO! +'+k,x:P.x+5,y:P.y-22,t:150}}

// ============================================================
// SPORTELLI DEI POTERI — gli uffici sono facoltativi: l'ingresso si trova dentro un livello
// e chi finisce l'ufficio ottiene una facoltà permanente
// ============================================================
const FACS={ufficio:{n:'PERMESSO DI COSTRUIRE',d:'RIPARI PIÙ IN FRETTA',dove:'DALLA NONNA'},
  genio:{n:'NULLA OSTA',d:'SECONDO SALTO IN ARIA',dove:'DAGLI SCATOLONI'}};
// (le prove e i vecchi salvataggi possono non avere ancora questi due elenchi)
const hasFac=id=>!!(save.fac&&save.fac[id]),foundOffice=id=>!!(save.trov&&save.trov[id]);
function markOffice(k,id){(save[k]=save[k]||{})[id]=1}
function grantFac(id){if(!FACS[id]||hasFac(id))return null;markOffice('fac',id);return id}
// Chi aveva già finito un ufficio lo ritrova aperto, con la sua facoltà
function migrateOffices(){let ch=0;for(const k in FACS)if(save.done[k]&&!(foundOffice(k)&&hasFac(k))){markOffice('trov',k);markOffice('fac',k);ch=1}if(ch)writeSave()}
migrateOffices();
// Arrivare alla porta segreta basta a scoprirla: da allora l'ufficio resta aperto dalla scala
function foundSecret(L,d){if(L.foundNow)return;L.foundNow=true;if(foundOffice(d.id))return;markOffice('trov',d.id);writeSave();floatText(d.x-36,d.y-66,'SEGRETO TROVATO!','#f8d048');AU.pwup();doFlash('#fff',4)}
function watchSecret(L){if(!L.secret||L.foundNow)return;const d=L.doors.find(d=>d.secret);if(d&&heroes.some(h=>Math.abs(h.x+h.w/2-d.x)<34&&Math.abs(h.y+h.h-d.y)<8))foundSecret(L,d)}
// La porta segreta è un'uscita: il livello si chiude con ciò che si è fatto e si passa all'ufficio
function enterSecret(L,d){foundSecret(L,d);AU.shutter();finishLevel(L);detour=d.id}
// "Ci torno dopo": chi è arrivato dalla porta segreta riprende il percorso, gli altri tornano alla scala
function laterOffice(){score=startScore;const n=world.via&&nextOf(PATH);if(n){FAC.includes(n)?openPorta(n,true):startStep(n);return}enterHub(world.id)}

// ---------- PARETE CREPATA: cede a martellate ----------
function sealWeak(L){if(!L.weak)return;L.weakOpen=false;for(const[x,y]of L.weak)L.g[y][x]='#'}
const isWeak=(L,x,y)=>!!L.weak&&!L.weakOpen&&L.weak.some(w=>w[0]===x&&w[1]===y);
function breakWeak(L){L.weakOpen=true;for(const[x,y]of L.weak){L.g[y][x]='.';sparkType(x*T+8,y*T+8,'#c49860',7,'dust')}doShake(5);AU.stomp();doFlash('#fff',3);const[x,y]=L.weak[0];floatText(x*T-6,y*T-14,'CRAC!','#f8d048')}
function drawWeak(L){if(!L.weak)return;const[x0,y0]=L.weak[0];
  if(L.weakOpen){if(L.g[y0][x0]==='#')for(const[x,y]of L.weak)L.g[y][x]='.';return} // l'ospite in rete apre il varco quando arriva la notizia
  const xs=L.weak.map(w=>w[0]),ys=L.weak.map(w=>w[1]),X0=Math.min(...xs)*T,Y0=Math.min(...ys)*T,W0=(Math.max(...xs)+1)*T-X0,H0=(Math.max(...ys)+1)*T-Y0,b=(x,y,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x,y,w,h)};
  for(const[x,y]of L.weak){const X=x*T,Y=y*T;b(X,Y,16,16,'#5c3c20');b(X+.5,Y+.5,15,15,(x+y)&1?'#a87844':'#b08c5c');b(X+.5,Y+.5,15,1,'#d8b880');b(X+.5,Y+14,15,1.5,'#8c6034')}
  // la crepa, da cima a fondo, e un luccichio ogni tanto che la fa notare
  let cxk=X0+W0/2;for(let y=0;y<H0;y+=3){const d=[2,-1,-3,1,3,-2][(y/3)%6];b(cxk,Y0+y,2,3,'#2c1810');b(cxk+d,Y0+y+2,Math.abs(d)+1,1,'#2c1810');cxk+=d*.6}
  const k=frame%110;if(k<16){const a=k<8?k/8:(16-k)/8;cx.globalAlpha=a;b(X0+W0/2-1,Y0+H0/2-5,2,10,'#fff');b(X0+W0/2-5,Y0+H0/2-1,10,2,'#fff');cx.globalAlpha=1}}
