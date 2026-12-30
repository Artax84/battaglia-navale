const CHARS=[
  {name:'MURATORE',type:'Operaio',spd:3,jmp:2,col:'#E83820',col2:'#C02010',skin:'#D8A068',hat:'#E8C820',hat2:'#D0B018',hair:'#503020',pants:'#485888',shoes:'#604020',spec:'Dipinge 2x',cn:'',
   acc:'stubble',build:'stocky'},
  {name:'ARCHITETTO',type:'Tecnico',spd:2,jmp:3,col:'#E868C8',col2:'#B840A0',skin:'#F0C8B0',hat:'#FFF',hat2:'#D0D0D0',hair:'#301820',pants:'#383838',shoes:'#282828',spec:'Infissi 2x',cn:'',
   acc:'ponytail',build:'slim'},
  {name:'PENSIONATO',type:'Veterano',spd:1,jmp:1,col:'#38A838',col2:'#207020',skin:'#D8B080',hat:'#585858',hat2:'#404040',hair:'#B0B0B0',pants:'#605040',shoes:'#483828',spec:'Invincibile 3s',cn:'',
   acc:'glasses',build:'round'},
  {name:'BANCARIO',type:'Impiegato',spd:2,jmp:2,col:'#2848A8',col2:'#183880',skin:'#E8C098',hat:'#282828',hat2:'#181818',hair:'#302018',pants:'#283048',shoes:'#181818',spec:'Punti x1.5',cn:'',
   acc:'tie',build:'medium'},
  {name:'MEDIATORE',type:'Professionista',spd:2,jmp:2,col:'#686868',col2:'#484848',skin:'#E0B890',hat:'#282828',hat2:'#181818',hair:'#282018',pants:'#383838',shoes:'#181818',spec:'6 vite',cn:'',
   acc:'briefcase',build:'medium'},
  {name:'SEGRETARIA',type:'Impiegata',spd:4,jmp:2,col:'#D04890',col2:'#A03070',skin:'#F8D0B8',hat:'#F8E080',hat2:'#E8D060',hair:'#F8E080',pants:'#282828',shoes:'#C03060',spec:'Velocità max',cn:'',
   acc:'earring',build:'slim'},
];
function cName(i){return CHARS[i].cn||CHARS[i].name}
const DIFF=[
  {name:'FACILE',col:'#40A020',timeMul:1.4,obsRateMul:1.5,obsSpdMul:0.75,desc:'5 vite, meno nemici'},
  {name:'NORMALE',col:'#D89020',timeMul:1.0,obsRateMul:1.0,obsSpdMul:1.0,desc:'3 vite, equilibrata'},
  {name:'DIFFICILE',col:'#D04020',timeMul:0.7,obsRateMul:0.6,obsSpdMul:1.3,desc:'2 vite, stelle rosse!'},
];
let selDiff=1;
// Chi controlla la facciata del 3° piano: testi in un posto solo, che una copia può sostituire
let GUARDIE={via:'ARRIVANO GLI ISPETTORI!',colpo:'-2 ISPETTORI!',msg:'ISPETTORI!',da:'DAGLI ISPETTORI',segno:'#fff8e8'};
const LVLS=[
  {name:'PRIMA MANO',time:60,maxFloor:0,desc:'Bonifica il Piano Terra'},
  {name:'APPRENDISTA',time:80,maxFloor:1,desc:'1° Piano — salva i condòmini!'},
  {name:'MANI IN PASTA',time:100,maxFloor:2,desc:'2° Piano — attento ai vigili!'},
  {name:'MAESTRO',time:120,maxFloor:3,desc:'3° Piano — occhio ai controlli!'},
  {name:'IL SOTTOTETTO',time:120,maxFloor:4,desc:'Il sottotetto!'},
];
let state='title',selChar=0,curLvl=0,frame=0,score=0,lives=3,combo=0,maxCombo=0,comboMult=1;
let timer=120,timerAcc=0,urgStart=false,overReason='',maxFloor=0;
let wins=[],paints=[],scafs=[],lads=[],obs=[],pups=[],parts=[],hammers=[],npcs=[];
let obsTimer=0,pupTimer=0,blockMsg='',blockMsgT=0,introTimer=0,namingChar=-1,hammerCount=0,npcRescued=0;
let P={x:90,y:268,w:12,h:16,vx:0,vy:0,spd:1.4,onG:false,onL:false,face:1,st:'idle',anim:0,animT:0,actT:0,actRef:null,actMaxT:60,inv:0,stun:0,crouch:false,crouchH:9,normH:16,coyote:0,jbuf:0,spdBoostT:0};
const GRAV=0.19;
// Arcade extras: pause, hit-stop, attract mode, CRT toggle, persistent hi-score
let pausePrev='play',hitStop=0,titleIdle=0,demoT=0,demoKeys={};
let crtOn=true,musVol=2,sfxVol=2,hiScore=0,hiCombo=0;
const WB_SET='wb.settings.v1',WB_HI='wb.hiscore.v1';
try{const s=JSON.parse(localStorage.getItem(WB_SET)||'{}');if(typeof s.crt==='boolean')crtOn=s.crt;padOn=s.pad===true;const v=n=>[0,1,2].includes(n)?n:2;musVol=v(s.mus);sfxVol=v(s.sfx);
  const h=JSON.parse(localStorage.getItem(WB_HI)||'{}');if(typeof h.hi==='number')hiScore=h.hi;if(typeof h.combo==='number')hiCombo=h.combo}catch(e){}
function saveSet(){try{localStorage.setItem(WB_SET,JSON.stringify({crt:crtOn,pad:padOn,mus:musVol,sfx:sfxVol}))}catch(e){}}
function toggleCRT(){crtOn=!crtOn;AU.sel();try{saveSet()}catch(e){}}
function saveHi(){if(isDemo||net.guest)return;if(score>hiScore)hiScore=score;if(maxCombo>hiCombo)hiCombo=maxCombo;try{localStorage.setItem(WB_HI,JSON.stringify({hi:hiScore,combo:hiCombo}))}catch(e){}}
function togglePause(){if(state==='play'){pausePrev='play';state='pause'}else if(state==='pause'){state=pausePrev;state==='inside'?insideMusic():timer<=30?AU.urgM():AU.gameM()}}
function wakeAttract(){titleIdle=0}
function exitDemo(){state='title';titleIdle=0;clearKeys();AU.titleM()}
// NPC condòmini types (visual variety)
const NPC_TYPES=[
  {name:'NONNA',skin:'#F0C8A0',shirt:'#8050A0',hair:'#C0C0C0',hat:null,skirt:true},
  {name:'BAMBINO',skin:'#F0C8A0',shirt:'#40A0E0',hair:'#604020',hat:null,skirt:false,small:true},
  {name:'NONNO',skin:'#E8C098',shirt:'#40804C',hair:'#B0B0B0',hat:'#604020',skirt:false},
  {name:'SIGNORA',skin:'#F0C0A8',shirt:'#D06090',hair:'#301810',hat:null,skirt:true},
  {name:'RAGAZZO',skin:'#E8C098',shirt:'#E8E020',hair:'#201008',hat:'#D04020',skirt:false},
];
function winDone(w){return w.state==='shuttered'}
function winActionable(w){return w.state==='broken'||w.state==='framed'||w.state==='glazed'}
// Shutter colors
const SH_DARK='#33383d',SH_MID='#565c62',SH_LIGHT='#7c848a',SH_SLAT='#24282c',SH_WOOD='#4a4e52';

function startNaming(ci){namingChar=ci;state='naming';nameLabel.textContent='NOME PER '+CHARS[ci].name;nameIn.value=CHARS[ci].cn||'';nameBox.classList.add('show');setTimeout(()=>nameIn.focus(),100)}
function finishNaming(save){if(save&&namingChar>=0){CHARS[namingChar].cn=nameIn.value.trim().toUpperCase().slice(0,8)}nameBox.classList.remove('show');nameIn.blur();state='select';namingChar=-1}
document.getElementById('nameOk').onclick=()=>finishNaming(true);
document.getElementById('nameCancel').onclick=()=>finishNaming(false);
nameIn.addEventListener('keydown',e=>{if(e.key==='Enter'){finishNaming(true);e.preventDefault()}if(e.key==='Escape'){finishNaming(false);e.preventDefault()}});
function selBox(i){const col=i%2,row=Math.floor(i/2);return{x:4+col*98,y:102+row*41,w:94,h:36}}
function handleSelectTouch(tx,ty){
  if(askNew){clickAskNew(tx,ty);return}if(canRestart()&&hitRect(tx,ty,NEW_BTN.x,NEW_BTN.y-2,NEW_BTN.w,18)){askNewGame();return}
  for(let i=0;i<6;i++){const b=selBox(i);if(hitRect(tx,ty,b.x,b.y,b.w,b.h)){selChar=i;fixSel2(1);AU.sel();return}}
  for(let d=0;d<3;d++){const dx2=4+d*66,dy2=242;if(hitRect(tx,ty,dx2,dy2,62,16)){selDiff=d;AU.sel();return}}
  if(!isMobile&&hitRect(tx,ty,102,266,94,14)){togglePlayers();return}
  if(hitRect(tx,ty,isMobile?W/2-42:4,266,isMobile?84:94,14)){startNaming(selChar);return}
  if(hitRect(tx,ty,W/2-34,286,68,16)){confirmSelect();return}
  if(ONLINE&&!net.on&&hitRect(tx,ty,140,284,58,20)){openNet();return}
}
function fixSel2(d){while(sel2===selChar)sel2=(sel2+d+6)%6}
function togglePlayers(){if(net.on)return;coop=!coop;fixSel2(1);AU.sel()}
function confirmSelect(){setPlayers(coop&&(!isMobile||net.on)?2:1);score=0;AU.coin();if(save.storia)openMap();else openStory()}

let facUid=0;
const onTop=o=>o.fl===maxFloor;
function buildLevel(){facUid++;const lvl=LVLS[curLvl];const df=DIFF[selDiff];maxFloor=lvl.maxFloor;wins=[];paints=[];scafs=[];lads=[];obs=[];pups=[];parts=[];hammers=[];npcs=[];obsTimer=0;pupTimer=0;urgStart=false;npcRescued=0;
  timer=Math.floor(lvl.time*df.timeMul);timerAcc=0;combo=0;maxCombo=0;comboMult=1;blockMsg='';blockMsgT=0;hammerCount=Math.max(hammerCount,1);
  screenShake=0;flashLife=0;floats=[];hitStop=0;
  scafs.push({x:0,y:GROUND_Y,w:W,h:4,fl:-1});const topV=Math.min(maxFloor,3);
  for(let f=0;f<=topV;f++)scafs.push({x:PX-6,y:floorY(f),w:PW+12,h:3,fl:f});
  if(maxFloor>=4)scafs.push({x:PX+10,y:floorY(4),w:PW-20,h:3,fl:4});
  const ladX=[PX+16,PX+PW/2-4,PX+PW-26];
  for(let f=0;f<Math.min(maxFloor,3);f++){(f%2===0?[0,2]:[1]).forEach(li=>{lads.push({x:ladX[li],y:floorY(f+1),w:9,h:FH,fl:f})})}
  if(maxFloor>=0){lads.push({x:PX+34,y:floorY(0),w:9,h:GROUND_Y-floorY(0),fl:-1});lads.push({x:PX+PW-44,y:floorY(0),w:9,h:GROUND_Y-floorY(0),fl:-1})}
  if(maxFloor>=4)lads.push({x:PX+PW/2-4,y:floorY(4),w:9,h:FH,fl:3});

  // === 3 WINDOWS PER FLOOR: left balcony, center window, right balcony ===
  for(let f=1;f<=Math.min(maxFloor,3);f++){
    const fy=floorY(f);
    wins.push({x:PX+10,y:fy-FH+6,w:28,h:40,state:'broken',progress:0,fl:f,wtype:'balcony',balcony:true,arch:f===1});
    wins.push({x:PX+PW/2-16,y:fy-FH+14,w:32,h:26,state:'broken',progress:0,fl:f,wtype:'window',balcony:false,arch:f===1});
    wins.push({x:PX+PW-38,y:fy-FH+6,w:28,h:40,state:'broken',progress:0,fl:f,wtype:'balcony',balcony:true,arch:f===1});
  }
  if(maxFloor>=4){[PX+25,PX+PW-55].forEach(wx=>{wins.push({x:wx,y:floorY(4)-FH+LOOK.attic.dy,w:24,h:LOOK.attic.h,state:'broken',progress:0,fl:4,wtype:'window',balcony:false,arch:false})})}

  const paintX=[PX+2,PX+50,PX+98];
  for(let f=0;f<=Math.min(maxFloor,3);f++){const py=floorY(f)-12;paintX.forEach((px2,i)=>{paints.push({x:px2+((f+i)%2)*4,y:py,w:36,h:8,state:'damaged',progress:0,fl:f})})}
  if(maxFloor>=4){[PX+20,PX+PW-58].forEach(px2=>{paints.push({x:px2,y:floorY(4)-10,w:40,h:8,state:'damaged',progress:0,fl:4})})}
  // Spawn trapped NPCs (condòmini) from level 2+.
  // fix: pick each spot from the remaining FREE (floor,position) pairs so two
  // NPCs can never overlap (the old retry could land on an occupied slot).
  // I piani già passati restano riparati: si lavora solo su quello nuovo
  for(const w of wins)if(w.fl<maxFloor)w.state='shuttered';for(const p of paints)if(p.fl<maxFloor)p.state='painted';
  if(curLvl>=1){
    const npcCount=Math.min(curLvl,2);
    const slots=[];const positions=[PX+18,PX+PW/2-8,PX+PW-30];
    const f=Math.min(maxFloor,3);positions.forEach(px2=>slots.push({f,px2}));
    for(let n=0;n<npcCount&&slots.length>0;n++){
      const ntype=NPC_TYPES[Math.floor(Math.random()*NPC_TYPES.length)];
      const si=Math.floor(Math.random()*slots.length);const slot=slots.splice(si,1)[0];
      npcs.push({x:slot.px2,y:floorY(slot.f)-FH+12,fl:slot.f,type:ntype,state:'trapped',progress:0,rescueT:0,rescueMax:40,anim:Math.random()*6.28})}}
  heroes.forEach((P,i)=>{P.normH=16;P.crouchH=9;P.ride=P.stair=P.swing=null;P.x=PX+PW/2-6+(two()?i*24-12:0);P.y=GROUND_Y-P.normH;P.w=12;P.spd=1.4;P.hidden=P.shield=false;P.h=P.normH;P.vx=0;P.vy=0;P.onG=true;P.onL=false;P.face=1;P.st='idle';P.actT=0;P.actRef=null;P.inv=(two()?P.ci:selChar)===2?180:0;P.stun=0;P.crouch=false;P.coyote=0;P.jbuf=0;P.spdBoostT=0})}

// === GAME LOGIC ===
function updatePlayer(){if(P.stun>0){P.stun--;P.st='hit';return}
  if(P.spdBoostT>0){P.spdBoostT--;if(P.spdBoostT===0)P.spd=1.4} // fix: coffee boost is frame-based, no stray setTimeout
  if(P.actT>0){P.actT--;P.st='action';if(P.actRef)P.actRef.progress=1-P.actT/P.actMaxT;if(P.actT<=0&&P.actRef){completeAction(P.actRef);P.actRef=null}return}
  const ch=CHARS[selChar],sm=1+(selChar===5?ch.spd*0.15:ch.spd*0.12),jm=1+ch.jmp*0.08;let mx=0,my=0;
  if(kd('l')){mx=-1;P.face=-1}if(kd('r')){mx=1;P.face=1}
  if(kd('u'))my=-1;if(kd('d'))my=1;
  const pcx=P.x+P.w/2,feet=P.y+P.h;let lad=null;
  for(const l of lads){if(pcx>l.x-2&&pcx<l.x+l.w+2&&P.y<l.y+l.h&&feet>l.y-2){lad=l;break}}
  if(!lad&&my>0&&P.onG){for(const l of lads){if(pcx>l.x-2&&pcx<l.x+l.w+2&&Math.abs(l.y-feet)<10){lad=l;P.y+=4;P.onG=false;break}}}
  const wantCrouch=my>0&&P.onG&&!P.onL&&!lad;
  if(wantCrouch&&!P.crouch){P.crouch=true;P.h=P.crouchH;P.y=P.y+(P.normH-P.crouchH)}
  if(!wantCrouch&&P.crouch){P.crouch=false;P.y=P.y-(P.normH-P.crouchH);P.h=P.normH}
  // Coyote time + jump buffering for responsive arcade jumps
  if(P.onG)P.coyote=6;else if(P.coyote>0)P.coyote--;
  if(kj('j'))P.jbuf=6;else if(P.jbuf>0)P.jbuf--;
  if(lad&&my!==0&&!P.crouch){P.onL=true;P.vy=my*1.3*sm;P.y+=P.vy;P.vx=0;P.x+=(lad.x+lad.w/2-P.w/2-P.x)*0.2;P.st='climb';if(my>0)P.onG=false}
  else{P.onL=false;P.vx=mx*P.spd*sm*(P.crouch?0.4:1);
    if(P.jbuf>0&&P.coyote>0&&!P.onL&&!P.crouch){P.vy=-3.6*jm;P.onG=false;P.coyote=0;P.jbuf=0;AU.jump()}
    if(!P.onG&&!P.onL){P.vy+=GRAV}P.x+=P.vx;P.y+=P.vy;if(P.crouch)P.st='crouch';else if(P.onG&&Math.abs(P.vx)>0.1)P.st='walk';else if(P.onG)P.st='idle';else P.st='jump'}
  if(!(P.onL&&my>0)){P.onG=false;const ft=P.y+P.h;for(const s of scafs){if(P.x+P.w>s.x&&P.x<s.x+s.w&&ft>=s.y&&ft<=s.y+12&&P.vy>=0){P.y=s.y-P.h;P.vy=0;P.onG=true;break}}}
  const topLimit=maxFloor>=4?floorY(4)-FH+4:floorY(Math.min(maxFloor,3))-FH+4;
  if(P.y<topLimit){P.y=topLimit;P.vy=0;if(blockMsgT<=0&&maxFloor<4){blockMsg='ZONA INTERDETTA';blockMsgT=60;AU.nope()}}
  P.x=Math.max(2,Math.min(W-P.w-2,P.x));if(P.y>GROUND_Y-P.h){P.y=GROUND_Y-P.h;P.vy=0;P.onG=true}
  // Stomp detection: pigeons AND monopattini
  // fix: use the CURRENT feet position (the old code reused a pre-movement value)
  if(P.vy>0&&!P.onG){const ft2=P.y+P.h;for(let i=obs.length-1;i>=0;i--){const o=obs[i];if(!o.active)continue;
    if((o.t==='pigeon'||o.t==='scooter')&&P.x+P.w>o.x+2&&P.x<o.x+o.w-2&&ft2>=o.y&&ft2<=o.y+o.h+4){
      o.active=false;const pts=o.t==='scooter'?80:50;const earned=pts*comboMult;score+=earned;combo++;updCombo();P.vy=-2.5;
      o.t==='scooter'?AU.scootCrash():AU.stomp();
      sparkType(o.x+o.w/2,o.y,'#F8D800',8,'star');doShake(2);hitStop=2;
      floatText(o.x,o.y-8,'+'+earned,'#F8D800');break}}}
  if(kj('x')){if(!tryAction()&&hammerCount>0&&!P.crouch)throwHammer()}
  P.animT++;if(P.animT>5){P.animT=0;P.anim=(P.anim+1)%6}if(P.inv>0)P.inv--;if(P===P1&&blockMsgT>0)blockMsgT--}

// PERMESSO DI COSTRUIRE (Ufficio tecnico): finestre e intonaco si riparano più in fretta
function tryAction(){const ok=tryAction0();if(ok&&hasFac('ufficio')&&!npcs.includes(P.actRef))P.actT=P.actMaxT=Math.round(P.actT*.7);return ok}
function tryAction0(){const only=P.want;P.want=null;if(only&&!busyWith(only)&&!refDone(only)){const w=wins.includes(only),n=npcs.includes(only);P.actT=P.actMaxT=w?({broken:[55,30],framed:[45,25],glazed:[35,20]})[only.state][selChar===1?1:0]:n?only.rescueMax:selChar===0?30:50;P.actRef=only;w&&only.state!=='broken'?(only.state==='framed'?AU.glass():AU.shutter()):w||n?AU.hammer():AU.paint();return true}
  const pcx=P.x+P.w/2,pcy=P.y+P.h/2;
  for(const w of wins)if(winActionable(w)&&!busyWith(w)&&Math.abs(pcx-(w.x+w.w/2))<30&&Math.abs(pcy-(w.y+w.h/2))<34){
    let t;
    if(w.state==='broken'){t=selChar===1?30:55;AU.hammer()}
    else if(w.state==='framed'){t=selChar===1?25:45;AU.glass()}
    else{t=selChar===1?20:35;AU.shutter()}
    P.actT=t;P.actMaxT=t;P.actRef=w;return true}
  for(const p of paints)if(p.state==='damaged'&&!busyWith(p)&&Math.abs(pcx-(p.x+p.w/2))<36&&Math.abs((P.y+P.h)-(p.y+p.h/2))<24){const t=selChar===0?30:50;P.actT=t;P.actMaxT=t;P.actRef=p;AU.paint();return true}
  // fix: 30 (not 28) — standing on the scaffold puts pcy exactly 28 units from
  // the NPC anchor, so the old <28 check forced a mid-jump rescue
  for(const npc of npcs)if(npc.state==='trapped'&&!busyWith(npc)&&Math.abs(pcx-(npc.x+6))<22&&Math.abs(pcy-(npc.y+8))<30){
    P.actT=npc.rescueMax;P.actMaxT=npc.rescueMax;P.actRef=npc;AU.hammer();return true}
  return false}

function completeAction(ref){const mult=selChar===3?1.5:1;
  if(wins.includes(ref)){
    const pts=ref.state==='broken'?50:ref.state==='framed'?75:100;
    if(ref.state==='broken'){ref.state='framed';AU.hammer()}
    else if(ref.state==='framed'){ref.state='glazed';AU.glass()}
    else if(ref.state==='glazed'){ref.state='shuttered';AU.shutter();doFlash('#FFF',4);hitStop=3}
    const earned=Math.floor(pts*comboMult*mult);score+=earned;
    ref.progress=0;combo++;updCombo();
    sparkType(ref.x+ref.w/2,ref.y+ref.h/2,'#FFF',8,'star');
    sparkType(ref.x+ref.w/2,ref.y+ref.h/2,'#F8D800',4,'shard');
    floatText(ref.x+ref.w/2-8,ref.y-8,'+'+earned,comboMult>=3?'#F878F8':'#F8D800')}
  else if(paints.includes(ref)){ref.state='painted';ref.progress=0;
    const earned=Math.floor(50*comboMult*mult);score+=earned;combo++;updCombo();AU.ding();
    sparkType(ref.x+ref.w/2,ref.y,'#F8E8B8',6,'paint');
    sparkType(ref.x+ref.w/2,ref.y,'#E0D0A0',4,'dust');
    floatText(ref.x+ref.w/2-8,ref.y-10,'+'+earned,comboMult>=3?'#F878F8':'#F8D800')}
  else if(npcs.includes(ref)){
    ref.state='rescued';ref.rescueT=0;npcRescued++;
    const earned=Math.floor(200*comboMult*mult);score+=earned;combo++;updCombo();
    AU.rescue();doFlash('#FFF',5);doShake(3);hitStop=3;
    sparkType(ref.x+6,ref.y+8,'#FFF',12,'confetti');
    sparkType(ref.x+6,ref.y+8,'#F8D800',8,'star');
    floatText(ref.x-4,ref.y-12,'SALVATO!','#40E040');
    floatText(ref.x+2,ref.y-4,'+'+earned,'#F8D800');
    if(Math.random()<0.5){const types=['panino','coffee','hammer'];const pt=types[Math.floor(Math.random()*types.length)];
      pups.push({t:pt,x:ref.x,y:ref.y+16,w:12,h:12,life:400})}}
  checkWin()}
function updCombo(){comboMult=combo>=10?5:combo>=5?3:combo>=3?2:1;if(combo>maxCombo)maxCombo=combo;
  if(comboMult>1){AU.combo();
    if(combo===3)floatText(P.x-4,P.y-24,'x2 COMBO!','#F8D800');
    if(combo===5){floatText(P.x-6,P.y-24,'x3 COMBO!','#F8A800');doFlash('#F8D800',3)}
    if(combo===10){floatText(P.x-8,P.y-24,'x5 MEGA!','#F878F8');doFlash('#F878F8',5);sparkType(P.x+6,P.y,'#F878F8',12,'confetti')}}}
function checkWin(){if((wins.length===0||wins.every(w=>winDone(w)))&&(paints.length===0||paints.every(p=>p.state==='painted'))){score+=Math.floor(timer)*10;
  if(npcs.length>0&&npcRescued===npcs.length)score+=npcs.length*300; // all condòmini saved bonus
  facadeDone();state='victory';AU.stop();AU.win();saveHi();
  for(let i=0;i<40;i++)sparkType(W/2+(Math.random()-.5)*100,120+Math.random()*80,'#FFF',1,'confetti');
  doFlash('#FFF',8)}}
function throwHammer(){hammerCount--;AU.throwH();hammers.push({x:P.x+P.w/2,y:P.y+4,vx:P.face*3.5,vy:-1,w:8,h:8,rot:0,life:120})}
function updateHammers(){for(let i=hammers.length-1;i>=0;i--){const h=hammers[i];h.x+=h.vx;h.y+=h.vy;h.vy+=0.06;h.rot+=0.3;h.life--;if(h.life<=0||h.x<-10||h.x>W+10||h.y>GROUND_Y){hammers.splice(i,1);continue}
  for(let j=obs.length-1;j>=0;j--){const o=obs[j];if(!o.active)continue;if((o.t==='pigeon'||o.t==='vase'||o.t==='scooter')&&h.x+h.w>o.x&&h.x<o.x+o.w&&h.y+h.h>o.y&&h.y<o.y+o.h){o.active=false;const earned=30*comboMult;score+=earned;combo++;updCombo();AU.stomp();
    sparkType(o.x+o.w/2,o.y+o.h/2,'#F8D800',6,'shard');floatText(o.x,o.y-8,'+'+earned,'#F8D800');hammers.splice(i,1);break}}}}

function spawnObs(){const df=DIFF[selDiff];obsTimer++;const rate=Math.max(60,Math.floor((200-curLvl*25)*df.obsRateMul));if(obsTimer<rate)return;obsTimer=0;
  const types=['pigeon'];if(curLvl>=1)types.push('vase');if(curLvl>=2){types.push('debris');types.push('scooter')}if(curLvl>=3)types.push('signora');
  const t=types[Math.floor(Math.random()*types.length)],mY=floorY(Math.min(maxFloor,3))-FH+10;
  const sm=df.obsSpdMul;
  switch(t){case'pigeon':{const d=Math.random()>.5?1:-1;obs.push({t:'pigeon',x:d>0?-16:W+16,y:mY+Math.random()*(GROUND_Y-40-mY),vx:d*(0.5+Math.random()*0.4+curLvl*0.08)*sm,vy:0,w:14,h:10,ph:Math.random()*6.28,active:true});break}
    case'vase':{const mf=Math.min(maxFloor,3);const ff=1+Math.floor(Math.random()*mf);obs.push({t:'vase',x:PX+20+Math.random()*(PW-40),y:floorY(ff)-FH+5,vx:0,vy:0.3*sm,w:10,h:12,active:true});break}
    case'debris':{const mf=Math.min(maxFloor,3);const ff=1+Math.floor(Math.random()*mf);obs.push({t:'debris',x:PX+15+Math.random()*(PW-30),y:floorY(ff)-FH+5,vx:(Math.random()-.5)*.3,vy:0.2*sm,w:8,h:8,active:true});break}
    case'scooter':{if(!obs.find(o=>o.t==='scooter'&&o.active)){
      // balance: never spawn a scooter on top of the player — pick the far side
      let d=Math.random()>.5?1:-1;const spawnX=d>0?-20:W+20;
      if(heroes.some(h=>Math.abs(h.x-spawnX)<50))d=-d;
      obs.push({t:'scooter',x:d>0?-20:W+20,y:GROUND_Y-14,vx:d*(1.2+Math.random()*0.6+curLvl*0.1)*sm,vy:0,w:18,h:14,active:true})}break}
    case'signora':{const f=Math.min(Math.min(maxFloor,3),2+Math.floor(Math.random()*2));obs.push({t:'signora',x:PX+20+Math.random()*(PW-40),y:floorY(f)-FH/2,vx:0,vy:0,w:16,h:18,active:true,life:150,splash:70});break}}
  if(curLvl>=2&&!obs.find(o=>o.t==='municipale'&&o.active)){const d=Math.random()>.5?1:-1;obs.push({t:'municipale',x:d>0?-16:W+16,y:GROUND_Y-16,vx:d*0.3*sm,vy:0,w:14,h:16,active:true,lookT:0,looking:false})}
  if(curLvl>=3&&!obs.find(o=>o.t==='ispettori'&&o.active)){const d=Math.random()>.5?1:-1;obs.push({t:'ispettori',x:d>0?-16:W+16,y:GROUND_Y-16,vx:d*0.35*sm,vy:0,w:14,h:16,active:true,lookT:0,looking:false})}}

function updateObs(){for(let i=obs.length-1;i>=0;i--){const o=obs[i];if(!o.active){obs.splice(i,1);continue}
  if(o.t==='pigeon'){o.x+=o.vx;o.ph+=.07;o.y+=Math.sin(o.ph)*.5;if(o.x<-30||o.x>W+30)o.active=false}
  else if(o.t==='vase'){o.vy+=.04;o.y+=o.vy;if(o.y>GROUND_Y){sparkType(o.x,GROUND_Y,'#C05830',6,'shard');sparkType(o.x+5,GROUND_Y,'#40A040',3,'dust');doShake(1.5);o.active=false;continue}}
  else if(o.t==='debris'){o.vy+=.03;o.y+=o.vy;o.x+=o.vx;if(o.y>GROUND_Y)o.active=false}
  else if(o.t==='scooter'){o.x+=o.vx;if(o.x<-30||o.x>W+30)o.active=false}
  else if(o.t==='signora'){o.life--;o.splash--;if(o.splash===0){AU.splash();sparkType(o.x+7,o.y+20,'#4090E0',8,'paint');sparkType(o.x+7,o.y+20,'#80C0F8',4,'dust');doShake(2);each(()=>{if(Math.abs(P.x-o.x)<25&&P.y>o.y)hitPlayer()});if(state==='over')return}if(o.life<=0)o.active=false}
  else if(o.t==='municipale'){o.x+=o.vx;if(o.vx>0&&o.x>W+20){o.active=false}else if(o.vx<0&&o.x<-20){o.active=false}
    // fix: lookT advances exactly once per frame (the old code double-incremented
    // while looking, halving the look window)
    o.lookT++;
    if(!o.looking&&o.lookT>180){o.looking=true;o.lookT=0;AU.warn()}
    else if(o.looking){
      const c=heroes.find(h=>Math.abs(h.x-o.x)<18&&h.y<GROUND_Y-20&&h.inv<=0);if(c){use(c);
        const fixed=wins.filter(w=>onTop(w)&&(w.state==='shuttered'||w.state==='glazed'||w.state==='framed'));
        if(fixed.length>0){const tw=fixed[Math.floor(Math.random()*fixed.length)];tw.state='broken';tw.progress=0;
          AU.arrest();sparkType(tw.x+tw.w/2,tw.y+tw.h/2,'#F83800',10,'shard');doShake(5);doFlash('#0058F8',6);
          floatText(tw.x,tw.y-10,'SEQUESTRO!','#F83800');blockMsg='SEQUESTRO!';blockMsgT=90}
        else{AU.nope();blockMsg='CONTROLLO!';blockMsgT=60}
        o.looking=false;o.lookT=-300;P.inv=120}
      else if(o.lookT>80){o.looking=false;o.lookT=0}}}
  else if(o.t==='ispettori'){o.x+=o.vx;if(o.vx>0&&o.x>W+20){o.active=false}else if(o.vx<0&&o.x<-20){o.active=false}
    o.lookT++;
    if(!o.looking&&o.lookT>160){o.looking=true;o.lookT=0;AU.warn()}
    else if(o.looking){
      const c=heroes.find(h=>Math.abs(h.x-o.x)<18&&h.y<GROUND_Y-20&&h.inv<=0);if(c){use(c);
        combo=0;comboMult=1;lives-=2;P.stun=45;P.inv=120;AU.hit();AU.arrest();
        sparkType(P.x+P.w/2,P.y,'#F83800',12,'star');doShake(7);doFlash('#F83800',8);hitStop=4;
        floatText(P.x-6,P.y-16,GUARDIE.colpo,'#F83800');blockMsg=GUARDIE.msg;blockMsgT=90;
        if(lives<=0){overReason='arrested';state='over';AU.stop();AU.over();saveHi();return}
        o.looking=false;o.lookT=-300}
      else if(o.lookT>80){o.looking=false;o.lookT=0}}}
  if(o.t==='pigeon'||o.t==='vase'||o.t==='debris'||o.t==='scooter'){each(()=>{if(!o.active||P.inv>0||P.stun>0)return;
    if(o.t==='pigeon'&&P.crouch&&P.y+P.h>o.y+o.h-2)return;
    if(P.x+P.w>o.x&&P.x<o.x+o.w&&P.y+P.h>o.y&&P.y<o.y+o.h){hitPlayer();if(o.t==='pigeon'){o.vx*=-1;o.y-=8}else if(o.t==='scooter'){/* scooter keeps going */}else{o.active=false}}});if(state==='over')return}}}

function hitPlayer(){if(P.inv>0)return;combo=0;comboMult=1;lives--;P.stun=35;P.inv=selChar===2?215:80;AU.hit();
  sparkType(P.x+P.w/2,P.y,'#F8D800',6,'star');doShake(4);doFlash('#F83800',4);hitStop=3;
  floatText(P.x-4,P.y-16,'-1','#F83800');
  if(lives<=0){overReason='dead';state='over';AU.stop();AU.over();doShake(8);saveHi()}}
function spawnPups(){pupTimer++;if(pupTimer<400||pups.length>=2)return;pupTimer=0;const types=['coffee','helmet','panino','ciambella','hammer','hammer'];const t=types[Math.floor(Math.random()*types.length)];const vs=scafs.filter(s=>s.fl>=0);if(!vs.length)return;const s=vs[Math.floor(Math.random()*vs.length)];pups.push({t,x:s.x+10+Math.random()*(s.w-20),y:s.y-14,w:12,h:12,life:500})}
function updatePups(){for(let i=pups.length-1;i>=0;i--){const p=pups[i];p.life--;if(p.life<=0){pups.splice(i,1);continue}let got=false;each(()=>{if(!got&&P.x+P.w>p.x&&P.x<p.x+p.w&&P.y+P.h>p.y&&P.y<p.y+p.h){got=true;applyPup(p)}});if(got)pups.splice(i,1)}}
function applyPup(p){AU.pwup();sparkType(p.x+6,p.y+6,'#F8D800',8,'star');sparkType(p.x+6,p.y+6,'#FFF',4,'confetti');doFlash('#F8D800',3);
  switch(p.t){case'coffee':P.spd=2.2;P.spdBoostT=480;floatText(p.x,p.y-8,'VELOCE!','#F8A800');break;
  case'helmet':P.inv=500;floatText(p.x-4,p.y-8,'SCUDO!','#F0D020');break;
  case'panino':lives=Math.min(lives+1,Math.max(6,maxLives()));floatText(p.x,p.y-8,'+1 VITA','#40E040');break;
  case'ciambella':score+=500;floatText(p.x,p.y-8,'+500','#F878F8');break;
  case'hammer':hammerCount=Math.min(hammerCount+3,9);floatText(p.x-4,p.y-8,'+3 MART','#C0C0C0');break}}

// === ENHANCED EFFECTS SYSTEM ===
let screenShake=0,flashColor='',flashLife=0;
let floats=[];
function spark(x,y,c,n){for(let i=0;i<n;i++)parts.push({x,y,vx:(Math.random()-.5)*3,vy:-Math.random()*2.5-.5,life:18+Math.random()*14,c,sz:1+Math.floor(Math.random()*3),pt:'spark'})}
function sparkType(x,y,c,n,type,opts){
  for(let i=0;i<n;i++){const p={x,y,c,pt:type,life:20+Math.random()*15,sz:1+Math.floor(Math.random()*3),...(opts||{})};
    switch(type){
      case'paint':p.vx=(Math.random()-.5)*1.5;p.vy=Math.random()*1.5+0.5;p.life=25+Math.random()*20;p.sz=1+Math.floor(Math.random()*2);break;
      case'dust':p.vx=(Math.random()-.5)*1;p.vy=-Math.random()*0.8;p.life=30+Math.random()*20;p.sz=1;break;
      case'shard':p.vx=(Math.random()-.5)*4;p.vy=-Math.random()*3-1;p.life=20+Math.random()*10;p.sz=2+Math.floor(Math.random()*2);break;
      case'star':p.vx=(Math.random()-.5)*2;p.vy=-Math.random()*2-1;p.life=25+Math.random()*15;p.sz=2;break;
      case'confetti':p.vx=(Math.random()-.5)*3;p.vy=-Math.random()*3;p.life=40+Math.random()*30;p.sz=2;p.c=['#F83800','#F8D800','#00A800','#0058F8','#F878F8','#FFF'][Math.floor(Math.random()*6)];break;
      default:p.vx=(Math.random()-.5)*3;p.vy=-Math.random()*2.5-.5;break;
    }parts.push(p)}}
function floatText(x,y,text,color){floats.push({x,y,text,color,life:55,vy:-0.8})}
function doShake(amt){screenShake=Math.max(screenShake,amt)}
function doFlash(c,dur){flashColor=c;flashLife=dur||6}
function updateParts(){
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx;p.y+=p.vy;
    if(p.pt==='paint'){p.vy+=0.04;p.vx*=0.98}
    else if(p.pt==='dust'){p.vy-=0.01;p.vx*=0.95;p.life-=0.3}
    else if(p.pt==='confetti'){p.vy+=0.05;p.vx*=0.97;p.x+=Math.sin(frame*0.1+i)*0.3}
    else{p.vy+=.08}
    p.life--;if(p.life<=0)parts.splice(i,1)}
  for(let i=floats.length-1;i>=0;i--){floats[i].y+=floats[i].vy;floats[i].life--;if(floats[i].life<=0)floats.splice(i,1)}
  if(screenShake>0)screenShake*=0.8;if(screenShake<0.3)screenShake=0;
  if(flashLife>0)flashLife--}

// ========================================================
// === DRAWING FUNCTIONS ===
// ========================================================
// Parallax: far layers also react (slightly) to the player's position
function parX(f){return frame*f+(P.x-W/2)*f*18}
// Personaggi: i nuovi sprite 16 bit (sprites.js), appoggiati ai piedi dell'area di collisione
function drawCharSprite(ci,px,py,st,anim,face,h){
  if(st==='jump'&&P.vy>0.3)st='fall';
  cx.fillStyle='rgba(0,0,0,0.22)';cx.fillRect(px,py+h-1,12,2);
  blit(heroFrame(ci,st,frame,P.actRef&&paints.includes(P.actRef)?'roller':'hammer'),px+6,py+h+1,face===-1);
  if(st==='hit')for(let i=0;i<4;i++){const a=frame*.25+i*1.57;cx.fillStyle=i%2?'#F8D800':'#FFF';cx.fillRect(px+6+Math.sin(a)*10,py-12+Math.cos(a)*4,2,2)}
}

function drawCharPreview(ci,cx2,cy2,sel){
  const bob=sel?Math.sin(frame*.1)*1.5:0;
  drawCharSprite(ci,cx2,cy2+Math.round(bob),sel?'walk':'idle',sel?frame*.06:0,1,16);
}

function drawPlayer(){for(const h of[...heroes].reverse()){use(h);if(!(P.inv>0&&Math.floor(frame/3)%2===0))drawCharSprite(selChar,Math.round(P.x),Math.round(P.y),P.st,P.anim,P.face,P.h);drawTag(h)}toP1()}

function drawParts(){for(const p of parts){const a=Math.min(1,p.life/8);cx.globalAlpha=a;
    if(p.pt==='paint'){cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz+1);
      if(p.life>10){cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y)+p.sz,1,2)}}
    else if(p.pt==='dust'){cx.fillStyle=p.c;cx.globalAlpha=a*0.5;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz+1,p.sz)}
    else if(p.pt==='shard'){cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz);cx.fillStyle='rgba(255,255,255,0.3)';cx.fillRect(Math.round(p.x),Math.round(p.y),1,1)}
    else if(p.pt==='star'){cx.fillStyle=p.life%4<2?'#FFF':p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz)}
    else if(p.pt==='confetti'){cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.life%6<3?1:p.sz)}
    else{cx.fillStyle=p.c;cx.fillRect(Math.round(p.x),Math.round(p.y),p.sz,p.sz)}
    cx.globalAlpha=1}
  for(const f of floats){const a2=Math.min(1,f.life/20);cx.globalAlpha=a2;
    ptxt(f.text,Math.round(f.x),Math.round(f.y),f.color);cx.globalAlpha=1}
  if(flashLife>0){cx.globalAlpha=flashLife/10;cx.fillStyle=flashColor;cx.fillRect(0,0,W,GROUND_Y+7);cx.globalAlpha=1}}

function drawHUD(){B2(0,0,W,15,'#140c1c');B2(0,0,W,14,'#302840');B2(0,0,W,1,'#5c5078');
  if(lives<=5)for(let i=0;i<lives;i++)icon(ITEM.heart,3+i*10,3);else{icon(ITEM.heart,3,3);ptxt('*'+lives,14,4)}
  icon(ITEM.hammer,58,2,.75);ptxt(hammerCount,70,4);
  const m=Math.floor(timer/60),s=Math.floor(timer%60);ptxt(m+':'+String(s).padStart(2,'0'),86,4,timer<=30?(frame%8<4?'#ff5038':'#f8d048'):timer<=60?'#f8d048':'#fff');ptxt(String(score).padStart(6,'0'),W-4,4,'#f8d048',{al:'r'});
  const Y=GROUND_Y+7;B2(0,Y,W,14,'#140c1c');B2(0,Y+1,W,12,'#302840');const bar=(x,w,k,c)=>{B2(x,Y+4,w,6,'#140c1c');B2(x+1,Y+5,(w-2)*k,4,c);B2(x+1,Y+5,(w-2)*k,1,'rgba(255,255,255,.45)')};
  const W2=wins.filter(onTop),P3=paints.filter(onTop),tw=W2.length,fw=W2.filter(w=>winDone(w)).length,tp=P3.length,fp=P3.filter(p=>p.state==='painted').length;
  if(tw){const k=W2.reduce((a,w)=>a+(w.state==='framed'?1:w.state==='glazed'?2:w.state==='shuttered'?3:0),0)/(tw*3);ptxt('INF',3,Y+4,'#a89cc0');bar(23,20,k,'#30b848');ptxt(fw+'/'+tw,46,Y+4,fw===tw?'#58f070':'#fff')}
  ptxt('PIT',82,Y+4,'#a89cc0');bar(102,20,fp/tp,'#f8a020');ptxt(fp+'/'+tp,125,Y+4,fp===tp?'#58f070':'#fff');
  if(npcs.length){const n=npcs.filter(n=>n.state==='rescued').length;ptxt('SOS'+n+'/'+npcs.length,W-3,Y+4,n===npcs.length?'#58f070':'#ff9070',{al:'r'})}
  if(comboMult>1)ptxt('X'+comboMult+'!',W-6,19+Math.sin(frame*.2),comboMult>=5?'#f878f8':comboMult>=3?'#f8a800':'#f8d800',{al:'r',z:2});
  // Arrow pointing to a trapped condòmino when the player is far away
  const trapped=npcs.find(n=>n.state==='trapped');
  if(trapped&&frame%40<25){const dx=trapped.x-P.x,dy=(trapped.y+8)-(P.y+P.h/2);
    if(Math.abs(dx)>50||Math.abs(dy)>40){
      const ax=Math.max(10,Math.min(W-14,P.x+P.w/2+(dx>0?18:-18))),ay=Math.max(20,Math.min(GROUND_Y-10,P.y+(dy>0?14:-18)));
      cx.fillStyle='#40E040';
      if(Math.abs(dy)>Math.abs(dx)){const up=dy<0;cx.fillRect(ax-1,ay+ (up?3:0),4,3);cx.fillRect(ax,ay+(up?0:4),2,3);cx.fillRect(ax-2,ay+(up?2:2),6,2)}
      else{const rt=dx>0;cx.fillRect(ax+(rt?0:3),ay-1,3,4);cx.fillRect(ax+(rt?4:-2),ay,3,2)}
      ptxt('SOS',ax-8,ay+7,'#58f070')}}
  for(const h of heroes){use(h);if(!mine(h)||P.actT>0||P.stun>0)continue;let hint=null;const pcx2=P.x+P.w/2,pcy=P.y+P.h/2;
    for(const w of wins)if(winActionable(w)&&Math.abs(pcx2-(w.x+w.w/2))<30&&Math.abs(pcy-(w.y+w.h/2))<34){
      const lab=w.state==='broken'?'INFISSO':w.state==='framed'?'VETRO':'PERSIANA';hint='['+actKey()+']'+lab;break}
    if(!hint)for(const p of paints)if(p.state==='damaged'&&Math.abs(pcx2-(p.x+p.w/2))<36&&Math.abs((P.y+P.h)-(p.y+p.h/2))<24){hint='['+actKey()+']DIPINGI';break}
    // fix: rescue hint now matches the real NPC state ('trapped') and geometry
    if(!hint)for(const nc of npcs)if(nc.state==='trapped'&&Math.abs(pcx2-(nc.x+6))<22&&Math.abs(pcy-(nc.y+8))<30){hint='['+actKey()+']SALVA';break}
    if(!hint&&hammerCount>0&&(!isMobile||padOn)){hint='['+actKey()+']LANCIA'}
    if(hint&&frame%50<35){hint=hint.replace('[','').replace(']',': ');const hw=hint.length*6+5,hx=Math.max(2,Math.min(W-hw-2,P.x+6-hw/2)),hy=P.y-(two()?38:20);B2(hx-1,hy-1,hw+2,13,'#140c1c');B2(hx,hy,hw,11,'#f8f0d8');ptxt(hint,hx+3,hy+2,'#302040',{sh:null})}}toP1();
  if(blockMsgT>0&&blockMsg){const bAlpha=Math.min(1,blockMsgT/15);cx.globalAlpha=bAlpha;
    const bw=blockMsg.length*6+16,bx=W/2-bw/2,by=136;
    cx.fillStyle='#000';cx.fillRect(bx-1,by-1,bw+2,20);
    const bgc=blockMsg===GUARDIE.msg||blockMsg.includes('SEQUESTRO')?'rgba(180,30,10,0.95)':'rgba(160,80,20,0.9)';
    cx.fillStyle=bgc;cx.fillRect(bx,by,bw,18);
    cx.fillStyle='rgba(255,255,255,0.15)';cx.fillRect(bx,by,bw,1);
    ptxt(blockMsg,bx+8,by+6,'#fff');cx.globalAlpha=1}}

function drawTouchUI(){if(!padUI())return;cx.fillStyle='#0C1020';cx.fillRect(0,TOUCH_Y-4,W,H-TOUCH_Y+4);cx.fillStyle='#182040';cx.fillRect(0,TOUCH_Y-4,W,1);
  ['up','down','left','right'].forEach(n=>{const b=TB[n],a=tState[n];cx.fillStyle=a?'rgba(255,255,255,0.3)':'rgba(255,255,255,0.08)';cx.fillRect(b.x,b.y,b.w,b.h);cx.fillStyle=a?'#FFF':'#555';cx.font='bold 11px sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillText({up:'▲',down:'▼',left:'◀',right:'▶'}[n],b.x+b.w/2,b.y+b.h/2)});
  [{b:TB.a,s:tState.a,ci:'#601818',ca:'#D03030',l:'A',sub:'SALTA'},{b:TB.b,s:tState.b,ci:'#183080',ca:'#3868E0',l:'B',sub:'AZIONE'}].forEach(({b,s,ci,ca,l,sub})=>{const r=b.w/2;cx.fillStyle=s?ca:ci;cx.beginPath();cx.arc(b.x+r,b.y+r,r,0,Math.PI*2);cx.fill();cx.strokeStyle=s?'#FFF':'#555';cx.lineWidth=1.5;cx.beginPath();cx.arc(b.x+r,b.y+r,r,0,Math.PI*2);cx.stroke();cx.fillStyle='#FFF';cx.font='bold 11px monospace';cx.textAlign='center';cx.textBaseline='middle';cx.fillText(l,b.x+r,b.y+r);cx.font='6px monospace';cx.fillStyle='#888';cx.fillText(sub,b.x+r,b.y+b.h+7)});cx.textAlign='left'}

// === CRT POST-PROCESSING (MAME-style, toggleable) ===
let crtGrad=null,crtGradKey='';
function drawCRT(){
  if(!crtOn)return;
  // scanlines: one dark half-unit line per logic pixel row (resolved at RS>=2)
  cx.fillStyle='rgba(0,0,0,0.16)';
  for(let y=0;y<H;y+=2)cx.fillRect(0,y,W,0.5);
  cx.fillStyle='rgba(0,0,0,0.07)';
  for(let y=1;y<H;y+=2)cx.fillRect(0,y,W,0.5);
  // slight RGB mask on vertical stripes
  cx.fillStyle='rgba(255,0,60,0.015)';for(let x=0;x<W;x+=3)cx.fillRect(x,0,1,H);
  cx.fillStyle='rgba(0,80,255,0.015)';for(let x=2;x<W;x+=3)cx.fillRect(x,0,1,H);
  // vignette (cached gradient)
  const k=W+'x'+H;
  if(crtGradKey!==k){crtGrad=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*0.42,W/2,H/2,Math.max(W,H)*0.72);
    crtGrad.addColorStop(0,'rgba(0,0,0,0)');crtGrad.addColorStop(1,'rgba(0,0,0,0.38)');crtGradKey=k}
  cx.fillStyle=crtGrad;cx.fillRect(0,0,W,H);
  // subtle phosphor flicker
  const fl=0.02+Math.sin(frame*0.9)*0.012;
  cx.fillStyle='rgba(255,255,255,'+Math.max(0,fl)+')';cx.fillRect(0,0,W,H);
}

