// ============================================================
// DENTRO IL PALAZZO — protagonista, nemici, oggetti, HUD, scala
// Stati: 'inside' (gioco e scala), 'iover' (sconfitta), 'idone' (livello finito)
// ============================================================
const SAVE_KEY='wb.save.v1';let save={done:{},hard:{},up:{},boss:{},trov:{},fac:{},coins:0};
function readSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'{}');if(s&&typeof s.done==='object'&&s.done)save.done=s.done;if(s&&s.fine)save.fine=1;if(s&&s.storia)save.storia=1;if(s&&s.v)save.v=s.v;for(const k of['hard','up','boss','trov','fac'])if(s&&s[k]&&typeof s[k]==='object')save[k]=s[k];if(Number.isFinite(s&&s.coins))save.coins=s.coins}catch(e){}}
readSave();
function startHammers(){return 3+2*owned('martelli')}
function writeSave(){if(typeof net!=='undefined'&&net.guest)return;try{localStorage.setItem(SAVE_KEY,JSON.stringify(save))}catch(e){}}
let lvT=0,lvCoins=0,startScore=0,bubble=null,res=null,resT=0,leaves2=[];
const SONGS={facciata:[[330,349,392,349,330,294,262,247,262,294,330,349,392,440,392,349],155],urgenza:[[523,494,466,440,415,392,370,349],110],giardino:[[220,262,330,262,294,349,440,349,330,392,494,392,330,262,247,196],150],nonna:[[392,440,494,523,494,440,392,330,349,392,440,392,349,330,294,262],190],musicista:[[220,220,440,220,392,220,349,330,220,220,523,220,494,440,392,330],110],allagato:[[294,349,440,349,294,277,330,392,466,392,330,277],165],scatoloni:[[330,311,330,247,294,262,220,0,262,247,220,196],180],buio:[[165,0,175,0,165,0,208,196,165,0,147,0],280],lusso:[[523,659,784,659,587,698,880,698,523,659,784,988,880,784,659,587],170],mappa:[[392,0,494,587,523,0,494,440,349,0,440,523,494,440,392,0],185],scala:[[196,247,294,247,220,262,330,262],260]};
function insideMusic(){if(state==='map'||(state==='shop'&&shopBack==='map'))AU.play('mappa');else if(world.boss)AU.play('boss',bossPhase(world.boss)===2?1.12:1);else AU.play(world.theme)}

function heroReset(x,y){toP1();if(!two())P1.ci=selChar;leader=P1;heroes.forEach((h,i)=>{let hx=x-5;const t=Math.floor((hx-12)/T);if(i&&world.solid(t,Math.floor((y+1)/T))&&!world.solid(t,Math.floor((y-4)/T))&&!world.solid(t,Math.floor((y-20)/T)))hx-=12;
  Object.assign(h,{w:10,h:22,normH:22,crouchH:14,x:hx,y:y-22,vx:0,vy:0,onG:true,onL:false,face:1,st:'idle',actT:0,actRef:null,stun:0,crouch:false,coyote:0,jbuf:0,spdBoostT:0,spd:1.4,ride:null,stair:null,swing:null,hidden:false,swingCd:0,out:0,lx:hx,ly:y-22,inv:h.ci===2?180:60,shield:!world.hub&&owned('casco')>0,safe:[hx,y-22]})})}
function enterLevel(id,atDoor){toP1();world=LEVELS[id]();const L=world,hub=id==='scala';detour=null;
  L.hub=hub;L.uid=++net.serial;const n=Object.keys(save.done).length;
  lowerCeilings(L);for(const f of L.fix){f.done=false;f.prog=0;f.px=f.x*T;f.py=f.y*T}
  for(const f of L.folk){f.px=f.x*T;f.py=f.y*T;f.st='trapped';f.t=0;f.prog=0}
  for(const f of L.flags){f.x=f.x*T+8;f.y*=T}
  // Difficoltà: facile = un nemico su tre in meno; difficile = nemici in più e una sola bandiera
  L.par=Math.round(L.par*[1.35,1,.8][selDiff]);if(selDiff===0)L.foes=L.foes.filter((f,i)=>i%3!==2);
  if(selDiff===2){L.foes.push(...(L.extra||[]));if(L.flags.length>1)L.flags=[L.flags[L.flags.length>>1]]}
  for(const f of L.foes)initFoe(f);
  L.boss=BOSS_NAME[id]?initBoss(L):null;
  for(const f of L.pups){f.x=f.x*T;f.y=f.y*T+4}
  if(L.boss)upstairsDecor(L);paintLevel(L,hub?Math.max(.12,1-n*.06):L.dmg||1);sealWeak(L);
  let s=[L.start[0]*T+8,L.start[1]*T];if(hub&&atDoor){const d=L.doors.find(d=>d.id===atDoor);if(d)s=[d.x,d.y]}
  heroReset(...s);
  parts=[];floats=[];hammers=[];screenShake=0;flashLife=0;hitStop=0;combo=0;maxCombo=0;comboMult=1;lvT=0;lvCoins=0;npcRescued=0;leaves2=[];
  if(hub){lives=maxLives();hammerCount=startHammers()}startScore=score;state='inside';updateCam(L,camHero(),true);insideMusic()}
function enterHub(door){enterLevel('scala',door);noteUnlocks()}
function enterFacade(l=0){toP1();Object.assign(P,{normH:16,crouchH:9,spd:1.4});state='intro';curLvl=l;lives=maxLives();hammerCount=1;buildLevel();introTimer=0;AU.stop();AU.coin()}

// ---------- PROTAGONISTA ----------
function award(x,y,pts,col){const e=Math.floor(pts*comboMult*(selChar===3?1.5:1)*(selDiff===2?1.5:1));score+=e;combo++;updCombo();floatText(x-8,y,'+'+e,col||'#F8D800')}
function hurt(kx,force){if((P.inv>0&&!force)||state!=='inside')return;
  if(P.shield&&!force){P.shield=false;P.inv=100;AU.stomp();doShake(2);sparkType(P.x+5,P.y,'#F8D800',12,'star');floatText(P.x-14,P.y-10,'CASCO ROTTO','#F8D800');return}
  combo=0;comboMult=1;lives--;P.stun=22;P.inv=(selChar===2?202:90)+(world.boss&&selDiff<2?45:0);P.vx=kx||-P.face*1.6;P.vy=-2;P.onL=false;P.swing=null;P.stair=null;P.actT=0;if(P.actRef){P.actRef.prog=0;P.actRef=null}
  AU.hit();sparkType(P.x+5,P.y+8,'#F8D800',8,'star');doShake(4);doFlash('#F83800',4);hitStop=4;floatText(P.x-2,P.y-10,'-1','#F83800');
  if(lives<=0){state='iover';resT=0;AU.stop();AU.over();saveHi()}}
function setCrouch(v){if(v===P.crouch)return;if(!v){const x0=Math.floor((P.x+1)/T),x1=Math.floor((P.x+P.w-1)/T),y=Math.floor((P.y+P.h-P.normH)/T);if(world.solid(x0,y)||world.solid(x1,y))return}
  const f=P.y+P.h;P.crouch=v;P.h=v?P.crouchH:P.normH;P.y=f-P.h}
// Raffiche: 2 secondi di vento ogni 5, annunciate dalle scie
function windAt(L,x){if(!L.wind)return 0;for(const w of L.wind)if(x>w.x*T&&x<(w.x+w.w)*T&&(lvT+w.ph)%320>200)return w.f;return 0}
function updateHero(L){const h=P;if(h.ride&&moverOff(h.ride))h.ride=null;h.ride&&(h.x+=h.ride.dx,h.y=h.ride.y-h.h);
  if(h.inv>0)h.inv--;if(h.swingCd>0)h.swingCd--;if(h.spdBoostT>0&&--h.spdBoostT===0)h.spd=1.4;
  if(h.stun>0){h.stun--;h.st='hit';h.vy+=GRAV;moveBody(L,h,h.vx,Math.min(h.vy,5));h.vx*=.94;return}
  if(h.actT>0){h.actT--;h.st='action';const r=h.actRef;if(r)r.prog=1-h.actT/h.actMaxT;if(frame%9===0){AU.hammer();if(r)sparkType(r.px+8,r.py-14,r.t==='paint'?'#F8E8B8':'#F8D800',2,r.t==='paint'?'paint':'star')}if(h.actT===0&&r){h.actRef=null;finishAct(L,r)}return}
  const sm=1+CHARS[selChar].spd*.09+owned('scarpe')*.07,jm=1+CHARS[selChar].jmp*.08;
  if(h.onG||h.onL||h.swing||h.stair||h.ride)h.air2=1;
  const mx=kd('r')-kd('l'),my=kd('d')-kd('u'),up=kj('u'),act=kj('x');
  if(mx)h.face=mx;const jheld=kd('j');
  if(kj('j'))h.jbuf=7;else if(h.jbuf>0)h.jbuf--;
  const cxh=()=>h.x+h.w/2,feet=()=>h.y+h.h;
  // liana oscillante
  if(h.swing){const s=h.swing,a=Math.sin(s.a)*s.amp;h.x=s.x+Math.sin(a)*s.len-h.w/2;h.y=s.y+Math.cos(a)*s.len-4;h.st='swing';h.onG=false;
    if(h.jbuf>0){const v=Math.cos(s.a)*s.amp*s.sp*s.len;h.swing=null;h.swingCd=30;h.vx=v*1.2+mx*1.2;h.airV=h.vx;h.vy=-3.2*jm;h.jbuf=0;AU.jump()}else if(my>0){h.swing=null;h.swingCd=30;h.vy=0}return}
  // rampe della scala
  if(h.stair){const s=h.stair,dir=Math.sign(s.x1-s.x0);if(s.slide){h.face=-dir;h.x-=dir*2.3;const k=(cxh()-s.x0)/(s.x1-s.x0);h.y=s.y0+(s.y1-s.y0)*Math.max(0,k)-h.h;h.onG=true;h.st='crouch';if(frame%4===0)sparkType(cxh()+dir*5,feet(),'#fff',1,'dust');if(k<=0){h.stair=null;h.vy=0;h.vx=-dir*1.6;AU.land?AU.land():0}return}
    let v=mx||(-my*dir);if(!mx&&my)h.face=v;h.x+=v*1.15*sm;let k=(cxh()-s.x0)/(s.x1-s.x0);
    h.st=v?'run':'idle';if(k<=0||k>=1){h.stair=null;h.y=(k<=0?s.y0:s.y1)-h.h;h.vy=0;h.onG=true}else h.y=s.y0+(s.y1-s.y0)*k-h.h;h.onG=true;return}
  const tx=Math.floor(cxh()/T),ladderHere=L.climb(tx,Math.floor((h.y+h.h*.6)/T)),below=L.climb(tx,Math.floor((feet()+2)/T));
  const door=h.onG&&nearDoor(L);
  if(h.onG&&!h.onL&&my&&!(door&&my<0)){for(const s of L.stairs){const dir=Math.sign(s.x1-s.x0);
      if(!s.slide&&my<0&&Math.abs(feet()-s.y0)<2&&Math.abs(cxh()-s.x0)<9&&(!mx||mx===dir)){h.stair=s;h.x=s.x0+dir-h.w/2;return}}}
  if(h.onG&&!h.onL)for(const s of L.stairs){const dir=Math.sign(s.x1-s.x0);
    if(Math.abs(feet()-s.y1)<2&&Math.abs(cxh()-s.x1)<5&&(mx===-dir||my>0)&&my>=0){h.stair=s;if(s.slide)AU.sel();h.x=s.x1-dir*2-h.w/2;return}}
  if(!h.onL&&((my<0&&ladderHere)||(my>0&&below&&h.onG))){h.onL=true;setCrouch(false);h.vy=0;if(my>0)h.y+=3}
  if(h.onL){h.x+=(tx*T+8-h.w/2-h.x)*.35;h.vx=0;
    if(h.jbuf>0){h.onL=false;h.jbuf=0;h.vy=my>0?0:-2.9*jm;h.vx=mx*1.5;AU.jump()}
    else{const ny=h.y+my*1.25*sm,f=ny+h.h;
      if(!L.climb(tx,Math.floor((f-1)/T))&&!L.climb(tx,Math.floor((ny+h.h*.6)/T))){h.onL=false;if(my<0){h.y=Math.floor((f+3)/T)*T-h.h;h.onG=true;h.vy=0}}
      else if(my>0&&L.solid(tx,Math.floor(f/T))){h.onL=false;h.y=Math.floor(f/T)*T-h.h;h.onG=true}
      else h.y=ny;h.st='climb';if(!my)h.climbN=h.climbN||0;else h.climbN=(h.climbN||0)+1;return}}
  // a terra e in aria
  const drop=my>0&&h.onG&&h.jbuf>0&&(h.ride||L.oneway(Math.floor((h.x+1)/T),Math.floor((feet()+1)/T))||L.oneway(tx,Math.floor((feet()+1)/T)));
  setCrouch(my>0&&h.onG&&!drop);
  if(h.onG)h.coyote=7;else if(h.coyote>0)h.coyote--;
  const tv=mx*h.spd*sm*(h.crouch?0:1);h.vx+=(tv-h.vx)*(h.onG?(L.slip>0?(L.boss?.05:.1):.3):.14);if(Math.abs(h.vx)<.05)h.vx=0;
  if(drop){h.jbuf=0;h.y+=2;h.vy=1;h.coyote=0;moveBody(L,h,0,2,true)}
  else if(h.jbuf>0&&h.coyote>0&&!h.crouch){h.vy=-3.6*jm;h.onG=false;h.coyote=0;h.jbuf=0;h.jumping=true;AU.jump();sparkType(cxh(),feet(),'#e8dcc8',3,'dust')}
  // NULLA OSTA (Genio civile): un secondo salto in aria, mai mentre si sale forte (non deve frenare un rimbalzo)
  else if(h.jbuf>0&&h.air2>0&&h.vy>-2&&!h.onG&&!h.onL&&!h.swing&&!h.stair&&hasFac('genio')){h.vy=-3.3*jm;h.air2=0;h.jbuf=0;h.jumping=true;AU.jump();sparkType(cxh(),feet(),'#a0e8ff',6,'star')}
  if(h.jumping&&h.vy<-1.4&&!jheld&&!(tState.a&&h===P1)){h.vy*=.6;h.jumping=false} // salto più basso se rilasci
  h.vy=Math.min(h.vy+GRAV,5.2);const vy0=h.vy,wasG=h.onG,wd=windAt(L,cxh());moveBody(L,h,h.vx+wd*(h.crouch?.2:1),h.vy);
  if(h.ride&&h.ride.kind==='panni'){h.ride.sq=10;h.ride=null;h.onG=false;h.vy=-6.5;h.jumping=false;h.coyote=0;AU.jump()}if(h.onG)h.jumping=false;
  if(h.onG&&!wasG&&vy0>3)sparkType(cxh(),feet(),'#e8dcc8',4,'dust');
  h.st=h.crouch?'crouch':!h.onG?(h.vy<.3?'jump':'fall'):Math.abs(h.vx)>.25?'run':'idle';
  if(!h.onG&&h.swingCd<=0)for(const s of L.swings){const a=Math.sin(s.a)*s.amp,ex=s.x+Math.sin(a)*s.len,ey=s.y+Math.cos(a)*s.len;if(Math.hypot(ex-cxh(),ey-h.y-4)<17){h.swing=s;h.jbuf=0;AU.sel();break}}
  const ty=Math.floor((feet()-1)/T);
  if(h.onG&&!h.ride&&L.solid(tx,Math.floor((feet()+1)/T))&&L.at(tx,ty)!=='^')h.safe=[tx*T+8-h.w/2,feet()-h.normH];
  if(L.at(tx,Math.floor((feet()-5)/T))==='~'||h.y>L.h*T||(L.flood&&feet()>L.flood.y+8)){L.theme==='sarta'?AU.nope():AU.splash();sparkType(cxh(),feet()-8,L.theme==='sarta'?'#f07888':'#80d0f0',14,'paint');hurt(0,true);if(state==='inside'){setCrouch(false);h.x=h.safe[0];h.y=h.safe[1];h.vx=h.vy=0;h.stun=12;if(L.flood){L.flood.y=Math.max(L.flood.y,h.safe[1]+h.h+44);L.flood.hold=120}}return}
  if(L.at(tx,Math.floor((feet()-3)/T))==='^')hurt(-h.face*2);
  h.hidden=h.crouch&&L.grass.some(g=>Math.abs(g.y*T-feet())<4&&cxh()>g.x*T&&cxh()<(g.x+g.w)*T);
  if(act||(up&&door))tryAct(L,door,act)}
function nearDoor(L){const c=P.x+P.w/2,f=P.y+P.h;for(const d of L.doors)if(Math.abs(d.x-c)<13&&Math.abs(d.y-f)<4)return d;if(L.exit&&Math.abs(L.exit.x*T+8-c)<15&&Math.abs(L.exit.y*T-f)<4)return L.exit;return null}
function nearFix(L){const c=P.x+P.w/2,f=P.y+P.h;for(const r of L.folk)if(r.st==='trapped'&&!busyWith(r)&&Math.abs(r.px+8-c)<20&&Math.abs(r.py-f)<14)return r;for(const r of L.fix)if(!r.done&&!busyWith(r)&&Math.abs(r.px+8-c)<20&&Math.abs(r.py-f)<14)return r;return null}
function doorOpen(d){return!!d.secret||isOpen(d.id)}
function tryAct(L,door,act){if(act&&bossAct(L))return;const r=act&&nearFix(L);
  if(r&&P.onG){const no=refuse(L,r);if(no){noWay(no,r.px+8,r.py-62,no.startsWith('PRIMA'));return}P.actRef=r;const f=FIXES[r.t];P.actMaxT=P.actT=!f?45:Math.round(f.t*((r.t==='paint'&&selChar===0)||(r.t==='window'&&selChar===1)?.5:1)*(hasFac('ufficio')?.7:1));P.vx=0;P.face=r.px+8>P.x+P.w/2?1:-1;return}
  if(door){if(door===L.exit){const no=exitShut(L);no?noWay(no,door.x*T+8,door.y*T-64,1):finishLevel(L);return}
    if(door.secret){enterSecret(L,door);return}
    if(doorOpen(door)){AU.shutter();goTo(door.id)}else{AU.nope();bubble={s:whyShut(door.id),x:door.x,y:door.y-48,t:90}}return}
  const pr=act&&nearParete(L,P);if(pr){P.face=pr.x*T+8>P.x+P.w/2?1:-1;P.vx=0;if(P.onG)P.actT=P.actMaxT=14;sfonda(L,pr);return}
  if(act&&hammerCount>0&&!L.hub){hammerCount--;AU.throwH();hammers.push({x:P.x+P.w/2,y:P.y+5,vx:P.face*3.6+P.vx*.4,vy:-1.4,rot:0,life:90})}}
function finishAct(L,r){r.prog=0;
  if(r.st){r.st='free';r.t=0;npcRescued++;award(r.px+8,r.py-40,200,'#58f070');AU.rescue();doFlash('#FFF',4);sparkType(r.px+8,r.py-16,'#fff',18,'confetti');floatText(r.px-8,r.py-50,'GRAZIE!','#58f070');return}
  r.done=true;bossFix(L);officeDone(L,r);award(r.px+8,r.py-34,FIXES[r.t].pts);AU.ding();sparkType(r.px+8,r.py-14,'#FFF',12,'star');hitStop=3;
  if(r.t==='fuse'){melt(L);for(const m of L.movers)if(m.kind==='lift'&&(m.f===undefined||m.f===L.fix.indexOf(r)))m.on=true;for(const l of L.lights)if(l.f===undefined||l.f===L.fix.indexOf(r))l.off=0;L.dark=(L.dark||[]).filter(d=>d.f!==L.fix.indexOf(r));L.haz=L.haz.filter(h=>h.t!=='laser');doFlash('#ffe890',5)}
  if(r.t==='pipe'&&L.flood){L.flood.y+=48;L.flood.hold=420;if(L.fix.every(f=>f.t!=='pipe'||f.done)){L.flood.v=-1.2;floatText(P.x-30,P.y-24,'L\'ACQUA SCENDE!','#80e0ff')}}}
function finishLevel(L){const f=L.fix.filter(f=>f.done).length,s=[f===L.fix.length,npcRescued===L.folk.length,lvT/60<=L.par];
  const n=s.filter(Boolean).length;score+=n*(selDiff===2?750:500);if(selDiff===2)save.hard[L.id]=Math.max(n,save.hard[L.id]||0);const old=save.done[L.id];save.done[L.id]=Math.max(n,old||0)||0.5;save.coins+=lvCoins;const fc=grantFac(L.id);detour=L.secret&&L.foundNow&&!save.done[L.secret]?L.secret:null;writeSave();
  res={s,n,f,rec:score>hiScore,fac:fc,sec:L.secret?+foundOffice(L.secret):-1};saveHi();state='idone';resT=0;AU.stop();AU.win()}

// ---------- NEMICI ----------
function initFoe(o){const S={pigeon:[16,10],cat:[24,14],wasp:[13,12],plant:[16,30],scooter:[20,28],rat:[14,8],bat:[14,10],frog:[15,11],robot:[20,8],usciere:[12,22]}[o.t];o.w=S[0];o.h=S[1];o.x=o.x*T+8-o.w/2;o.y=o.y*T-o.h;o.x0=o.x;o.y0=o.y;o.vx=0;o.vy=0;o.d=o.x>200&&o.t!=='pigeon'?-1:1;o.n=0;o.st='go';o.hp=['plant','robot'].includes(o.t)?2:1;o.onG=true}
function updateFoes(L){let hx,hy;const sm=DIFF[selDiff].obsSpdMul;
  for(let i=L.foes.length-1;i>=0;i--){const o=L.foes[i],ox=o.x+o.w/2,oy=o.y+o.h/2;useNear(ox,oy);hx=P.x+P.w/2;hy=P.y+P.h/2;if(Math.abs(ox-hx)>W*1.3)continue;o.n++;let harm=true;
    if(o.t==='pigeon'||o.t==='bat'){o.x+=o.d*.75*sm;o.y=o.y0+Math.sin(o.n*.05)*14;if(Math.abs(o.x-o.x0)>o.r*T)o.d=o.x>o.x0?-1:1}
    else if(o.t==='wasp'){const see=!P.hidden&&Math.hypot(hx-ox,hy-oy)<95;let gx=o.x0+Math.sin(o.n*.03)*26,gy=o.y0+Math.sin(o.n*.06)*12;if(see){gx=hx-6;gy=hy-6+Math.sin(o.n*.15)*10}
      if(Math.hypot(gx-o.x0,gy-o.y0)>130){gx=o.x0;gy=o.y0}const a=Math.atan2(gy-o.y,gx-o.x),v=(see?.62:.8)*sm;if(Math.hypot(gx-o.x,gy-o.y)>2){o.x+=Math.cos(a)*v;o.y+=Math.sin(a)*v}o.d=gx>o.x?1:-1}
    else if(o.t==='cat'){const near=!P.hidden&&Math.abs(hx-ox)<92&&Math.abs(P.y+P.h-o.y-o.h)<36;
      if(o.st==='go'){moveBody(L,o,o.d*.8*sm,1);const lo=o.r[0]*T,hi=o.r[1]*T;if(o.x<lo)o.d=1;if(o.x+o.w>hi)o.d=-1;if(near&&o.n>70){o.st='sit';o.n=0;o.d=hx>ox?1:-1}}
      else if(o.st==='sit'){if(o.n>32){o.st='leap';o.n=0;o.vy=-2.9;o.vx=o.d*1.9*sm}}
      else{o.vy+=GRAV;const nx=o.x+o.vx;if(nx<(o.r[0]-1)*T||nx+o.w>(o.r[1]+1)*T)o.vx=0;moveBody(L,o,o.vx,o.vy);if(o.onG&&o.n>5){o.st='go';o.n=0;o.vy=0}}}
    else if(o.t==='plant'){const c=o.n%170;o.f=c<95?0:c<125?1:c<140?2:c<158?3:0;if(c===125&&Math.abs(ox-hx)<120)AU.stomp();o.d=c<125?(hx>ox?1:-1):o.d;harm=o.f>=2;o.reach=o.f===3?9:3}
    else if(o.t==='rat'||o.t==='robot'||o.t==='usciere'){const see=o.t==='robot'&&Math.abs(hx-ox)<90&&Math.abs(hy-oy)<30;moveBody(L,o,o.d*(o.t==='rat'?1.15:see?1.05:.55)*sm,1);if(o.x<o.r[0]*T)o.d=1;else if(o.x+o.w>o.r[1]*T)o.d=-1;else if(o.hitWall)o.d*=-1;else if(o.t==='rat'&&o.n%150===149)o.d*=-1}
    else if(o.t==='frog'){if(o.st==='go'){if(o.n>62){o.st='leap';o.n=0;o.vy=-3.4;if(o.x<o.r[0]*T)o.d=1;if(o.x+o.w>o.r[1]*T)o.d=-1;o.vx=o.d*1.15*sm}}else{o.vy+=GRAV;const nx=o.x+o.vx;if(nx<o.r[0]*T||nx+o.w>o.r[1]*T){o.vx*=-1;o.d*=-1}moveBody(L,o,o.vx,o.vy);if(o.onG&&o.n>5){o.st='go';o.n=0;o.vy=0}}}
    else if(o.t==='scooter'){if(o.st==='go'){o.x+=o.d*1.5*sm;if(o.x<o.r[0]*T||o.x+o.w>o.r[1]*T){o.x=Math.max(o.r[0]*T,Math.min(o.r[1]*T-o.w,o.x));o.st='wait';o.n=0}}else if(o.n>70){o.st='go';o.d*=-1;AU.warn()}}
    // martelli
    for(let j=hammers.length-1;j>=0;j--){const m=hammers[j];if(m.x>o.x-3&&m.x<o.x+o.w+3&&m.y>o.y-3&&m.y<o.y+o.h+3){hammers.splice(j,1);AU.stomp();o.hp--;sparkType(m.x,m.y,'#FFF',6,'star');o.fl=8}}
    const e=o.reach||0;each(()=>{const hx=P.x+P.w/2,hit=P.x+P.w>o.x+2-e&&P.x<o.x+o.w-2+e&&P.y+P.h>o.y+1&&P.y<o.y+o.h;
    if(hit&&o.hp>0&&P.stun<=0&&!P.hidden){
      if(o.t!=='plant'&&P.vy>.4&&!P.onG&&!P.onL&&P.y+P.h<o.y+o.h*.65){o.hp-=o.t==='robot'?1:2;o.fl=8;P.vy=kd('j')?-4:-2.8;P.jumping=false;doShake(2);hitStop=3;AU.stomp()}
      else if(harm)hurt(ox>hx?-1.8:1.8)}});
    if(o.fl>0)o.fl--;if(o.hp<=0){sparkType(ox,oy,'#F8D800',8,'star');sparkType(ox,oy,o.t==='plant'?'#48a040':'#e8dcc8',10,'dust');award(ox,o.y-8,o.t==='scooter'||o.t==='plant'?120:60);L.foes.splice(i,1)}
    if(state!=='inside')return}}
// ---------- PERICOLI DEGLI APPARTAMENTI ----------
// vapore, cavi e laser: getti a tempo, annunciati prima; casse: sparano note
const HAZ={steam:{per:190,on:80,w:12},wire:{per:150,on:55,w:16},laser:{per:200,on:105,w:4}};
function hazPhase(z){const h=HAZ[z.t],n=(lvT+(z.ph||0))%h.per;return n>=h.per-h.on?2:n>=h.per-h.on-34?1:0}
function updateHaz(L){const c=P.x+P.w/2,sm=DIFF[selDiff].obsSpdMul;
  for(const z of L.haz){const x=z.x*T+8,y=z.y*T;if(heroes.every(h=>Math.abs(x-h.x)>W))continue;
    if(z.t==='amp'){if((lvT+(z.ph||0))%110===0){L.shots.push({x:x+z.d*10,y:y-18,y0:y-18,vx:z.d*1.25*sm,n:0});AU.sn(330,.08)}continue}
    if(z.t==='ghiaccio'){iceHits(z);if(state!=='inside')return;continue}
    if(hazPhase(z)===2)each(()=>{const c=P.x+P.w/2;if(Math.abs(x-c)<HAZ[z.t].w/2+4&&P.y+P.h>y-z.h*T&&P.y<y)hurt(c<x?-1.8:1.8)});if(state!=='inside')return}
  for(let i=L.shots.length-1;i>=0;i--){const s=L.shots[i];if(s.w>0){s.w--;continue}s.n++;s.x+=s.vx;if(s.k==='deb'){s.vy=Math.min(4,s.vy+.09);s.y+=s.vy}else s.y=s.y0+Math.sin(s.n*.12)*2;let hit=false;each(()=>{if(!hit&&Math.abs(s.x-P.x-P.w/2)<8&&s.y>P.y-2&&s.y<P.y+P.h){hit=true;hurt(Math.sign(s.vx)*1.8)}});
    if(state!=='inside')return;if(hit||s.n>260||L.solid(Math.floor(s.x/T),Math.floor(s.y/T))){if(s.k==='deb')sparkType(s.x,s.y-4,'#c8bcb0',7,'dust');L.shots.splice(i,1)}}
  const f=L.flood;if(f){if(f.hold>0&&f.v>0)f.hold--;else f.y=Math.min(f.max,f.y-f.v*(f.v>0?[.75,1,1.25][selDiff]:1))}}
function drawHaz(L){const b=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
  for(const z of L.haz){const x=z.x*T+8,y=z.y*T;if(x<cam.x-40||x>cam.x+W+40)continue;
    if(z.t==='press'){drawPress(z,x,y);continue}if(z.t==='ghiaccio'){drawIcicle(z,x,y);continue}if(z.t==='amp'&&L.theme==='ufficio'){drawPrinter(z,x,y);continue}
    if(z.t==='amp'){const k=(lvT+(z.ph||0))%110>98?1:0;b(x-10,y-28-k,20,28+k,'#140c1c');b(x-9,y-27-k,18,26+k,'#403850');for(const q of[-20,-9]){cx.fillStyle='#181420';cx.beginPath();cx.arc(x,y+q,q===-9?6:4+k,0,7);cx.fill();cx.fillStyle='#a090c0';cx.beginPath();cx.arc(x,y+q,2,0,7);cx.fill()}b(x-8,y-26-k,3,2,k?'#ff5050':'#803040');continue}
    const p=hazPhase(z),H1=z.h*T;
    if(z.t==='steam'){b(x-9,y-9,18,9,'#383c48');b(x-8,y-9,16,8,'#a8b0c0');b(x-8,y-9,16,2,'#e8f0f8');b(x-12,y-7,4,2,'#383c48');b(x+8,y-7,4,2,'#383c48');b(x-9,y-11+(p?Math.sin(frame)*1:0),18,2,'#707888');
      if(p)for(let i=0;i<(p===2?16:4);i++){const k=((frame*1.6+i*13)%(p===2?H1:16)),r=2+k*.07;cx.globalAlpha=.75*(1-k/(H1+20));cx.fillStyle=i%3?'#f0f4f8':'#c8d4e0';cx.fillRect(x+Math.sin(i*2.4+k*.1)*4-r,y-12-k,r*2,r*2)}cx.globalAlpha=1}
    else if(z.t==='wire'){b(x-9,y-3,18,3,'#282830');b(x-7,y-5,3,3,'#d04030');b(x+3,y-6,3,4,'#3060c0');b(x-1,y-7,2,5,'#d8a840');
      if(p&&(p===2||frame%8<3)){cx.lineWidth=p===2?1.5:1;for(let k=0;k<(p===2?3:1);k++){cx.strokeStyle=k?'#80d8ff':'#fff';cx.beginPath();cx.moveTo(x-7+k*6,y-4);for(let q=1;q<6;q++)cx.lineTo(x+(Math.random()-.5)*15,y-4-q*(p===2?H1/6:3));cx.stroke()}}}
    else{b(x-4,y-3,8,3,'#383c48');b(x-4,y-H1,8,3,'#383c48');b(x-2,y-4,4,2,p?'#ff4040':'#602028');if(p===1&&frame%6<3)b(x-.5,y-H1+3,1,H1-6,'rgba(255,90,90,.5)');if(p===2){b(x-3,y-H1+3,6,H1-6,'rgba(255,40,60,.3)');b(x-1.5,y-H1+3,3,H1-6,'#ff4858');b(x-.5,y-H1+3,1,H1-6,'#fff')}}}
  for(const s of L.shots){if(drawOfficeShot(s,b))continue;const X=Math.round(s.x),Y=Math.round(s.y),c=['#f8d048','#ff80c0','#80e8ff'][Math.floor(s.y0+s.vx*9+99)%3];b(X-4,Y,7,5,'#140c1c');b(X-3,Y+1,5,3,c);b(X+1,Y-8,2.5,10,'#140c1c');b(X+1.5,Y-7,1.5,9,c);b(X+2,Y-8,5,3,c)}}
function drawFlood(L){const Y=L.flood.y,b=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};if(Y>cam.y+H)return;for(let x=Math.floor(cam.x/2)*2;x<cam.x+W;x+=2){const w=Math.sin(x*.1+frame*.07)*2;b(x,Y+w,2,H*2,'rgba(50,130,160,.62)');b(x,Y+w,2,1,'#d0f8f8')}for(let i=0;i<5;i++)b(cam.x+(i*47+frame*.2)%W,Y+4+Math.sin(frame*.05+i)*1.5,8,5,['#e85040','#f8d048','#e8e0d0'][i%3])}
function updateInside(){toP1();stepInside();if(state!=='pause')toP1()}
function stepInside(){const L=world;if(L.hub&&jp.KeyM){openMap();return}
  if(jp.KeyP||jp.Escape){pausePrev='inside';state='pause';return}
  if(hitStop>0){hitStop--;updateParts();return}
  lvT++;updateMovers(L);for(const s of L.swings)s.a=(s.a||0)+s.sp;
  for(const h of heroes){use(h);updateHero(L);if(state!=='inside'||world!==L)return}toP1();regroup(L);updateFoes(L);toP1();if(state!=='inside')return;updateHaz(L);if(state!=='inside')return;updateOffice(L);if(state!=='inside')return;if(L.boss){updateBoss(L);if(state!=='inside')return}
  for(let i=hammers.length-1;i>=0;i--){const m=hammers[i];m.x+=m.vx;m.y+=m.vy;m.vy+=.1;m.rot+=.35;if(--m.life<=0||L.solid(Math.floor(m.x/T),Math.floor(m.y/T))){if(isWeak(L,Math.floor(m.x/T),Math.floor(m.y/T)))breakWeak(L);{const q=(L.pareti||[]).find(p=>!p.done&&p.x===Math.floor(m.x/T)&&m.y<p.y*T&&m.y>p.y*T-48);if(q){q.n=1;sfonda(L,q)}}sparkType(m.x,m.y,'#c0c8d0',4,'dust');hammers.splice(i,1)}}
  const over=(x,y,r)=>Math.abs(x-P.x-P.w/2)<r+5&&Math.abs(y-P.y-P.h/2)<r+11;
  each(()=>{for(let i=L.coins.length-1;i>=0;i--){const c=L.coins[i];if(over(c.x,c.y,5)){L.coins.splice(i,1);lvCoins+=selDiff===2?2:1;score+=10;AU.coin();sparkType(c.x,c.y,'#F8D800',4,'star')}}
  for(let i=L.pups.length-1;i>=0;i--){const p=L.pups[i];if(over(p.x+6,p.y+6,7)){const sp=P.inv;applyPup(p);if(p.t!=='helmet')P.inv=sp;L.pups.splice(i,1)}}
  for(const f of L.flags)if(!f.on&&Math.abs(f.x-P.x-5)<10&&Math.abs(f.y-P.y-P.h)<30){f.on=true;L.check=[f.x,f.y];AU.ding();sparkType(f.x+8,f.y-22,'#58e078',10,'confetti');floatText(f.x-20,f.y-40,'CHECKPOINT','#58f070')}});
  for(const f of L.folk)if(f.st==='free')f.t++;
  if(L.theme==='giardino'){if(leaves2.length<14&&frame%12===0)leaves2.push({x:cam.x+Math.random()*(W+60),y:cam.y-6,p:Math.random()*6});for(let i=leaves2.length-1;i>=0;i--){const l=leaves2[i];l.y+=.45;l.x-=.25+Math.sin(l.y*.05+l.p)*.5;if(l.y>cam.y+viewH())leaves2.splice(i,1)}}
  if(bubble&&--bubble.t<=0)bubble=null;
  watchSecret(L);updateParts();updateCam(L,camHero())}

// ---------- DISEGNO ----------
function drawFix(r){if(r.t==='stamp'||r.t==='crack'){drawOfficeFix(r);return}const x=r.px+8,y=r.py,g=(a,b,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x+a,y+b,w,h)},d=r.done;
  if(r.t==='window'){g(-17,-38,34,31,'#4a2c1c');g(-16,-37,32,29,d?'#c08850':'#785038');g(-13.5,-34.5,27,24,'#101828');
    if(d){g(-13.5,-34.5,27,24,'#58a8d8');g(-13.5,-34.5,27,9,'#98d8f0');for(let i=0;i<9;i++)g(-10+i*.5,-14-i*2,3,2,'rgba(255,255,255,.45)');g(-1,-34.5,2,24,'#c08850');g(-13.5,-24,27,1.5,'#c08850')}
    else{for(const[a,b,w,h]of[[-13,-34,4,9],[-9,-34,3,5],[8,-34,5,6],[-13,-16,6,5],[4,-14,9,4],[-7,-13,3,3]])g(a,b,w,h,'#6890a8');cx.save();cx.translate(x,y-22);cx.rotate(-.25);cx.fillStyle='#50341e';cx.fillRect(-18,-3,36,6);cx.fillStyle='#a87848';cx.fillRect(-18,-3,36,4.5);cx.fillStyle='#e8d8c0';cx.fillRect(-15,-1.5,1,1);cx.fillRect(14,-1.5,1,1);cx.restore()}
    g(-19,-8,38,3,'#e8dcc8');g(-19,-5,38,1.5,'#8c8078')}
  else if(r.t==='paint'){if(d){g(-16,-30,32,22,'#f0e0b0');g(-16,-30,32,2,'#fff8dc');g(-16,-10,32,2,'#d0b888')}else{g(-15,-30,30,22,'#7c5a48');g(-17,-26,34,14,'#7c5a48');for(let j=0;j<5;j++)for(let i=0;i<4;i++){const a=-14+i*8+(j&1?-3:0);g(Math.max(-16,a),-29+j*4,7,3.5,(i+j)%3?'#a85c40':'#905038')}for(const[a,b]of[[-17,-28],[12,-31],[-12,-10],[8,-9]])g(a,b,6,4,'#e8d8b8')}}
  else if(r.t==='pipe'){g(-18,-14,36,7,'#28384c');g(-18,-13.5,36,6,'#5890a8');g(-18,-13,36,1.5,'#a8d8e8');g(-14,-15,3,9,'#38607c');g(11,-15,3,9,'#38607c');g(-13,-7,2,7,'#38607c');g(11,-7,2,7,'#38607c');
    if(d){g(-4,-16,8,11,'#d8a030');g(-4,-16,8,2,'#fff0a0')}else{g(-2,-14,4,7,'#101820');for(let i=0;i<9;i++){const k=(frame*1.3+i*7)%40;g(-1+(i%3-1)*k*.28,-15-k*.9+k*k*.036,2,2.5,i&1?'#c0ecf8':'#60b8e8')}}}
  else{g(-10,-34,20,24,'#202430');g(-9,-33,18,22,'#8890a0');g(-9,-33,18,1.5,'#d0d8e0');g(-7,-30,14,16,'#303848');for(let i=0;i<3;i++)g(-5+i*4,-28,2.5,7,d?'#58e078':'#e84040');g(-5,-18,10,2,d?'#58e078':'#604040');g(-1,-10,2,10,'#404858');
    if(!d&&frame%26<9){cx.strokeStyle=frame%4<2?'#fff':'#70d0ff';cx.lineWidth=1;cx.beginPath();cx.moveTo(x-6,y-22);for(let i=1;i<6;i++)cx.lineTo(x-6+i*3,y-22+(Math.random()-.5)*14);cx.stroke()}}
  if(!d&&!(r.prog>0)){const b=Math.sin(frame*.1)*1.5;cx.fillStyle='#140c1c';cx.fillRect(x-5,y-51+b,10,10);cx.fillStyle='#f04028';cx.fillRect(x-4,y-50+b,8,8);ptxt('!',x-2.5,y-49.5+b,'#fff',{sh:null})}}
function bar(x,y,k,c){cx.fillStyle='#140c1c';cx.fillRect(x-14,y,28,5);cx.fillStyle=c;cx.fillRect(x-13,y+1,26*k,3);cx.fillStyle='rgba(255,255,255,.45)';cx.fillRect(x-13,y+1,26*k,1)}
function say(s,x,y,col='#201828'){const l=s.split('\n'),w=Math.max(...l.map(a=>a.length))*6+8,h=l.length*10+5;const zq=camZ(),zl=cam.x+zm.ax*(1-1/zq);x=Math.max(zl+w/2+3,Math.min(zl+W/zq-w/2-3,x));y=Math.max(cam.y+(zq>1?zm.ay*(1-1/zq)+28/zq:20),y-h);
  cx.fillStyle='#140c1c';cx.fillRect(x-w/2-1,y,w+2,h);cx.fillRect(x-w/2,y-1,w,h+2);cx.fillStyle='#fff8e8';cx.fillRect(x-w/2,y,w,h);l.forEach((a,i)=>ptxt(a,x,y+4+i*10,col,{al:'c',sh:null}))}
function drawDoor(L,d){if(d.board)return;const open=doorOpen(d),x=d.x,y=d.y,b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x+a,y+c,w,h)},st=save.done[d.id];
  b(-13,-39,26,39,'#30202c');b(-12,-38,24,38,'#c8b8a0');b(-10,-35,20,35,'#301c18');const c=open?['#88482c','#b87040','#d89860']:['#504c58','#686470','#807c88'];b(-9,-34,18,34,c[0]);for(const[a,e]of[[-7,-31],[1,-31],[-7,-15],[1,-15]]){b(a,e,6,13,c[1]);b(a,e,6,1,c[2])}b(5.5,-18,2,3,'#f8d048');
  if(!open){b(-4,-22,8,7,'#d8a830');b(-2.5,-26,5,4,'#c0c0c8');b(-1,-24.5,2,3,c[0]);b(-.5,-20,1,3,'#302018')}
  if(st&&!d.secret)for(let i=0;i<3;i++)star(x-9+i*9,y-46,4,i<Math.floor(st),save.hard[d.id]>i);
  if(d.secret){const w=d.n.length*5+8;b(-w/2,-53,w,11,'#140c1c');b(-w/2+1,-52,w-2,9,'#187048');ptxt(d.n,x,y-51,'#fff',{al:'c'})}
  if(L.hub&&FACS[d.id]&&hasFac(d.id)){b(-3.5,-58,7,7,'#801020');b(-2.5,-57,5,5,'#e03040');b(-1,-55.5,2,2,'#f8d048')}} // il sigillo della facoltà ottenuta
function star(x,y,r,on,hard){for(const[R1,c]of[[r+1.3,'#140c1c'],[r,on?(hard?'#f05038':'#f8c828'):'#585064']]){cx.fillStyle=c;cx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i&1?R1*.45:R1;cx.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q)}cx.fill()}if(on){cx.fillStyle=hard?'#ffd0c0':'#fff4b0';cx.fillRect(x-r*.25,y-r*.5,r*.4,r*.4)}}
function drawFoe(o){const x=o.x+o.w/2,y=o.y+o.h,A=FOE;let c;
  switch(o.t){case'pigeon':c=A.pigeon[(o.n>>2)%4];blit(c,x,y+3,o.d<0);break;
    case'cat':c=o.st==='sit'?A.catSit[0]:o.st==='leap'?A.catLeap[0]:A.cat[Math.floor(o.n/5)%6];blit(c,x+(o.st==='sit'?(frame&2)-1:0)*.5,y+1,o.d<0);if(o.st==='sit')ptxt('!',x-2,o.y-16,'#f84028');break;
    case'wasp':blit(A.wasp[(o.n>>1)&1],x,y+3,o.d<0);break;
    case'plant':blit(A.plant[o.f||0],x+(o.f===1?(frame&2)-1:0)*.5,y+1,o.d<0);break;
    case'rat':blit(A.rat[(o.n>>2)&1],x,y+1,o.d<0);break;case'bat':blit(A.bat[(o.n>>3)&1],x,y+3,o.d<0);break;case'robot':blit(A.robot[(o.n>>3)&1],x,y+1,o.d<0);break;case'frog':blit(A.frog[o.st==='leap'?1:0],x,y+1,o.d<0);break;
    case'usciere':drawUsciere(o);break;
    case'scooter':cx.save();blit(A.scooter[(o.n>>2)&1],x,y+1,o.d<0);cx.restore();break}
  if(o.fl>0&&c){cx.globalAlpha=.5;cx.fillStyle='#fff';cx.fillRect(o.x,o.y,o.w,o.h);cx.globalAlpha=1}}
function drawFolk(f){const S=NPCS[f.k],x=f.px+8,y=f.py;
  if(f.st==='free'){if(f.t<70){cx.globalAlpha=Math.min(1,(70-f.t)/20);blit(S.run[Math.floor(f.t/4)%8],x+f.t*1.1,y+1);cx.globalAlpha=1}return}
  blit(S.wave[Math.floor(frame/9)%4],x,y+1);
  if(world.theme==='giardino'){for(let k=0;k<3;k++)for(let i=-12;i<=12;i++){const Y=y-5-k*7+Math.sin(i*.35+k*2)*3;cx.fillStyle='#1c4c2c';cx.fillRect(x+i,Y,1,2.5);cx.fillStyle='#68b048';cx.fillRect(x+i,Y,1,1);if((i+k)%7===0){cx.fillStyle='#50983c';cx.fillRect(x+i,Y-2,3,2)}}}
  else{for(let i=-2;i<=2;i++){cx.fillStyle='#282830';cx.fillRect(x+i*5-1,y-30,2,30);cx.fillStyle='#a0a8b8';cx.fillRect(x+i*5-1,y-30,1,30)}cx.fillStyle='#282830';cx.fillRect(x-13,y-31,26,2.5);cx.fillRect(x-13,y-3,26,3)}
  if(frame%110<66)say(world.theme==='ufficio'?'TOCCA A ME?':'AIUTO!',x,y-36,'#c83020')}
function drawInside(){const L=world,vh=viewH();cx.save();cx.beginPath();cx.rect(0,0,W,vh);cx.clip();const zq=camZ();if(zq>1){cx.translate(zm.ax,zm.ay);cx.scale(zq,zq);cx.translate(-zm.ax,-zm.ay)}drawBack(L);
  cx.save();cx.translate(-Math.round(cam.x*2)/2,-Math.round(cam.y*2)/2);
  const vis=(x,m=50)=>x>cam.x-m&&x<cam.x+W+m;
  cx.save();cx.translate(Math.round(cam.x*2)/2,Math.round(cam.y*2)/2);drawArt(L);cx.restore();
  if(L.slip>0&&!L.boss)drawIce(L);for(const d of L.doors)drawDoor(L,d);drawWeak(L);drawPareti(L);
  if(L.exit){const e=L.exit,x=e.x*T+8,y=e.y*T,b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(x+a,y+c,w,h)};
    if(e.gate){b(-19,-46,6,46,'#a89c90');b(13,-46,6,46,'#a89c90');b(-21,-50,10,5,'#d8ccbc');b(11,-50,10,5,'#d8ccbc');for(let i=-4;i<=4;i++){b(i*3-.5,-36-(16-i*i)*.4,1.5,36+(16-i*i)*.4,'#282c38')}b(-13,-30,26,2,'#282c38');b(-13,-8,26,2,'#282c38')}
    else{b(-14,-42,28,42,'#30202c');b(-13,-41,26,41,'#d8c8b0');b(-10,-37,20,37,'#201828');b(-10,-37,20,37,'rgba(255,220,130,.45)');for(let i=0;i<5;i++){b(-10+i*2,-4-i*4,20-i*2,4,'#a89c98');b(-10+i*2,-4-i*4,20-i*2,1,'#f0e8e0')}}
    b(-20,-62,40,10,'#187048');b(-20,-62,40,1,'#50c088');ptxt('USCITA',x,y-60,'#fff',{al:'c',sh:null})}
  for(const f of L.fix)if(vis(f.px))drawFix(f);
  for(const s of L.signs)if(vis(s.x*T)){const x=s.x*T+8,y=s.y*T;cx.fillStyle='#38241c';cx.fillRect(x-1.5,y-10,3,10);cx.fillRect(x-9,y-21,18,12);cx.fillStyle='#d8a058';cx.fillRect(x-8,y-20,16,10);cx.fillStyle='#784c28';cx.fillRect(x-5,y-17.5,10,1);cx.fillRect(x-5,y-14.5,7,1)}
  for(const f of L.flags)if(vis(f.x))blit(ITEM.flag[f.on?1:0],f.x+5,f.y+1);
  const sk=SKIN[L.theme]||{};for(const m of L.movers)if(m.kind==='treno')drawRail(m);
  for(const m of L.movers)if(vis(m.x,70)){if(sk[m.kind])sk[m.kind](m);else if(m.kind==='lily'){if(L.theme==='giardino')blit(ITEM.lily,m.x+m.w/2,m.y+6);else{const b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(m.x+a,m.y+c,w,h)};b(0,-1,m.w,7,'#8c2840');b(1,0,m.w-2,5,'#f86088');for(let i=3;i<m.w-3;i+=8)b(i,0,4,5,'#fff0f0');b(1,0,m.w-2,1,'#ffd0d8')}}
    else if(m.kind==='plat');
    else if(m.kind==='panni'){const q=m.sq>0?m.sq--*.7:0;for(const a of[-3,m.w+1]){cx.fillStyle='#484858';cx.fillRect(m.x+a,m.y-8,2,40)}for(let i=0;i<m.w;i++){const y=m.y+Math.sin(i/m.w*Math.PI)*(3+q);cx.fillStyle='#e8e0d0';cx.fillRect(m.x+i,y,1,1.5);const c=Math.floor(i/12);if(i%12<10){cx.fillStyle=['#f8f4ff','#58a0d8','#f06878','#f8d860'][c%4];cx.fillRect(m.x+i,y+1.5,1,16+c%2*4+Math.sin(frame*.1+i*.3));if(i%12<2){cx.fillStyle='rgba(255,255,255,.5)';cx.fillRect(m.x+i,y+1.5,1,14)}}}}
    else if(m.kind==='beat'){const off=moverOff(m),c=m.ph>0?['#e04890','#ff90c8']:['#3098d8','#90e0ff'],go=m.dir*m.ph<0||m.wait<24;if(off){cx.strokeStyle=c[0];cx.globalAlpha=.55;cx.lineWidth=1;cx.strokeRect(m.x+.5,m.y+.5,m.w-1,6);cx.globalAlpha=1}else if(!go||frame%6<4){cx.fillStyle='#140c1c';cx.fillRect(m.x-1,m.y-1,m.w+2,9);cx.fillStyle=c[0];cx.fillRect(m.x,m.y,m.w,7);cx.fillStyle=c[1];cx.fillRect(m.x,m.y,m.w,2);for(let i=4;i<m.w-3;i+=8){cx.fillStyle='#fff';cx.fillRect(m.x+i,m.y+3,3,2)}}}
    else if(m.kind==='crumble'){const X=m.x+(m.t>0&&!m.off?(frame&2)-1:0),b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(X+a,m.y+c,w,h)};if(L.insp){if(!m.off||m.y<m.y0+220){b(-.5,-.5,m.w+1,11,'#302830');b(0,0,m.w,10,m.t>20?'#c08878':'#a09890');b(0,0,m.w,2,'#e0d8d0');b(4,10,1.5,4,'#a85838');b(m.w-7,10,1.5,5,'#a85838');if(m.t>12&&!m.off){b(9,2,1.5,7,'#302830');b(m.w-12,1,1.5,8,'#302830')}}continue}if(!m.off||m.y<m.y0+220){b(-.5,-.5,m.w+1,17,'#5c3c20');b(0,0,m.w,16,m.t>20?'#d08850':'#c49860');b(0,0,m.w,1.5,'#f0d098');b(m.w/2-2,0,4,16,'#e0c088');b(3,9,6,4,'#fff0d8');if(m.t>12&&!m.off){b(6,2,1,9,'#5c3c20');b(m.w-9,3,1,8,'#5c3c20')}}}
    else{for(const a of[8,m.w-9]){cx.fillStyle='#282830';cx.fillRect(m.x+a,m.y0-70,1.5,m.y-m.y0+70)}const b=(a,c,w,h,f)=>{cx.fillStyle=f;cx.fillRect(m.x+a,m.y+c,w,h)};b(1,-44,m.w-2,4,'#505868');b(2,-40,2,40,'#788090');b(m.w-4,-40,2,40,'#788090');b(4,-40,m.w-8,40,m.on?'rgba(255,230,150,.16)':'rgba(0,0,0,.28)');b(0,0,m.w,7,'#303440');b(0,0,m.w,2,'#c8d0dc');for(let i=0;i<m.w;i+=8){b(i,3,4,3,'#f0c020')}b(m.w/2-3,-43,6,2,m.on?'#58f070':'#f04030')}}
  for(const s of L.swings)if(vis(s.x,120)){const a=Math.sin(s.a||0)*s.amp;
    if(GANCI[s.k]){GANCI[s.k](s.x+Math.sin(a)*s.len,s.y+Math.cos(a)*s.len,a,s);continue}
    if(s.k==='lamp'){const X=s.x+Math.sin(a)*s.len,Y=s.y+Math.cos(a)*s.len;for(let i=0;i<s.len-14;i+=4){const k=i/s.len;cx.fillStyle=i%8?'#a07828':'#f0d070';cx.fillRect(s.x+(X-s.x)*k-1,s.y+(Y-s.y)*k,2,3)}cx.save();cx.translate(X,Y-10);cx.rotate(-a*.6);for(let i=-3;i<=3;i++){const q=Math.abs(i)*-1.5;cx.fillStyle='#fff4c0';cx.fillRect(i*6-1,q-6,2.5,5);cx.fillStyle='#ffb040';cx.fillRect(i*6-.5,q-8,1.5,2);cx.fillStyle='#e0b040';cx.fillRect(i*6-2,q-1,4.5,3);cx.fillStyle='#d8f0f8';cx.fillRect(i*6,q+2,1.5,4)}cx.fillStyle='#c89030';cx.fillRect(-20,0,41,2);cx.restore();continue}
    for(let i=0;i<s.len;i+=1){const k=i/s.len,b=a*(.75+.25*k),x=s.x+Math.sin(b)*i,y=s.y+Math.cos(b)*i;cx.fillStyle='#24502c';cx.fillRect(x-1.5,y,3.5,1.5);cx.fillStyle='#80c050';cx.fillRect(x-1,y,1,1.5);if(i%17===8){cx.fillStyle='#58a040';cx.fillRect(x+(i%34===8?1:-5),y,5,2)}}cx.fillStyle='#d8f080';cx.fillRect(s.x+Math.sin(a)*s.len-2,s.y+Math.cos(a)*s.len-3,4,4)}
  for(const f of L.folk)if(vis(f.px))drawFolk(f);
  for(const c of L.coins)if(vis(c.x))blit(ITEM.coin[Math.floor(frame/7+c.x*.05)%4],c.x,c.y+4.5);
  for(const p of L.pups)if(vis(p.x)&&ITEM[p.t])blit(ITEM[p.t],p.x+6,p.y+12+Math.sin(frame*.08)*2);
  if(L.spettri)drawSpettri(L);drawHaz(L);drawOffice(L);if(L.boss)drawBoss(L);
  for(const o of L.foes)if(vis(o.x))drawFoe(o);
  for(const h of[...heroes].reverse()){use(h);if(!(P.inv>0&&P.stun<=0&&Math.floor(frame/3)%2)){const f=P.st==='climb'?HERO[selChar].climb[Math.floor((P.climbN||0)/6)%4]:heroFrame(selChar,P.st,frame,P.actRef&&P.actRef.t==='paint'?'roller':'hammer');const X=P.x+P.w/2,Y=P.y+P.h+1;if(P.onG){cx.fillStyle='rgba(20,10,36,.32)';cx.beginPath();cx.ellipse(X,Y,7,1.8,0,0,7);cx.fill();if(P.st==='run'||P.st==='walk')for(let i=0;i<3;i++){const a=(frame+i*5)%15;cx.fillStyle=`rgba(232,220,200,${.55*(1-a/15)})`;cx.beginPath();cx.arc(X-P.face*(6+a*.7),Y-1.5-a*.3,1.4+a*.14,0,7);cx.fill()}}
      const sq=P.onG?1:1+Math.max(-.1,Math.min(.14,-P.vy*.05));cx.save();cx.translate(X,Y);cx.scale(1/sq,sq);cx.translate(-X,-Y);blit(f,X,Y+(P.swing?6:0),P.face<0);cx.restore()}
  if(P.actRef&&P.actRef.prog>0)bar(P.actRef.px+8,P.actRef.py-48,P.actRef.prog,'#f8c028');drawTag(h)}toP1();
  for(const h of hammers){cx.save();cx.translate(h.x,h.y);cx.rotate(h.rot);cx.drawImage(ITEM.hammer,-6,-7,12,14);cx.restore()};
  drawFuga(L);drawVelo(L);
  // acqua ed erba davanti ai personaggi
  const x0=Math.max(0,Math.floor(cam.x/T)),x1=Math.min(L.w,x0+15),y0=Math.max(0,Math.floor(cam.y/T)),y1=Math.min(L.h,y0+24);
  for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++)if(L.g[y][x]==='~'){if(L.theme==='sarta'){drawPins(L,x,y);continue}const lq=STYLE[L.theme].liq||['rgba(40,130,150,.72)','rgba(20,80,110,.88)','#c8f4f0'],top=L.at(x,y-1)!=='~',X=x*T,Y=y*T;cx.fillStyle=top?lq[0]:lq[1];for(let i=0;i<16;i+=2){const w=top?Math.sin((X+i)*.12+frame*.06)*1.5+3:0;cx.fillRect(X+i,Y+w,2,16-w);if(top){cx.fillStyle=lq[2];cx.fillRect(X+i,Y+w,2,1);cx.fillStyle=lq[0]}}if((x*7+y*5+(frame>>4))%9<2){cx.fillStyle='rgba(180,240,240,.5)';cx.fillRect(X+3+(frame>>3)%8,Y+9,6,1)}}
  if(L.wind)for(const w of L.wind){const k=(lvT+w.ph)%320;if(k>165)for(let i=0;i<(k>200?16:5);i++){const a=(i*61+frame*(k>200?4.5:2))%(w.w*T),X=(w.f>0?w.x*T+a:(w.x+w.w)*T-a);cx.fillStyle='rgba(255,255,255,.45)';cx.fillRect(X,cam.y+50+(i*47)%230+Math.sin(a*.05)*4,14,1)}}
  if(L.flood)drawFlood(L);
  for(const g of L.grass)for(let i=0;i<g.w*T;i+=2){const X=g.x*T+i,Y=g.y*T;if(!vis(X,4))continue;const nh=heroes.find(p=>Math.abs(X-p.x-5)<10&&Math.abs(p.y+p.h-Y)<4),near=!!nh,h=15+((i*37)%9),s=Math.sin(frame*.04+i*.3)*1.5+(near?Math.sign(X-nh.x-5)*2:0);cx.fillStyle=i%6?'#2c7038':'#48983c';cx.fillRect(X,Y-h*.6,1.5,h*.6);cx.fillStyle=i%4?'#58a840':'#98d858';cx.fillRect(X+s,Y-h,1.5,h*.45)}
  for(const l of leaves2){cx.fillStyle=l.p>3?'#d8c850':'#88b848';cx.fillRect(l.x,l.y,3,1.5)}
  cx.restore();drawLight(L);
  cx.save();cx.translate(-Math.round(cam.x*2)/2,-Math.round(cam.y*2)/2);
  const fl=flashLife;flashLife=0;drawParts();flashLife=fl;
  const atSign=(s,h)=>Math.abs(s.x*T+8-h.x-5)<20&&Math.abs(s.y*T-h.y-h.h)<20;
  for(const s of L.signs)if(heroes.some(h=>atSign(s,h)))say(s.s,s.x*T+8,s.y*T-52);
  drawUpstairs(L);if(L.boss)drawBossSay(L.boss)
  if(bubble)say(bubble.s,bubble.x,bubble.y);
  else for(const h of heroes){use(h);if(!mine(h)||!P.onG||P.actT>0||L.signs.some(s=>atSign(s,h)))continue;const r=nearFix(L),d=nearDoor(L),k=actKey();if(r)say(k+': '+(r.st?'SALVA':FIXES[r.t].n),r.px+8,r.py-52);else if(d)say(d===L.exit?k+': ESCI':d.n,d===L.exit?d.x*T+8:d.x,(d===L.exit?d.y*T-64:d.y-52));else{const p=nearParete(L,P);if(p)say(k+': SFONDA',p.x*T+8,p.y*T-56)}}
  toP1();
  cx.restore();
  if(L.par3)tileX(L.par3,cam.x*1.35,vh-46+((L.h*T-vh)-cam.y)*.5);
  if(flashLife>0){cx.globalAlpha=flashLife/12;cx.fillStyle=flashColor;cx.fillRect(0,0,W,vh);cx.globalAlpha=1}
  cx.restore();if(L.hub){drawTicker();drawFresh()}drawInsideHUD(L)}
function icon(c,x,y,s=1){cx.drawImage(c,x,y,c.width/2*s,c.height/2*s)}
function drawInsideHUD(L){cx.fillStyle='#140c1c';cx.fillRect(0,0,W,L.hub?15:26);cx.fillStyle='#302840';cx.fillRect(0,0,W,L.hub?14:25);cx.fillStyle='#5c5078';cx.fillRect(0,0,W,1);
  if(lives<=6)for(let i=0;i<lives;i++)icon(ITEM.heart,3+i*10,3);else{icon(ITEM.heart,3,3);ptxt('*'+lives,14,4)}if(heroes.some(h=>h.shield))icon(ITEM.helmet,128,2,.8);
  icon(ITEM.hammer,66,2,.75);ptxt(hammerCount,78,4);icon(ITEM.coin[0],92,3);ptxt(save.coins+(L.hub?0:lvCoins),103,4,'#f8d048');
  ptxt(String(score).padStart(6,'0'),W-4,4,'#fff',{al:'r'});
  if(L.boss)drawBossBar(L.boss);else if(!L.hub){const f=L.fix.filter(f=>f.done).length,s=Math.floor(lvT/60);
    ptxt('LAVORI '+f+'/'+L.fix.length,4,16,f===L.fix.length?'#58f070':'#e8dcc8');ptxt('SALVI '+npcRescued+'/'+L.folk.length,78,16,npcRescued===L.folk.length?'#58f070':'#e8dcc8');if(L.insp)ptxt(inspText(L.insp),W-4,16,inspCol(L.insp),{al:'r'});else ptxt(Math.floor(s/60)+':'+String(s%60).padStart(2,'0'),W-4,16,s<=L.par?'#e8dcc8':'#f87850',{al:'r'})}
  const hint=L.boss?BOSS_HINT[L.id]:FACS[L.id]?(hasFac(L.id)?'FACOLTÀ GIÀ OTTENUTA':'PREMIO: '+FACS[L.id].n):'',TT=hint?190:130;if(lvT<TT){const a=lvT<TT-30?Math.min(1,lvT/12):(TT-lvT)/30;cx.globalAlpha=a;cx.fillStyle='rgba(20,12,28,.85)';cx.fillRect(0,96,W,hint?46:34);cx.fillStyle='#f8c028';cx.fillRect(0,96,W,1);cx.fillRect(0,hint?141:129,W,1);ptxt(L.name,W/2,106,'#f8d048',{al:'c',z:L.name.length>16?1:2});if(hint)ptxt(hint,W/2,128,'#fff',{al:'c'});cx.globalAlpha=1}}
function panel(y,h){cx.fillStyle='rgba(10,6,20,.72)';cx.fillRect(0,0,W,H);cx.fillStyle='#140c1c';cx.fillRect(9,y-1,W-18,h+2);cx.fillStyle='#403458';cx.fillRect(10,y,W-20,h);cx.fillStyle='#f8c028';cx.fillRect(10,y,W-20,2);cx.fillRect(10,y+h-2,W-20,2)}
function drawResult(){if(res.boss){drawBossResult();return}resT++;const e=resExtra();panel(60,180+e);ptxt('FATTO!',W/2,72,'#58f070',{al:'c',z:2});ptxt(world.name,W/2,94,'#f8d048',{al:'c'});
  for(let i=0;i<3;i++)star(W/2-34+i*34,122,resT>20+i*18?13:Math.max(2,13),i<res.n&&resT>20+i*18,selDiff===2);
  const L=world,s=Math.floor(lvT/60),row=(y,a,b,ok)=>{ptxt(a,20,y,'#e8dcc8');ptxt(b,W-20,y,ok?'#58f070':'#f87850',{al:'r'})};
  row(148,'LAVORI',res.f+'/'+L.fix.length,res.s[0]);row(161,'SALVATI',npcRescued+'/'+L.folk.length,res.s[1]);row(174,'TEMPO (MAX '+L.par+'S)',s+'S',res.s[2]);row(187,'MONETE','+'+lvCoins,true);
  let y=200;if(res.sec>=0){row(y,'SEGRETO',res.sec?'TROVATO!':'NON TROVATO',res.sec);y+=13}
  if(res.fac){const F=FACS[res.fac];cx.fillStyle='#187048';cx.fillRect(16,y-2,W-32,36);cx.fillStyle='#58f070';cx.fillRect(16,y-2,W-32,1);ptxt('FACOLTÀ OTTENUTA!',W/2,y+2,'#f8f080',{al:'c'});ptxt(F.n,W/2,y+13,'#fff',{al:'c'});ptxt(F.d,W/2,y+24,'#c8f8d0',{al:'c'});y+=40}
  ptxt('PUNTI '+score,W/2,y,'#fff',{al:'c'});ptxt(nextText(),W/2,y+13,'#58f070',{al:'c'});if(frame%50<34)ptxt(isMobile?'TOCCA PER CONTINUARE':'INVIO: AVANTI',W/2,y+26,'#f8d048',{al:'c'})}
// Righe in più nel risultato: il segreto del livello e la facoltà appena ottenuta
const resExtra=()=>state==='idone'&&res&&!res.boss?(res.sec>=0?13:0)+(res.fac?40:0):0;
function drawInsideOver(){resT++;const off=FACS[world.id];panel(80,off?146:120);ptxt(world.insp&&world.insp.t<=0?'INAGIBILE!':'LICENZIATO!',W/2,94,'#f85038',{al:'c',z:2});blit(HERO[selChar].hit[0],W/2,152);ptxt('PUNTI '+score,W/2,160,'#fff',{al:'c'});if(frame%50<34)ptxt(isMobile?'TOCCA: RIPROVA':off?'INVIO: RIPROVA':'INVIO: RIPROVA  ESC: MAPPA',W/2,180,'#f8d048',{al:'c'});if(off&&!net.guest)button(isMobile?'CI TORNO DOPO':'ESC: CI TORNO DOPO',W/2-55,196,110,'#405898')}
function drawInsidePause(){const off=FACS[world.id];panel(100,isMobile?178:128);ptxt('PAUSA',W/2,112,'#f8d048',{al:'c',z:2});ptxt(isMobile?'TOCCA: RIPRENDI':'P: RIPRENDI',W/2,140,'#fff',{al:'c'});cx.fillStyle='#884028';cx.fillRect(W/2-55,158,110,20);cx.fillStyle='#c87048';cx.fillRect(W/2-55,158,110,2);ptxt(quitText(world.hub?(isMobile?'TITOLO':'Q: TITOLO'):off?(isMobile?'CI TORNO DOPO':'Q: CI TORNO DOPO'):(isMobile?'TORNA ALLA MAPPA':'Q: ALLA MAPPA')),W/2,165,'#fff',{al:'c'});
  const fs=Object.keys(FACS).filter(hasFac);ptxt(fs.length?'FACOLTÀ:':'FACOLTÀ: NESSUNA',W/2,190,'#e8dcc8',{al:'c'});fs.forEach((k,i)=>ptxt(FACS[k].n,W/2,201+i*10,'#58f070',{al:'c'}))}
function leaveInside(){if(world.hub){state='title';titleIdle=0;AU.titleM()}else if(FACS[world.id])laterOffice();else{score=startScore;openMap(world.id)}}
// Dopo una bandiera si riparte da lì, tenendo riparazioni e condòmini salvati (-500 punti)
function retryInside(){if(world.check){lives=maxLives();hammerCount=Math.max(1,hammerCount);score=Math.max(startScore,score-500);if(world.flood)world.flood.y=Math.max(world.flood.y,world.check[1]+70);if(world.insp)world.insp.t=Math.max(world.insp.t,Math.round(3300*[1.35,1,.8][selDiff]));world.shots=[];parts=[];floats=[];hammers=[];bubble=null;heroReset(...world.check);updateCam(world,camHero(),true);state='inside';insideMusic();lendHand(world.id);return}
  score=startScore;lives=maxLives();hammerCount=startHammers();enterLevel(world.id);lendHand(world.id)}
