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
const LVLS=[
  {name:'PRIMA MANO',time:120,maxFloor:0,desc:'Bonifica il Piano Terra'},
  {name:'APPRENDISTA',time:150,maxFloor:1,desc:'1° Piano — salva i condòmini!'},
  {name:'MANI IN PASTA',time:180,maxFloor:2,desc:'2° Piano — attento ai vigili!'},
  {name:'MAESTRO',time:210,maxFloor:3,desc:'3° Piano — arriva la Finanza!'},
  {name:'IL TETTO',time:260,maxFloor:4,desc:'Il sottotetto segreto!'},
];
let state='title',selChar=0,curLvl=0,frame=0,score=0,lives=3,combo=0,maxCombo=0,comboMult=1;
let timer=120,timerAcc=0,urgStart=false,overReason='',maxFloor=0;
let wins=[],paints=[],scafs=[],lads=[],obs=[],pups=[],parts=[],hammers=[],npcs=[];
let obsTimer=0,pupTimer=0,blockMsg='',blockMsgT=0,introTimer=0,namingChar=-1,hammerCount=0,npcRescued=0;
const P={x:90,y:268,w:12,h:16,vx:0,vy:0,spd:1.4,onG:false,onL:false,face:1,st:'idle',anim:0,animT:0,actT:0,actRef:null,actMaxT:60,inv:0,stun:0,crouch:false,crouchH:9,normH:16,coyote:0,jbuf:0,spdBoostT:0};
const GRAV=0.19;
// Arcade extras: pause, hit-stop, attract mode, CRT toggle, persistent hi-score
let pausePrev='play',hitStop=0,titleIdle=0,demoT=0,demoKeys={};
let crtOn=true,hiScore=0,hiCombo=0;
const WB_SET='wb.settings.v1',WB_HI='wb.hiscore.v1';
try{const s=JSON.parse(localStorage.getItem(WB_SET)||'{}');if(typeof s.crt==='boolean')crtOn=s.crt;
  const h=JSON.parse(localStorage.getItem(WB_HI)||'{}');if(typeof h.hi==='number')hiScore=h.hi;if(typeof h.combo==='number')hiCombo=h.combo}catch(e){}
function toggleCRT(){crtOn=!crtOn;AU.sel();try{localStorage.setItem(WB_SET,JSON.stringify({crt:crtOn}))}catch(e){}}
function saveHi(){if(isDemo)return;if(score>hiScore)hiScore=score;if(maxCombo>hiCombo)hiCombo=maxCombo;try{localStorage.setItem(WB_HI,JSON.stringify({hi:hiScore,combo:hiCombo}))}catch(e){}}
function togglePause(){if(state==='play'){pausePrev='play';state='pause';AU.stop()}else if(state==='pause'){state=pausePrev;state==='inside'?insideMusic():timer<=30?AU.urgM():AU.gameM()}}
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
const SH_DARK='#6C3040',SH_MID='#884058',SH_LIGHT='#A05068',SH_SLAT='#583028',SH_WOOD='#7C4848';

function startNaming(ci){namingChar=ci;state='naming';nameLabel.textContent='NOME PER '+CHARS[ci].name;nameIn.value=CHARS[ci].cn||'';nameBox.classList.add('show');setTimeout(()=>nameIn.focus(),100)}
function finishNaming(save){if(save&&namingChar>=0){CHARS[namingChar].cn=nameIn.value.trim().toUpperCase().slice(0,8)}nameBox.classList.remove('show');nameIn.blur();state='select';namingChar=-1}
document.getElementById('nameOk').onclick=()=>finishNaming(true);
document.getElementById('nameCancel').onclick=()=>finishNaming(false);
nameIn.addEventListener('keydown',e=>{if(e.key==='Enter'){finishNaming(true);e.preventDefault()}if(e.key==='Escape'){finishNaming(false);e.preventDefault()}});
function selBox(i){const col=i%2,row=Math.floor(i/2);return{x:4+col*98,y:22+row*72,w:94,h:60}}
function handleSelectTouch(tx,ty){
  for(let i=0;i<6;i++){const b=selBox(i);if(hitRect(tx,ty,b.x,b.y,b.w,b.h)){selChar=i;AU.sel();return}}
  for(let d=0;d<3;d++){const dx2=4+d*66,dy2=242;if(hitRect(tx,ty,dx2,dy2,62,16)){selDiff=d;AU.sel();return}}
  if(hitRect(tx,ty,W/2-42,266,84,14)){startNaming(selChar);return}
  if(hitRect(tx,ty,W/2-34,286,68,16)){confirmSelect();return}
}
function confirmSelect(){score=0;AU.coin();enterHub()}

function buildLevel(){const lvl=LVLS[curLvl];const df=DIFF[selDiff];maxFloor=lvl.maxFloor;wins=[];paints=[];scafs=[];lads=[];obs=[];pups=[];parts=[];hammers=[];npcs=[];obsTimer=0;pupTimer=0;urgStart=false;npcRescued=0;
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
    wins.push({x:PX+PW/2-16,y:fy-FH+14,w:32,h:26,state:'broken',progress:0,fl:f,wtype:'window',balcony:true,arch:f===1});
    wins.push({x:PX+PW-38,y:fy-FH+6,w:28,h:40,state:'broken',progress:0,fl:f,wtype:'balcony',balcony:true,arch:f===1});
  }
  if(maxFloor>=4){[PX+25,PX+PW-55].forEach(wx=>{wins.push({x:wx,y:floorY(4)-FH+16,w:24,h:20,state:'broken',progress:0,fl:4,wtype:'window',balcony:false,arch:false})})}

  const paintX=[PX+2,PX+50,PX+98];
  for(let f=0;f<=Math.min(maxFloor,3);f++){const py=floorY(f)-12;paintX.forEach((px2,i)=>{paints.push({x:px2+((f+i)%2)*4,y:py,w:36,h:8,state:'damaged',progress:0,fl:f})})}
  if(maxFloor>=4){[PX+20,PX+PW-58].forEach(px2=>{paints.push({x:px2,y:floorY(4)-10,w:40,h:8,state:'damaged',progress:0,fl:4})})}
  // Spawn trapped NPCs (condòmini) from level 2+.
  // fix: pick each spot from the remaining FREE (floor,position) pairs so two
  // NPCs can never overlap (the old retry could land on an occupied slot).
  if(curLvl>=1){
    const npcCount=Math.min(curLvl,3);
    const slots=[];const positions=[PX+18,PX+PW/2-8,PX+PW-30];
    for(let f=1;f<=Math.min(maxFloor,3);f++)positions.forEach(px2=>slots.push({f,px2}));
    for(let n=0;n<npcCount&&slots.length>0;n++){
      const ntype=NPC_TYPES[Math.floor(Math.random()*NPC_TYPES.length)];
      const si=Math.floor(Math.random()*slots.length);const slot=slots.splice(si,1)[0];
      npcs.push({x:slot.px2,y:floorY(slot.f)-FH+12,fl:slot.f,type:ntype,state:'trapped',progress:0,rescueT:0,rescueMax:40,anim:Math.random()*6.28})}}
  P.normH=16;P.crouchH=9;P.ride=P.stair=P.swing=null;P.x=PX+PW/2-P.w/2;P.y=GROUND_Y-P.normH;P.w=12;P.h=P.normH;P.vx=0;P.vy=0;P.onG=true;P.onL=false;P.face=1;P.st='idle';P.actT=0;P.actRef=null;P.inv=selChar===2?180:0;P.stun=0;P.crouch=false;P.coyote=0;P.jbuf=0;P.spdBoostT=0}

// === GAME LOGIC ===
function updatePlayer(){if(P.stun>0){P.stun--;P.st='hit';return}
  if(P.spdBoostT>0){P.spdBoostT--;if(P.spdBoostT===0)P.spd=1.4} // fix: coffee boost is frame-based, no stray setTimeout
  if(P.actT>0){P.actT--;P.st='action';if(P.actRef)P.actRef.progress=1-P.actT/P.actMaxT;if(P.actT<=0&&P.actRef){completeAction(P.actRef);P.actRef=null}return}
  const ch=CHARS[selChar],sm=1+(selChar===5?ch.spd*0.15:ch.spd*0.12),jm=1+ch.jmp*0.08;let mx=0,my=0;
  if(key.ArrowLeft||key.KeyA){mx=-1;P.face=-1}if(key.ArrowRight||key.KeyD){mx=1;P.face=1}
  if(key.ArrowUp||key.KeyW)my=-1;if(key.ArrowDown||key.KeyS)my=1;
  const pcx=P.x+P.w/2,feet=P.y+P.h;let lad=null;
  for(const l of lads){if(pcx>l.x-2&&pcx<l.x+l.w+2&&P.y<l.y+l.h&&feet>l.y-2){lad=l;break}}
  if(!lad&&my>0&&P.onG){for(const l of lads){if(pcx>l.x-2&&pcx<l.x+l.w+2&&Math.abs(l.y-feet)<10){lad=l;P.y+=4;P.onG=false;break}}}
  const wantCrouch=my>0&&P.onG&&!P.onL&&!lad;
  if(wantCrouch&&!P.crouch){P.crouch=true;P.h=P.crouchH;P.y=P.y+(P.normH-P.crouchH)}
  if(!wantCrouch&&P.crouch){P.crouch=false;P.y=P.y-(P.normH-P.crouchH);P.h=P.normH}
  // Coyote time + jump buffering for responsive arcade jumps
  if(P.onG)P.coyote=6;else if(P.coyote>0)P.coyote--;
  if(jp.Space)P.jbuf=6;else if(P.jbuf>0)P.jbuf--;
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
  if(jp.KeyX||jp.Enter||jp.KeyZ){if(!tryAction()&&hammerCount>0&&!P.crouch)throwHammer()}
  P.animT++;if(P.animT>5){P.animT=0;P.anim=(P.anim+1)%6}if(P.inv>0)P.inv--;if(blockMsgT>0)blockMsgT--}

function tryAction(){const pcx=P.x+P.w/2,pcy=P.y+P.h/2;
  for(const w of wins)if(winActionable(w)&&Math.abs(pcx-(w.x+w.w/2))<30&&Math.abs(pcy-(w.y+w.h/2))<34){
    let t;
    if(w.state==='broken'){t=selChar===1?30:55;AU.hammer()}
    else if(w.state==='framed'){t=selChar===1?25:45;AU.glass()}
    else{t=selChar===1?20:35;AU.shutter()}
    P.actT=t;P.actMaxT=t;P.actRef=w;return true}
  for(const p of paints)if(p.state==='damaged'&&Math.abs(pcx-(p.x+p.w/2))<36&&Math.abs((P.y+P.h)-(p.y+p.h/2))<24){const t=selChar===0?30:50;P.actT=t;P.actMaxT=t;P.actRef=p;AU.paint();return true}
  // fix: 30 (not 28) — standing on the scaffold puts pcy exactly 28 units from
  // the NPC anchor, so the old <28 check forced a mid-jump rescue
  for(const npc of npcs)if(npc.state==='trapped'&&Math.abs(pcx-(npc.x+6))<22&&Math.abs(pcy-(npc.y+8))<30){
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
    if(Math.random()<0.5){const types=['arancina','coffee','hammer'];const pt=types[Math.floor(Math.random()*types.length)];
      pups.push({t:pt,x:ref.x,y:ref.y+16,w:12,h:12,life:400})}}
  checkWin()}
function updCombo(){comboMult=combo>=10?5:combo>=5?3:combo>=3?2:1;if(combo>maxCombo)maxCombo=combo;
  if(comboMult>1){AU.combo();
    if(combo===3)floatText(P.x-4,P.y-24,'x2 COMBO!','#F8D800');
    if(combo===5){floatText(P.x-6,P.y-24,'x3 COMBO!','#F8A800');doFlash('#F8D800',3)}
    if(combo===10){floatText(P.x-8,P.y-24,'x5 MEGA!','#F878F8');doFlash('#F878F8',5);sparkType(P.x+6,P.y,'#F878F8',12,'confetti')}}}
function checkWin(){if((wins.length===0||wins.every(w=>winDone(w)))&&(paints.length===0||paints.every(p=>p.state==='painted'))){score+=Math.floor(timer)*10;
  if(npcs.length>0&&npcRescued===npcs.length)score+=npcs.length*300; // all condòmini saved bonus
  state='victory';AU.stop();AU.win();saveHi();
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
      if(Math.abs(P.x-spawnX)<50)d=-d;
      obs.push({t:'scooter',x:d>0?-20:W+20,y:GROUND_Y-14,vx:d*(1.2+Math.random()*0.6+curLvl*0.1)*sm,vy:0,w:18,h:14,active:true})}break}
    case'signora':{const f=Math.min(Math.min(maxFloor,3),2+Math.floor(Math.random()*2));obs.push({t:'signora',x:PX+20+Math.random()*(PW-40),y:floorY(f)-FH/2,vx:0,vy:0,w:16,h:18,active:true,life:150,splash:70});break}}
  if(curLvl>=2&&!obs.find(o=>o.t==='municipale'&&o.active)){const d=Math.random()>.5?1:-1;obs.push({t:'municipale',x:d>0?-16:W+16,y:GROUND_Y-16,vx:d*0.3*sm,vy:0,w:14,h:16,active:true,lookT:0,looking:false})}
  if(curLvl>=4&&!obs.find(o=>o.t==='finanza'&&o.active)){const d=Math.random()>.5?1:-1;obs.push({t:'finanza',x:d>0?-16:W+16,y:GROUND_Y-16,vx:d*0.35*sm,vy:0,w:14,h:16,active:true,lookT:0,looking:false})}}

function updateObs(){for(let i=obs.length-1;i>=0;i--){const o=obs[i];if(!o.active){obs.splice(i,1);continue}
  if(o.t==='pigeon'){o.x+=o.vx;o.ph+=.07;o.y+=Math.sin(o.ph)*.5;if(o.x<-30||o.x>W+30)o.active=false}
  else if(o.t==='vase'){o.vy+=.04;o.y+=o.vy;if(o.y>GROUND_Y){sparkType(o.x,GROUND_Y,'#C05830',6,'shard');sparkType(o.x+5,GROUND_Y,'#40A040',3,'dust');doShake(1.5);o.active=false;continue}}
  else if(o.t==='debris'){o.vy+=.03;o.y+=o.vy;o.x+=o.vx;if(o.y>GROUND_Y)o.active=false}
  else if(o.t==='scooter'){o.x+=o.vx;if(o.x<-30||o.x>W+30)o.active=false}
  else if(o.t==='signora'){o.life--;o.splash--;if(o.splash===0){AU.splash();sparkType(o.x+7,o.y+20,'#4090E0',8,'paint');sparkType(o.x+7,o.y+20,'#80C0F8',4,'dust');doShake(2);if(Math.abs(P.x-o.x)<25&&P.y>o.y)hitPlayer()}if(o.life<=0)o.active=false}
  else if(o.t==='municipale'){o.x+=o.vx;if(o.vx>0&&o.x>W+20){o.active=false}else if(o.vx<0&&o.x<-20){o.active=false}
    // fix: lookT advances exactly once per frame (the old code double-incremented
    // while looking, halving the look window)
    o.lookT++;
    if(!o.looking&&o.lookT>180){o.looking=true;o.lookT=0;AU.warn()}
    else if(o.looking){
      if(Math.abs(P.x-o.x)<18&&P.y<GROUND_Y-20&&P.inv<=0){
        const fixed=wins.filter(w=>w.state==='shuttered'||w.state==='glazed'||w.state==='framed');
        if(fixed.length>0){const tw=fixed[Math.floor(Math.random()*fixed.length)];tw.state='broken';tw.progress=0;
          AU.arrest();sparkType(tw.x+tw.w/2,tw.y+tw.h/2,'#F83800',10,'shard');doShake(5);doFlash('#0058F8',6);
          floatText(tw.x,tw.y-10,'SEQUESTRO!','#F83800');blockMsg='SEQUESTRO!';blockMsgT=90}
        else{AU.nope();blockMsg='CONTROLLO!';blockMsgT=60}
        o.looking=false;o.lookT=-300;P.inv=120}
      else if(o.lookT>80){o.looking=false;o.lookT=0}}}
  else if(o.t==='finanza'){o.x+=o.vx;if(o.vx>0&&o.x>W+20){o.active=false}else if(o.vx<0&&o.x<-20){o.active=false}
    o.lookT++;
    if(!o.looking&&o.lookT>160){o.looking=true;o.lookT=0;AU.warn()}
    else if(o.looking){
      if(Math.abs(P.x-o.x)<18&&P.y<GROUND_Y-20&&P.inv<=0){
        combo=0;comboMult=1;lives-=2;P.stun=45;P.inv=120;AU.hit();AU.arrest();
        sparkType(P.x+P.w/2,P.y,'#F83800',12,'star');doShake(7);doFlash('#F83800',8);hitStop=4;
        floatText(P.x-6,P.y-16,'-2 FINANZA!','#F83800');blockMsg='FINANZA!';blockMsgT=90;
        if(lives<=0){overReason='arrested';state='over';AU.stop();AU.over();saveHi();return}
        o.looking=false;o.lookT=-300}
      else if(o.lookT>80){o.looking=false;o.lookT=0}}}
  if((o.t==='pigeon'||o.t==='vase'||o.t==='debris'||o.t==='scooter')&&P.inv<=0&&P.stun<=0){
    if(o.t==='pigeon'&&P.crouch&&P.y+P.h>o.y+o.h-2)continue;
    if(P.x+P.w>o.x&&P.x<o.x+o.w&&P.y+P.h>o.y&&P.y<o.y+o.h){hitPlayer();if(o.t==='pigeon'){o.vx*=-1;o.y-=8}else if(o.t==='scooter'){/* scooter keeps going */}else{o.active=false}}}}}

function hitPlayer(){if(P.inv>0)return;combo=0;comboMult=1;lives--;P.stun=35;P.inv=selChar===2?215:80;AU.hit();
  sparkType(P.x+P.w/2,P.y,'#F8D800',6,'star');doShake(4);doFlash('#F83800',4);hitStop=3;
  floatText(P.x-4,P.y-16,'-1','#F83800');
  if(lives<=0){overReason='dead';state='over';AU.stop();AU.over();doShake(8);saveHi()}}
function spawnPups(){pupTimer++;if(pupTimer<400||pups.length>=2)return;pupTimer=0;const types=['coffee','helmet','arancina','cannolo','hammer','hammer'];const t=types[Math.floor(Math.random()*types.length)];const vs=scafs.filter(s=>s.fl>=0);if(!vs.length)return;const s=vs[Math.floor(Math.random()*vs.length)];pups.push({t,x:s.x+10+Math.random()*(s.w-20),y:s.y-14,w:12,h:12,life:500})}
function updatePups(){for(let i=pups.length-1;i>=0;i--){const p=pups[i];p.life--;if(p.life<=0){pups.splice(i,1);continue}if(P.x+P.w>p.x&&P.x<p.x+p.w&&P.y+P.h>p.y&&P.y<p.y+p.h){applyPup(p);pups.splice(i,1)}}}
function applyPup(p){AU.pwup();sparkType(p.x+6,p.y+6,'#F8D800',8,'star');sparkType(p.x+6,p.y+6,'#FFF',4,'confetti');doFlash('#F8D800',3);
  switch(p.t){case'coffee':P.spd=2.2;P.spdBoostT=480;floatText(p.x,p.y-8,'VELOCE!','#F8A800');break;
  case'helmet':P.inv=500;floatText(p.x-4,p.y-8,'SCUDO!','#F0D020');break;
  case'arancina':lives=Math.min(lives+1,Math.max(6,maxLives()));floatText(p.x,p.y-8,'+1 VITA','#40E040');break;
  case'cannolo':score+=500;floatText(p.x,p.y-8,'+500','#F878F8');break;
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
function drawSky(){
  const skyColors=['#2878B8','#3088C8','#3898D0','#48A0D8','#58A8E0','#68B0E8','#78B8F0','#88C0F0','#98C8F8','#A8D0F8','#B8D8FC','#C8E0FC'];
  const bH=Math.ceil(60/skyColors.length);
  for(let i=0;i<skyColors.length;i++){cx.fillStyle=skyColors[i];cx.fillRect(0,i*bH,W,(i+1)*bH)}
  const sunX=30,sunY=12;
  cx.fillStyle='rgba(255,248,200,0.04)';cx.beginPath();cx.arc(sunX,sunY,28,0,Math.PI*2);cx.fill();
  cx.fillStyle='rgba(255,240,180,0.08)';cx.beginPath();cx.arc(sunX,sunY,18,0,Math.PI*2);cx.fill();
  cx.fillStyle='rgba(255,240,200,0.15)';cx.beginPath();cx.arc(sunX,sunY,10,0,Math.PI*2);cx.fill();
  cx.fillStyle='rgba(255,248,200,0.12)';cx.fillRect(sunX-1,sunY-14,2,28);cx.fillRect(sunX-14,sunY-1,28,2);
  cx.fillStyle='#F8E878';cx.fillRect(sunX-5,sunY-5,10,10);cx.fillStyle='#FFF8C0';cx.fillRect(sunX-3,sunY-3,6,6);cx.fillStyle='#FFFCE0';cx.fillRect(sunX-1,sunY-1,3,3);
  for(const c of clouds){c.x+=c.s;if(c.x>W+80)c.x=-c.w-30;const cy2=c.y,cw=c.w,ch=c.h;
    cx.fillStyle='rgba(180,200,220,0.25)';cx.fillRect(c.x+2,cy2+ch-1,cw-2,2);
    cx.fillStyle=c.l>0.5?'rgba(255,255,255,0.75)':'rgba(240,248,255,0.6)';cx.fillRect(c.x,cy2,cw,ch);cx.fillRect(c.x+3,cy2-2,cw*0.5,3);cx.fillRect(c.x+cw*0.3,cy2-3,cw*0.35,3);
    cx.fillStyle='rgba(255,255,255,0.9)';cx.fillRect(c.x+2,cy2,cw*0.6,2);cx.fillRect(c.x+4,cy2-2,cw*0.3,2);
    cx.fillStyle='rgba(200,215,230,0.3)';cx.fillRect(c.x+1,cy2+ch-2,cw-2,2)}
  const mBase=55;
  for(const m of mtns){const mx=((m.x-parX(0.008))%(W+80)+W+80)%(W+80)-40;const g1=Math.floor(90+m.g*40),g2=Math.floor(130+m.g*30);
    cx.fillStyle='rgb('+g1+','+g2+','+(g1+15)+')';cx.beginPath();cx.moveTo(mx,mBase);cx.lineTo(mx+m.w/2,mBase-m.h);cx.lineTo(mx+m.w,mBase);cx.fill();
    cx.fillStyle='rgba(0,0,0,0.12)';cx.beginPath();cx.moveTo(mx,mBase);cx.lineTo(mx+m.w/2,mBase-m.h);cx.lineTo(mx+m.w*0.35,mBase);cx.fill();
    if(m.snow){cx.fillStyle='#E8E8F0';const spk=mBase-m.h;cx.fillRect(mx+m.w/2-3,spk,6,3);cx.fillRect(mx+m.w/2-2,spk+3,4,2)}}
  cx.fillStyle='rgba(170,200,230,0.35)';cx.fillRect(0,mBase-3,W,GROUND_Y-mBase+13);
  for(const b of farBld){const bx=((b.x-parX(0.02))%(W+60)+W+60)%(W+60)-30;
    cx.fillStyle=b.c>0.5?'#7888A0':'#8898A8';cx.fillRect(bx,mBase+5-b.h,b.w,b.h);
    cx.fillStyle='rgba(0,0,0,0.1)';cx.fillRect(bx,mBase+5-b.h,1,b.h);
    for(let wy=0;wy<b.wins;wy++){cx.fillStyle='#98A8B8';cx.fillRect(bx+2,mBase+8-b.h+wy*10,Math.min(3,b.w-4),4)}}}

function drawTree(tx,ty){
  cx.fillStyle='#5C3818';cx.fillRect(tx-3,ty-22,7,26);cx.fillStyle='#6C4420';cx.fillRect(tx-2,ty-20,5,24);cx.fillStyle='#7C5030';cx.fillRect(tx-1,ty-18,3,20);
  cx.fillStyle='#186818';cx.fillRect(tx-15,ty-36,30,18);cx.fillRect(tx-11,ty-42,22,8);cx.fillRect(tx-7,ty-46,14,6);
  cx.fillStyle='#208820';cx.fillRect(tx-13,ty-34,26,14);cx.fillRect(tx-9,ty-40,18,8);cx.fillRect(tx-5,ty-44,10,5);
  cx.fillStyle='#30A030';cx.fillRect(tx-11,ty-32,22,10);cx.fillRect(tx-7,ty-38,14,7);
  cx.fillStyle='#48C048';cx.fillRect(tx+2,ty-44,5,3);cx.fillRect(tx+6,ty-38,4,4);cx.fillRect(tx+4,ty-32,6,3);
  cx.fillStyle='#58D058';cx.fillRect(tx-6,ty-42,2,2);cx.fillRect(tx+8,ty-36,2,2)}

function drawPalazzo(){
  const palTop=maxFloor>=4?40:ROOF_Y;
  for(let y=palTop+12;y<GROUND_Y;y++){const t=(y-palTop)/(GROUND_Y-palTop);const r=200-Math.floor(t*18)+Math.floor(Math.sin(y*0.7)*1.5);const g=178-Math.floor(t*14);const b2=135-Math.floor(t*12);cx.fillStyle='rgb('+r+','+g+','+b2+')';cx.fillRect(PX,y,PW,1)}
  const roofBot=palTop+14;
  cx.fillStyle='#704028';cx.fillRect(PX+4,palTop-2,PW-8,5);cx.fillStyle='#806040';cx.fillRect(PX+5,palTop-1,PW-10,2);
  for(let ry=0;ry<2;ry++){const ty2=palTop+2+ry*6;for(let rx=PX-4;rx<PX+PW+4;rx+=6){const shade=((rx+ry*3)%3===0)?0:-8;
    cx.fillStyle='rgb('+(156+shade)+','+(64+shade)+','+(40+shade)+')';cx.fillRect(rx,ty2,5,5);cx.fillStyle='rgb('+(176+shade)+','+(80+shade)+','+(52+shade)+')';cx.fillRect(rx,ty2,5,1);cx.fillStyle='rgb('+(130+shade)+','+(50+shade)+','+(32+shade)+')';cx.fillRect(rx,ty2+4,5,1)}}
  cx.fillStyle='#585858';cx.fillRect(PX-5,roofBot,PW+10,2);cx.fillStyle='#707070';cx.fillRect(PX-5,roofBot,PW+10,1);
  for(let f=0;f<=3;f++){const cy2=floorY(f);cx.fillStyle='#908880';cx.fillRect(PX-4,cy2+4,PW+8,2);cx.fillStyle='#C0B8A8';cx.fillRect(PX-4,cy2,PW+8,4);cx.fillStyle='#D8D0C0';cx.fillRect(PX-3,cy2,PW+6,1);cx.fillStyle='#A8A090';cx.fillRect(PX-3,cy2+2,PW+6,1);for(let dx=PX;dx<PX+PW;dx+=6){cx.fillStyle='#B8B0A0';cx.fillRect(dx,cy2+1,4,2)}}
  const mp=floorY(1)+2;cx.fillStyle='#A09888';cx.fillRect(PX-3,mp,PW+6,7);cx.fillStyle='#B8B0A0';cx.fillRect(PX-3,mp,PW+6,2);cx.fillStyle='#888078';cx.fillRect(PX-3,mp+6,PW+6,1);
  const bugTop=floorY(1)+10;for(let by=bugTop;by<GROUND_Y-2;by+=7){const off=(Math.floor(by/7)%2)*9;for(let bx=PX;bx<PX+PW;bx+=18){const rx=bx+off;if(rx>PX+PW-4)continue;const rw=Math.min(16,PX+PW-rx);cx.fillStyle='#A8A098';cx.fillRect(rx,by,rw,5);cx.fillStyle='#B8B0A8';cx.fillRect(rx,by,rw,1);cx.fillStyle='#908880';cx.fillRect(rx,by+5,rw,1);cx.fillStyle='#989088';cx.fillRect(rx,by+1,1,4)}}

  // === GROUND FLOOR: VETRINE QUADRATE + PORTONE LEGNO ===
  const gtY=GROUND_Y-42;
  const vw1=34,vx1=PX+8;
  cx.fillStyle='#282020';cx.fillRect(vx1-1,gtY-1,vw1+2,38);cx.fillStyle='#181818';cx.fillRect(vx1,gtY,vw1,36);
  cx.fillStyle='#203040';cx.fillRect(vx1+1,gtY+1,vw1-2,34);cx.fillStyle='#284860';cx.fillRect(vx1+2,gtY+2,vw1-4,32);
  cx.fillStyle='#306080';cx.fillRect(vx1+3,gtY+3,(vw1-6)/2,14);
  cx.fillStyle='rgba(255,255,255,0.08)';cx.fillRect(vx1+4,gtY+3,2,28);cx.fillRect(vx1+7,gtY+4,1,24);
  cx.fillStyle='#A09080';cx.fillRect(vx1-1,gtY-3,vw1+2,3);cx.fillStyle='#C0B098';cx.fillRect(vx1-1,gtY-3,vw1+2,1);
  const vx2=PX+PW-8-vw1;
  cx.fillStyle='#282020';cx.fillRect(vx2-1,gtY-1,vw1+2,38);cx.fillStyle='#181818';cx.fillRect(vx2,gtY,vw1,36);
  cx.fillStyle='#203040';cx.fillRect(vx2+1,gtY+1,vw1-2,34);cx.fillStyle='#284860';cx.fillRect(vx2+2,gtY+2,vw1-4,32);
  cx.fillStyle='#306080';cx.fillRect(vx2+3,gtY+3,(vw1-6)/2,14);
  cx.fillStyle='rgba(255,255,255,0.08)';cx.fillRect(vx2+4,gtY+3,2,28);cx.fillRect(vx2+7,gtY+4,1,24);
  cx.fillStyle='#A09080';cx.fillRect(vx2-1,gtY-3,vw1+2,3);cx.fillStyle='#C0B098';cx.fillRect(vx2-1,gtY-3,vw1+2,1);

  const ddw=30,ddx=PX+PW/2-ddw/2,ddh=GROUND_Y-gtY;
  cx.fillStyle='#989088';cx.fillRect(ddx-4,gtY-6,ddw+8,ddh+7);cx.fillStyle='#A8A098';cx.fillRect(ddx-3,gtY-5,ddw+6,ddh+5);
  cx.fillStyle='#B8B0A0';cx.fillRect(ddx-2,gtY-4,ddw+4,2);
  cx.fillStyle='#C8C0B0';cx.fillRect(ddx+ddw/2-4,gtY-8,8,5);
  cx.fillStyle=SH_DARK;cx.fillRect(ddx,gtY,ddw,ddh);
  cx.fillStyle=SH_MID;cx.fillRect(ddx+1,gtY+1,ddw-2,ddh-1);
  cx.fillStyle=SH_LIGHT;cx.fillRect(ddx+2,gtY+3,ddw/2-3,ddh/2-5);cx.fillRect(ddx+2,gtY+ddh/2+1,ddw/2-3,ddh/2-4);
  cx.fillStyle=SH_LIGHT;cx.fillRect(ddx+ddw/2+1,gtY+3,ddw/2-3,ddh/2-5);cx.fillRect(ddx+ddw/2+1,gtY+ddh/2+1,ddw/2-3,ddh/2-4);
  cx.fillStyle=SH_SLAT;cx.fillRect(ddx+2,gtY+2,ddw/2-3,1);cx.fillRect(ddx+ddw/2+1,gtY+2,ddw/2-3,1);
  cx.fillStyle=SH_SLAT;cx.fillRect(ddx+2,gtY+ddh/2-1,ddw-4,2);
  cx.fillStyle=SH_DARK;cx.fillRect(ddx+ddw/2-1,gtY,3,ddh);
  cx.fillStyle='#C8A030';cx.fillRect(ddx+ddw/2+3,gtY+ddh/2+4,3,4);cx.fillStyle='#D8B840';cx.fillRect(ddx+ddw/2+4,gtY+ddh/2+5,1,2);
  cx.fillStyle='#C8A030';cx.fillRect(ddx+ddw/2-6,gtY+ddh/2+4,3,4);
  for(let gy=gtY+5;gy<gtY+ddh-2;gy+=6){cx.fillStyle='rgba(0,0,0,0.06)';cx.fillRect(ddx+3,gy,ddw/2-5,1);cx.fillRect(ddx+ddw/2+2,gy,ddw/2-5,1)}
  cx.fillStyle='#808078';cx.fillRect(ddx-2,GROUND_Y-2,ddw+4,3);

  // === SEALED WINDOWS ON INACCESSIBLE FLOORS (3 per floor) ===
  for(let f=1;f<=3;f++){if(f>maxFloor){const fy=floorY(f);
    const lbx=PX+10,lby=fy-FH+6;cx.fillStyle='#141010';cx.fillRect(lbx,lby,28,40);cx.fillStyle='#1C1818';cx.fillRect(lbx+1,lby+1,26,38);
    cx.fillStyle='#483820';for(let sy=lby+4;sy<lby+36;sy+=8)cx.fillRect(lbx+1,sy,26,3);
    const cwx=PX+PW/2-16,cwy=fy-FH+14;cx.fillStyle='#141010';cx.fillRect(cwx,cwy,32,26);cx.fillStyle='#1C1818';cx.fillRect(cwx+1,cwy+1,30,24);
    cx.fillStyle='#483820';for(let sy=cwy+4;sy<cwy+22;sy+=6)cx.fillRect(cwx+1,sy,30,3);
    const rbx=PX+PW-38,rby=fy-FH+6;cx.fillStyle='#141010';cx.fillRect(rbx,rby,28,40);cx.fillStyle='#1C1818';cx.fillRect(rbx+1,rby+1,26,38);
    cx.fillStyle='#483820';for(let sy=rby+4;sy<rby+36;sy+=8)cx.fillRect(rbx+1,sy,26,3);
    [lbx-4,cwx-4,rbx-4].forEach((bx,bi)=>{const bw=bi===1?40:36;cx.fillStyle='#989088';cx.fillRect(bx,bi===1?cwy+27:lby+41,bw,3);cx.fillStyle='#484848';for(let rrx=bx;rrx<bx+bw;rrx+=3)cx.fillRect(rrx,bi===1?cwy+24:lby+38,1,4)})
  }}

  for(const w of wins)drawWin(w);for(const p of paints)drawPaintSec(p);

  for(let f=Math.min(maxFloor,3)+1;f<=3;f++){const top=floorY(f)-FH,bot=floorY(f);cx.fillStyle='rgba(0,0,0,0.2)';cx.fillRect(PX,top+5,PW,bot-top-6);
    const lx=PX+PW/2-7,ly=top+(bot-top)/2-6;cx.fillStyle='#806838';cx.fillRect(lx,ly+5,14,10);cx.fillStyle='#907848';cx.fillRect(lx+1,ly+6,12,8);cx.fillStyle='#907848';cx.fillRect(lx+3,ly,2,6);cx.fillRect(lx+9,ly,2,6);cx.fillRect(lx+3,ly,8,2);cx.fillStyle='#483020';cx.fillRect(lx+6,ly+8,2,4);
    if(frame%80<50)txt16('SIGILLATO',PX+PW/2-28,ly-7,'#C06040','#301010')}
  if(maxFloor<3){const bY=floorY(Math.min(maxFloor,3))-FH+3;for(let bx=PX;bx<PX+PW;bx+=6){cx.fillStyle=(bx/6)%2===0?'#C04020':'#E0A020';cx.fillRect(bx,bY,6,3);cx.fillStyle=(bx/6)%2===0?'#D05030':'#E8B030';cx.fillRect(bx,bY,6,1)}}
  [PX-1,PX+PW-2].forEach(px2=>{cx.fillStyle='#586858';cx.fillRect(px2,palTop+14,3,GROUND_Y-palTop-14);cx.fillStyle='#506050';cx.fillRect(px2+1,palTop+14,1,GROUND_Y-palTop-14);for(let by=palTop+30;by<GROUND_Y-10;by+=40){cx.fillStyle='#485048';cx.fillRect(px2-1,by,5,2)}});
  cx.fillStyle='#C0B8A8';cx.fillRect(0,GROUND_Y-1,W,2);cx.fillStyle='#B0A898';cx.fillRect(0,GROUND_Y+1,W,3);cx.fillStyle='#A8A090';cx.fillRect(0,GROUND_Y+4,W,3);
  for(let stx=2;stx<W;stx+=12){cx.fillStyle='#B8B0A0';cx.fillRect(stx,GROUND_Y+1,10,3);cx.fillStyle='#C0B8A8';cx.fillRect(stx,GROUND_Y+1,10,1)}
  cx.fillStyle='#606060';cx.fillRect(0,GROUND_Y+7,W,H-GROUND_Y-7);cx.fillStyle='#585858';cx.fillRect(0,GROUND_Y+8,W,H-GROUND_Y-8);
  for(let rx=4;rx<W;rx+=20){cx.fillStyle='#787070';cx.fillRect(rx,GROUND_Y+14,8,2)}
  drawTree(PX-2,GROUND_Y);drawTree(PX+PW+2,GROUND_Y);
  [PX-12,PX+PW+7].forEach(lx=>{cx.fillStyle='#404038';cx.fillRect(lx+1,GROUND_Y-22,2,26);cx.fillStyle='#404038';cx.fillRect(lx-1,GROUND_Y-24,6,2);cx.fillStyle='#383830';cx.fillRect(lx-1,GROUND_Y-27,6,4);
    cx.fillStyle='rgba(248,232,128,0.06)';cx.beginPath();cx.arc(lx+2,GROUND_Y-20,10,0,Math.PI*2);cx.fill();cx.fillStyle='#F8E880';cx.fillRect(lx,GROUND_Y-25,4,2);cx.fillStyle='#383830';cx.fillRect(lx,GROUND_Y+2,4,3)})}

// === WINDOW DRAWING (4 states, 2 types: balcony vs window) ===
function drawWin(w){
  const{x,y,state:st,balcony,arch,wtype}=w,ww=w.w,wh=w.h;
  const isBal=wtype==='balcony';

  if(st==='broken'){
    cx.fillStyle='#282018';cx.fillRect(x-1,y-1,ww+2,wh+2);
    cx.fillStyle='#101820';cx.fillRect(x,y,ww,wh);cx.fillStyle='#141C28';cx.fillRect(x+1,y+1,ww-2,wh-2);
    cx.fillStyle='#182838';cx.fillRect(x+2,y+2,ww/2-2,wh/2-2);cx.fillRect(x+ww/2+1,y+wh/3,ww/2-3,wh/2-2);
    cx.fillStyle='#584018';cx.fillRect(x-3,y+2,3,Math.floor(wh*0.6));cx.fillRect(x+ww,y+4,3,Math.floor(wh*0.5));
    if(frame%40<24){cx.fillStyle='#F83800';cx.fillRect(x+ww/2-5,y-8,10,7);txt('!',x+ww/2-2,y-7,'#FFF')}
  }
  else if(st==='framed'){
    cx.fillStyle='#8C6820';cx.fillRect(x-2,y-2,ww+4,wh+4);cx.fillStyle='#A07828';cx.fillRect(x-1,y-1,ww+2,wh+2);
    cx.fillStyle='#181820';cx.fillRect(x,y,ww,wh);cx.fillStyle='#202030';cx.fillRect(x+1,y+1,ww-2,wh-2);
    cx.fillStyle='#B88828';cx.fillRect(x+ww/2-1,y,3,wh);
    if(!isBal)cx.fillRect(x,y+wh/2-1,ww,3);
    else{cx.fillRect(x,y+wh/3-1,ww,2);cx.fillRect(x,y+wh*2/3-1,ww,2)}
    cx.fillStyle='#C89838';cx.fillRect(x+ww/2,y,1,wh);
    if(frame%50<30){cx.fillStyle='#D89020';cx.fillRect(x+ww/2-6,y-8,12,7);txt16('2',x+ww/2-2,y-7,'#FFF','#805010')}
  }
  else if(st==='glazed'){
    cx.fillStyle='#8C6820';cx.fillRect(x-2,y-2,ww+4,wh+4);cx.fillStyle='#A07828';cx.fillRect(x-1,y-1,ww+2,wh+2);
    cx.fillStyle='#3870C8';cx.fillRect(x,y,ww,wh);cx.fillStyle='#4888D8';cx.fillRect(x+1,y+1,ww/2-2,wh/2-2);
    cx.fillStyle='#5898E0';cx.fillRect(x+2,y+2,ww/2-4,wh/3);
    cx.fillStyle='#80C0F0';cx.fillRect(x+2,y+2,5,7);cx.fillStyle='#90D0F8';cx.fillRect(x+3,y+3,3,4);
    cx.fillStyle='#B88828';cx.fillRect(x+ww/2-1,y,3,wh);
    if(!isBal)cx.fillRect(x,y+wh/2-1,ww,3);
    else{cx.fillRect(x,y+wh/3-1,ww,2);cx.fillRect(x,y+wh*2/3-1,ww,2)}
    cx.fillStyle='#987858';cx.fillRect(x-4,y,3,wh);cx.fillRect(x+ww+1,y,3,wh);
    if(frame%50<30){cx.fillStyle='#2080D0';cx.fillRect(x+ww/2-6,y-8,12,7);txt16('3',x+ww/2-2,y-7,'#FFF','#104080')}
  }
  else{ // shuttered (complete!) - CLOSED brown/magenta shutters
    cx.fillStyle='#7C5818';cx.fillRect(x-3,y-3,ww+6,wh+6);cx.fillStyle='#8C6820';cx.fillRect(x-2,y-2,ww+4,wh+4);
    cx.fillStyle=SH_DARK;cx.fillRect(x-1,y-1,ww/2+1,wh+2);cx.fillStyle=SH_MID;cx.fillRect(x,y,ww/2-1,wh);
    for(let sy=y+2;sy<y+wh-1;sy+=3){cx.fillStyle=SH_SLAT;cx.fillRect(x,sy,ww/2-1,1);cx.fillStyle=SH_LIGHT;cx.fillRect(x,sy+1,ww/2-1,1)}
    cx.fillStyle=SH_DARK;cx.fillRect(x+ww/2,y-1,ww/2+1,wh+2);cx.fillStyle=SH_MID;cx.fillRect(x+ww/2+1,y,ww/2-1,wh);
    for(let sy=y+2;sy<y+wh-1;sy+=3){cx.fillStyle=SH_SLAT;cx.fillRect(x+ww/2+1,sy,ww/2-1,1);cx.fillStyle=SH_LIGHT;cx.fillRect(x+ww/2+1,sy+1,ww/2-1,1)}
    cx.fillStyle='#503040';cx.fillRect(x+ww/2-1,y-1,2,wh+2);
    cx.fillStyle='#404040';cx.fillRect(x+ww/2-3,y+wh/2-1,2,3);cx.fillRect(x+ww/2+1,y+wh/2-1,2,3);
    cx.fillStyle='#00C800';cx.fillRect(x+ww-4,y-6,5,5);cx.fillStyle='#00A800';cx.fillRect(x+ww-3,y-5,3,3);
  }
  if(arch){cx.fillStyle='#A09888';cx.fillRect(x-3,y-5,ww+6,5);cx.fillRect(x+1,y-9,ww-2,5);cx.fillStyle='#B0A898';cx.fillRect(x-2,y-4,ww+4,3);cx.fillStyle='#C8C0B0';cx.fillRect(x+ww/2-3,y-11,6,5)}
  if(balcony){cx.fillStyle='#989088';cx.fillRect(x-4,y+wh+1,ww+8,4);cx.fillStyle='#A8A098';cx.fillRect(x-4,y+wh+1,ww+8,1);cx.fillStyle='#888078';cx.fillRect(x-6,y+wh+5,ww+12,3);cx.fillStyle='#989088';cx.fillRect(x-6,y+wh+5,ww+12,1);
    cx.fillStyle='#404040';cx.fillRect(x-6,y+wh-3,ww+12,1);for(let rrx=x-5;rrx<x+ww+6;rrx+=3)cx.fillRect(rrx,y+wh-2,1,6);cx.fillRect(x-6,y+wh+3,ww+12,1);
    cx.fillStyle='#807868';cx.fillRect(x-4,y+wh+7,5,6);cx.fillRect(x+ww-1,y+wh+7,5,6)}
  if(w.progress>0&&w.progress<1){cx.fillStyle='#181818';cx.fillRect(x,y-9,ww,5);cx.fillStyle='#282828';cx.fillRect(x+1,y-8,ww-2,3);
    const pc=st==='broken'?'#10A010':st==='framed'?'#D89020':'#2080D0';
    cx.fillStyle=pc;cx.fillRect(x+1,y-8,Math.floor((ww-2)*w.progress),3)}}

function drawPaintSec(p){const{x,y,state:st}=p,pw=p.w,ph=p.h;
  if(st==='damaged'){cx.fillStyle='#787068';cx.fillRect(x,y,pw,ph);cx.fillStyle='#906858';cx.fillRect(x+3,y+1,4,3);cx.fillStyle='#886050';cx.fillRect(x+10,y+2,5,3);cx.fillStyle='#906858';cx.fillRect(x+20,y+1,4,3);cx.fillStyle='#886050';cx.fillRect(x+28,y+2,5,3);cx.fillStyle='#605848';cx.fillRect(x+7,y,1,ph);cx.fillRect(x+17,y+1,1,ph-1);cx.fillRect(x+27,y,1,ph);
    if(frame%50<30){cx.fillStyle='#F83800';cx.fillRect(x+pw/2-2,y-4,5,4)}}
  else{cx.fillStyle='#E0D0A8';cx.fillRect(x,y,pw,ph);cx.fillStyle='#E8D8B0';cx.fillRect(x,y,pw,2);cx.fillStyle='#D8C8A0';cx.fillRect(x,y+ph-2,pw,2);cx.fillStyle='#00C800';cx.fillRect(x+pw-5,y+1,4,4)}
  if(p.progress>0&&p.progress<1){cx.fillStyle='#181818';cx.fillRect(x,y-6,pw,4);cx.fillStyle='#282828';cx.fillRect(x+1,y-5,pw-2,2);cx.fillStyle='#D8B040';cx.fillRect(x+1,y-5,Math.floor((pw-2)*p.progress),2)}}

function drawScafs(){for(const s of scafs){if(s.fl===-1)continue;cx.fillStyle='#585858';cx.fillRect(s.x,s.y,s.w,3);cx.fillStyle='#686868';cx.fillRect(s.x,s.y,s.w,1);cx.fillStyle='#505050';cx.fillRect(s.x+1,s.y-2,3,6);cx.fillRect(s.x+s.w-4,s.y-2,3,6)}
  for(const l of lads){cx.fillStyle='#705828';cx.fillRect(l.x,l.y,2,l.h);cx.fillRect(l.x+l.w-2,l.y,2,l.h);cx.fillStyle='#806838';cx.fillRect(l.x,l.y,1,l.h);cx.fillRect(l.x+l.w-2,l.y,1,l.h);for(let ry=l.y+5;ry<l.y+l.h;ry+=6){cx.fillStyle='#907840';cx.fillRect(l.x+2,ry,l.w-4,2);cx.fillStyle='#A08848';cx.fillRect(l.x+2,ry,l.w-4,1)}}}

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

function drawPlayer(){if(P.inv>0&&Math.floor(frame/3)%2===0)return;
  drawCharSprite(selChar,Math.round(P.x),Math.round(P.y),P.st,P.anim,P.face,P.h);
}

function drawObs(){for(const o of obs){if(!o.active)continue;switch(o.t){
  case'pigeon':{
    const d=o.vx>0?1:-1;cx.save();if(d<0){cx.translate(o.x+14,0);cx.scale(-1,1);cx.translate(-o.x,0)}
    const wf=Math.floor(frame/4)%3;
    cx.fillStyle='#808890';cx.fillRect(o.x+3,o.y+4,8,4);cx.fillRect(o.x+2,o.y+5,10,3);
    cx.fillStyle=frame%20<10?'#5890A0':'#489080';cx.fillRect(o.x+3,o.y+5,4,2);
    cx.fillStyle='#707880';cx.fillRect(o.x+10,o.y+2,4,4);
    cx.fillStyle='#F08020';cx.fillRect(o.x+12,o.y+3,2,1);
    cx.fillStyle='#000';cx.fillRect(o.x+13,o.y+3,1,1);
    cx.fillStyle='#E0C050';cx.fillRect(o.x+13,o.y+4,2,1);
    cx.fillStyle='#909898';
    if(wf===0){cx.fillRect(o.x+4,o.y+1,5,3);cx.fillRect(o.x+5,o.y,3,2)}
    else if(wf===1){cx.fillRect(o.x+3,o.y+3,6,2)}
    else{cx.fillRect(o.x+4,o.y+5,5,2);cx.fillRect(o.x+5,o.y+6,3,2)}
    cx.fillStyle='#686870';cx.fillRect(o.x,o.y+4,3,2);cx.fillRect(o.x-1,o.y+5,2,1);
    cx.fillStyle='#C07040';cx.fillRect(o.x+5,o.y+8,2,2);cx.fillRect(o.x+9,o.y+8,2,2);
    cx.restore();break}
  case'vase':{
    cx.fillStyle='#B05030';cx.fillRect(o.x+2,o.y+1,6,9);
    cx.fillStyle='#C86040';cx.fillRect(o.x+3,o.y+2,4,7);
    cx.fillStyle='#D07050';cx.fillRect(o.x+1,o.y,8,2);
    cx.fillStyle='#A04828';cx.fillRect(o.x+3,o.y+9,4,2);
    cx.fillStyle='#E09060';cx.fillRect(o.x+2,o.y+4,6,1);
    cx.fillStyle='#30A030';cx.fillRect(o.x+3,o.y-3,2,4);cx.fillRect(o.x+5,o.y-4,2,5);
    cx.fillStyle='#48C048';cx.fillRect(o.x+2,o.y-4,2,2);cx.fillRect(o.x+6,o.y-5,2,2);
    cx.fillStyle='#805030';cx.fillRect(o.x+3,o.y+1,4,1);
    if(o.vy>0.5){cx.fillStyle='rgba(160,80,48,0.3)';cx.fillRect(o.x-1,o.y-1,1,2)}
    break}
  case'debris':{
    cx.fillStyle='#989080';cx.fillRect(o.x,o.y,7,6);
    cx.fillStyle='#A8A090';cx.fillRect(o.x+1,o.y,5,1);cx.fillRect(o.x,o.y+1,1,4);
    cx.fillStyle='#888078';cx.fillRect(o.x+5,o.y+4,2,2);
    cx.fillStyle='#B0A898';cx.fillRect(o.x+2,o.y+2,2,2);
    if(o.vy>0.3){cx.fillStyle='rgba(180,170,160,0.2)';cx.fillRect(o.x+1,o.y-2,4,2)}
    break}
  case'scooter':{
    const d=o.vx>0?1:-1;cx.save();if(d<0){cx.translate(o.x+o.w,0);cx.scale(-1,1);cx.translate(-o.x,0)}
    cx.fillStyle='#383838';cx.fillRect(o.x+3,o.y+10,12,2);
    cx.fillStyle='#484848';cx.fillRect(o.x+3,o.y+10,12,1);
    cx.fillStyle='#202020';cx.fillRect(o.x+1,o.y+11,3,3);cx.fillRect(o.x+14,o.y+11,3,3);
    cx.fillStyle='#404040';cx.fillRect(o.x+2,o.y+12,1,1);cx.fillRect(o.x+15,o.y+12,1,1);
    cx.fillStyle='#303030';cx.fillRect(o.x+1,o.y+10,3,1);cx.fillRect(o.x+14,o.y+10,3,1);
    cx.fillStyle='#505050';cx.fillRect(o.x+14,o.y+4,2,7);
    cx.fillStyle='#606060';cx.fillRect(o.x+13,o.y+3,4,2);
    cx.fillStyle='#383838';cx.fillRect(o.x+12,o.y+3,1,1);cx.fillRect(o.x+17,o.y+3,1,1);
    cx.fillStyle='#D8A068';cx.fillRect(o.x+7,o.y,6,5);
    cx.fillStyle='#302018';cx.fillRect(o.x+7,o.y-1,6,2);
    cx.fillStyle='#000';cx.fillRect(o.x+10,o.y+1,3,2);
    cx.fillStyle='#182848';cx.fillRect(o.x+10,o.y+1,1,1);cx.fillRect(o.x+12,o.y+1,1,1);
    cx.fillStyle='#2080D0';cx.fillRect(o.x+6,o.y+5,8,4);cx.fillStyle='#1868B0';cx.fillRect(o.x+6,o.y+8,8,1);
    cx.fillStyle='#D8A068';cx.fillRect(o.x+13,o.y+6,2,2);
    cx.fillStyle='#304880';cx.fillRect(o.x+7,o.y+9,4,2);cx.fillRect(o.x+11,o.y+9,2,2);
    cx.fillStyle='#202020';cx.fillRect(o.x+6,o.y+10,4,1);
    if(Math.abs(o.vx)>1){cx.fillStyle='rgba(255,255,255,0.12)';cx.fillRect(o.x-3,o.y+6,3,1);cx.fillRect(o.x-2,o.y+10,2,1)}
    cx.restore();break}
  case'signora':{
    const warn=o.life>110;const splashing=o.splash>0&&o.splash<25;
    cx.fillStyle='#7890C0';cx.fillRect(o.x+2,o.y+8,12,10);
    cx.fillStyle='#6880B0';cx.fillRect(o.x+2,o.y+17,12,1);
    cx.fillStyle='#E8B888';cx.fillRect(o.x+4,o.y,8,8);
    cx.fillStyle='#E868A8';cx.fillRect(o.x+4,o.y-2,3,3);cx.fillRect(o.x+8,o.y-2,3,3);
    cx.fillStyle='#D050A0';cx.fillRect(o.x+5,o.y-1,1,1);cx.fillRect(o.x+9,o.y-1,1,1);
    cx.fillStyle='#000';cx.fillRect(o.x+6,o.y+3,2,1);cx.fillRect(o.x+9,o.y+3,2,1);
    cx.fillStyle='#C06050';cx.fillRect(o.x+7,o.y+5,3,1);
    cx.fillStyle='#E8B888';cx.fillRect(o.x,o.y+9,3,3);cx.fillRect(o.x+13,o.y+9,3,3);
    cx.fillStyle='#F0E0C0';cx.fillRect(o.x+4,o.y+10,8,6);cx.fillStyle='#E0D0B0';cx.fillRect(o.x+4,o.y+10,8,1);
    if(!splashing){cx.fillStyle='#5888C0';cx.fillRect(o.x+13,o.y+11,4,5);cx.fillStyle='#4878B0';cx.fillRect(o.x+14,o.y+12,2,3);cx.fillStyle='#88B8E0';cx.fillRect(o.x+14,o.y+12,2,1)}
    if(splashing){cx.fillStyle='#50A0F0';
      for(let wi=0;wi<5;wi++){const sx2=o.x+2+wi*3,sy=o.y+18+wi*2+Math.sin(frame*.3+wi)*2;
        cx.fillRect(sx2,sy,2,3+wi);cx.fillStyle='#80C0F8';cx.fillRect(sx2,sy,2,1);cx.fillStyle='#50A0F0'}
      cx.fillStyle='#70B8F0';cx.fillRect(o.x+1,o.y+22,1,2);cx.fillRect(o.x+14,o.y+20,1,3);cx.fillRect(o.x+8,o.y+24,1,2)}
    if(warn&&frame%24<14){txt16('!',o.x+17,o.y-4,'#F83800');
      cx.fillStyle='#5888C0';cx.fillRect(o.x+14,o.y+11,3,4);cx.fillStyle='#88B8E0';cx.fillRect(o.x+14,o.y+11,3,1)}
    break}
  case'municipale':{
    const d2=o.vx>0?1:-1;cx.save();if(d2<0){cx.translate(o.x+o.w,0);cx.scale(-1,1);cx.translate(-o.x,0)}
    const lw=Math.sin(frame*.15)*1.5;
    cx.fillStyle='#1040A0';cx.fillRect(o.x+3,o.y+13,4,3+Math.round(lw));cx.fillRect(o.x+8,o.y+13,4,3-Math.round(lw));
    cx.fillStyle='#101010';cx.fillRect(o.x+3,o.y+15+Math.round(lw),4,1);cx.fillRect(o.x+8,o.y+15-Math.round(lw),4,1);
    cx.fillStyle='#1858D0';cx.fillRect(o.x+1,o.y+5,12,8);
    cx.fillStyle='#1040A0';cx.fillRect(o.x+1,o.y+12,12,1);
    cx.fillStyle='#C8A030';cx.fillRect(o.x+6,o.y+6,2,1);cx.fillRect(o.x+6,o.y+8,2,1);cx.fillRect(o.x+6,o.y+10,2,1);
    cx.fillStyle='#1858D0';cx.fillRect(o.x-1,o.y+6,3,4);cx.fillRect(o.x+12,o.y+6,3,4);
    cx.fillStyle='#F0C888';cx.fillRect(o.x+3,o.y,8,6);
    cx.fillStyle='#000';cx.fillRect(o.x+7,o.y+2,2,1);
    cx.fillStyle='#0838A0';cx.fillRect(o.x+2,o.y-3,10,4);
    cx.fillStyle='#0030A0';cx.fillRect(o.x+1,o.y-1,12,1);
    cx.fillStyle='#C8A030';cx.fillRect(o.x+5,o.y-2,4,1);
    if(o.looking){cx.fillStyle='rgba(248,200,0,0.04)';
      for(let ly=ROOF_Y+10;ly<o.y;ly+=4){const spread=(o.y-ly)*0.04;cx.fillRect(o.x+4-spread,ly,6+spread*2,4)}
      cx.fillStyle='#F8D840';cx.fillRect(o.x+5,o.y-5,4,3);
      if(frame%12<6)txt16('!',o.x+6,o.y-18,'#F83800')}
    cx.restore();break}
  case'finanza':{
    const d3=o.vx>0?1:-1;cx.save();if(d3<0){cx.translate(o.x+o.w,0);cx.scale(-1,1);cx.translate(-o.x,0)}
    const lw2=Math.sin(frame*.12)*1.5;
    cx.fillStyle='#505050';cx.fillRect(o.x+3,o.y+13,4,3+Math.round(lw2));cx.fillRect(o.x+8,o.y+13,4,3-Math.round(lw2));
    cx.fillStyle='#101010';cx.fillRect(o.x+3,o.y+15+Math.round(lw2),4,1);cx.fillRect(o.x+8,o.y+15-Math.round(lw2),4,1);
    cx.fillStyle='#606060';cx.fillRect(o.x+1,o.y+5,12,8);
    cx.fillStyle='#484848';cx.fillRect(o.x+1,o.y+12,12,1);
    cx.fillStyle='#F8D800';cx.fillRect(o.x+1,o.y+5,2,1);cx.fillRect(o.x+11,o.y+5,2,1);
    cx.fillStyle='#F8D800';cx.fillRect(o.x+5,o.y+7,4,3);cx.fillStyle='#E8C800';cx.fillRect(o.x+6,o.y+8,2,1);
    cx.fillStyle='#606060';cx.fillRect(o.x-1,o.y+6,3,4);cx.fillRect(o.x+12,o.y+6,3,4);
    cx.fillStyle='#F0C888';cx.fillRect(o.x+3,o.y,8,6);
    cx.fillStyle='#000';cx.fillRect(o.x+7,o.y+2,2,1);
    cx.fillStyle='#505050';cx.fillRect(o.x+2,o.y-4,10,5);
    cx.fillStyle='#404040';cx.fillRect(o.x+1,o.y-1,12,2);
    cx.fillStyle='#F8D800';cx.fillRect(o.x+4,o.y-3,6,1);
    cx.fillStyle='#F8D800';cx.fillRect(o.x+6,o.y-4,2,2);
    if(o.looking){cx.fillStyle='rgba(255,60,0,0.03)';
      for(let ly=ROOF_Y+10;ly<o.y;ly+=4){const spread=(o.y-ly)*0.05;cx.fillRect(o.x+3-spread,ly,8+spread*2,4)}
      cx.fillStyle='#F84020';cx.fillRect(o.x+5,o.y-6,4,3);
      if(frame%10<5){txt16('!!',o.x+4,o.y-20,'#F83800');
        cx.fillStyle='rgba(255,40,0,0.06)';cx.fillRect(0,0,W,2);cx.fillRect(0,GROUND_Y-2,W,2)}}
    cx.restore();break}}}}

function drawPups(){for(const p of pups){if(p.life<100&&frame%6<3)continue;const by=p.y+Math.sin(frame*.08)*2;
  cx.fillStyle='rgba(255,220,80,0.04)';cx.beginPath();cx.arc(p.x+6,by+6,11,0,Math.PI*2);cx.fill();
  cx.fillStyle='rgba(255,220,80,0.06)';cx.beginPath();cx.arc(p.x+6,by+6,7,0,Math.PI*2);cx.fill();
  if(frame%20<3){cx.fillStyle='#FFF';cx.fillRect(p.x+Math.sin(frame)*4+6,by,1,1)}
  switch(p.t){
    case'coffee':
      cx.fillStyle='#E0E0E0';cx.fillRect(p.x+2,by+4,7,6);
      cx.fillStyle='#C8C8C8';cx.fillRect(p.x+2,by+4,7,1);
      cx.fillStyle='#503018';cx.fillRect(p.x+3,by+5,5,4);
      cx.fillStyle='#E0E0E0';cx.fillRect(p.x+9,by+5,2,3);
      cx.fillStyle='#D0D0D0';cx.fillRect(p.x+2,by+9,7,1);
      if(frame%16<10){cx.fillStyle='rgba(255,255,255,0.3)';cx.fillRect(p.x+4,by+1+Math.sin(frame*.2),1,2);cx.fillRect(p.x+6,by+Math.cos(frame*.2),1,3)}
      break;
    case'helmet':
      cx.fillStyle='#F0D020';cx.fillRect(p.x+1,by+4,10,5);
      cx.fillStyle='#E0C018';cx.fillRect(p.x+2,by+2,8,3);
      cx.fillStyle='#F8E040';cx.fillRect(p.x+2,by+4,8,1);
      cx.fillStyle='#D8B810';cx.fillRect(p.x+1,by+8,10,1);
      cx.fillStyle='#FFF8A0';cx.fillRect(p.x+3,by+3,2,1);
      break;
    case'arancina':
      cx.fillStyle='#D89028';cx.fillRect(p.x+2,by+1,8,9);cx.fillRect(p.x+1,by+2,10,7);
      cx.fillStyle='#E8A038';cx.fillRect(p.x+3,by+2,6,7);
      cx.fillStyle='#C88020';cx.fillRect(p.x+3,by+3,1,1);cx.fillRect(p.x+6,by+5,1,1);cx.fillRect(p.x+8,by+3,1,1);
      cx.fillStyle='#D89028';cx.fillRect(p.x+4,by,4,2);
      cx.fillStyle='#F0B848';cx.fillRect(p.x+4,by+2,2,1);
      break;
    case'cannolo':
      cx.fillStyle='#E0C078';cx.fillRect(p.x+1,by+3,10,6);
      cx.fillStyle='#D0B068';cx.fillRect(p.x+2,by+4,8,4);
      cx.fillStyle='#C8A858';cx.fillRect(p.x+3,by+5,2,1);cx.fillRect(p.x+7,by+6,2,1);
      cx.fillStyle='#FFF8F0';cx.fillRect(p.x,by+4,2,4);cx.fillRect(p.x+10,by+4,2,4);
      cx.fillStyle='#F8F0E0';cx.fillRect(p.x+1,by+5,1,2);cx.fillRect(p.x+10,by+5,1,2);
      cx.fillStyle='#40A040';cx.fillRect(p.x,by+4,1,1);cx.fillRect(p.x+11,by+5,1,1);
      break;
    case'hammer':
      cx.fillStyle='#707070';cx.fillRect(p.x+4,by+1,3,7);
      cx.fillStyle='#585858';cx.fillRect(p.x+5,by+2,1,5);
      cx.fillStyle='#909090';cx.fillRect(p.x+1,by+1,8,4);
      cx.fillStyle='#A0A0A0';cx.fillRect(p.x+2,by+1,6,1);
      cx.fillStyle='#808080';cx.fillRect(p.x+1,by+4,2,2);
      cx.fillStyle='#808080';cx.fillRect(p.x+7,by+4,2,2);
      break;}}}
// === NPC DRAWING ===
function drawNPCs(){for(const npc of npcs){
  const nt=npc.type;npc.anim+=0.04;
  if(npc.state==='trapped'){
    const bob=Math.sin(npc.anim)*1.5;const nx=npc.x,ny=npc.y+Math.round(bob);
    const sm=nt.small;const bh=sm?8:12;const hh=sm?5:6;
    cx.fillStyle='rgba(0,0,0,0.4)';cx.fillRect(nx-3,ny-2,18,bh+hh+6);
    cx.fillStyle='rgba(60,40,20,0.5)';cx.fillRect(nx-2,ny-1,16,bh+hh+4);
    cx.fillStyle='#585048';for(let bx=nx;bx<nx+14;bx+=4)cx.fillRect(bx,ny-2,1,bh+hh+6);
    cx.fillStyle=nt.skin;cx.fillRect(nx+2,ny,8,hh);
    cx.fillStyle=nt.hair;cx.fillRect(nx+1,ny-1,10,2);
    if(!nt.hat){cx.fillRect(nx+1,ny,2,hh-2)}
    else{cx.fillStyle=nt.hat;cx.fillRect(nx+1,ny-2,10,3)}
    cx.fillStyle='#000';cx.fillRect(nx+4,ny+2,1,1);cx.fillRect(nx+7,ny+2,1,1);
    if(frame%60<35){cx.fillStyle='#301810';cx.fillRect(nx+5,ny+hh-2,2,1)}
    cx.fillStyle=nt.shirt;cx.fillRect(nx+1,ny+hh,10,bh);
    if(nt.skirt){cx.fillStyle=nt.shirt;cx.fillRect(nx,ny+hh+bh-3,12,3)}
    const waveL=Math.sin(npc.anim*2)>0;const waveR=Math.sin(npc.anim*2+1.5)>0;
    cx.fillStyle=nt.skin;
    cx.fillRect(nx-1,ny+hh+(waveL?-2:2),2,3);
    cx.fillRect(nx+11,ny+hh+(waveR?-2:2),2,3);
    if(frame%90<55){
      const msg=frame%90<35?'AIUTO!':'!';
      const bw=msg.length*5+4,bx=nx+6-bw/2,by2=ny-12;
      cx.fillStyle='#FFF';cx.fillRect(bx,by2,bw,8);cx.fillRect(bx+2,by2+8,3,2);
      cx.fillStyle='#000';cx.fillRect(bx,by2,bw,1);cx.fillRect(bx,by2+7,bw,1);cx.fillRect(bx-1,by2+1,1,6);cx.fillRect(bx+bw,by2+1,1,6);
      txt(msg,bx+2,by2+1,'#D04020')}
    if(npc.progress>0&&npc.progress<1){
      cx.fillStyle='#282828';cx.fillRect(nx-2,ny-16,16,4);
      cx.fillStyle='#40E040';cx.fillRect(nx-1,ny-15,14*npc.progress,2)}}
  else if(npc.state==='rescued'){
    npc.rescueT++;
    if(npc.rescueT<60){
      const rx=npc.x+(npc.rescueT*1.2),ry=npc.y-npc.rescueT*0.3;
      const a=Math.max(0,1-npc.rescueT/60);cx.globalAlpha=a;
      cx.fillStyle=nt.skin;cx.fillRect(rx+2,ry,8,6);
      cx.fillStyle=nt.shirt;cx.fillRect(rx+1,ry+6,10,8);
      cx.fillStyle=nt.hair;cx.fillRect(rx+1,ry-1,10,2);
      cx.fillStyle='#000';cx.fillRect(rx+4,ry+2,1,1);cx.fillRect(rx+7,ry+2,1,1);
      cx.fillStyle='#D04020';cx.fillRect(rx+5,ry+4,2,1);
      const lo=Math.sin(npc.rescueT*0.5)*2;
      cx.fillStyle=nt.skin;cx.fillRect(rx+3,ry+14,3,2+Math.round(lo));cx.fillRect(rx+7,ry+14,3,2-Math.round(lo));
      cx.globalAlpha=1}}}}
function drawHammers(){for(const h of hammers){cx.save();cx.translate(h.x+4,h.y+4);cx.rotate(h.rot);
  cx.fillStyle='#808080';cx.fillRect(-2,-4,4,8);cx.fillStyle='#909090';cx.fillRect(-1,-3,2,6);
  cx.fillStyle='#686868';cx.fillRect(-4,-5,8,4);cx.fillStyle='#787878';cx.fillRect(-3,-5,6,1);
  cx.fillStyle='#585858';cx.fillRect(-4,-2,2,2);cx.fillRect(2,-2,2,2);
  cx.restore()}}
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
    txt16(f.text,Math.round(f.x),Math.round(f.y),f.color,'#000');cx.globalAlpha=1}
  if(flashLife>0){cx.globalAlpha=flashLife/10;cx.fillStyle=flashColor;cx.fillRect(0,0,W,GROUND_Y+7);cx.globalAlpha=1}}

function drawHUD(){cx.fillStyle='rgba(0,20,60,0.8)';cx.fillRect(0,0,W,14);
  for(let i=0;i<lives;i++){const hx=3+i*10;cx.fillStyle='#E83020';cx.fillRect(hx+1,2,3,2);cx.fillRect(hx+5,2,3,2);cx.fillRect(hx,4,9,3);cx.fillRect(hx+1,7,7,2);cx.fillRect(hx+2,9,5,1);cx.fillRect(hx+3,10,3,1)}
  // fixed layout: hammers on the far left row 2 area, timer centered, score right
  const m=Math.floor(timer/60),s=Math.floor(timer%60),tc=timer<=30?(frame%8<4?'#F83800':'#F8D800'):timer<=60?'#F8D800':'#FFF';
  txt16(m+':'+String(s).padStart(2,'0'),88,3,tc);txt16(String(score).padStart(6,'0'),136,3,'#F8D800');
  if(hammerCount>0){cx.fillStyle='#888';cx.fillRect(66,4,3,6);cx.fillStyle='#604020';cx.fillRect(63,4,4,4);txt(''+hammerCount,71,3,'#FFF')}
  cx.fillStyle='rgba(0,20,60,0.7)';cx.fillRect(0,GROUND_Y+7,W,13);
  const tw=wins.length,fw=wins.filter(w=>winDone(w)).length,tp=paints.length,fp=paints.filter(p=>p.state==='painted').length;
  if(tw>0){const totalSteps=tw*3,doneSteps=wins.reduce((a,w)=>a+(w.state==='framed'?1:w.state==='glazed'?2:w.state==='shuttered'?3:0),0);
    txt('FIN',3,GROUND_Y+9,'#A0A0A0');cx.fillStyle='#282828';cx.fillRect(24,GROUND_Y+10,32,4);cx.fillStyle='#10A010';cx.fillRect(24,GROUND_Y+10,32*(doneSteps/totalSteps),4);txt(fw+'/'+tw,59,GROUND_Y+9,'#E0E0E0')}
  if(tp>0){txt('PIT',90,GROUND_Y+9,'#A0A0A0');cx.fillStyle='#282828';cx.fillRect(110,GROUND_Y+10,32,4);cx.fillStyle='#D8B040';cx.fillRect(110,GROUND_Y+10,32*(fp/tp),4);txt(fp+'/'+tp,145,GROUND_Y+9,'#E0E0E0')}
  if(npcs.length>0){const nr=npcs.filter(n=>n.state==='rescued').length;
    cx.fillStyle=nr===npcs.length?'#40E040':'#C0B0A0';cx.fillRect(163,GROUND_Y+9,4,3);cx.fillRect(162,GROUND_Y+12,6,4);
    txt(nr+'/'+npcs.length,170,GROUND_Y+9,nr===npcs.length?'#40E040':'#E0E0E0')}
  if(comboMult>1){const cx2=172,cy2=GROUND_Y+9;const pulse=Math.sin(frame*0.2)*1;
    const cc=comboMult>=5?'#F878F8':comboMult>=3?'#F8A800':'#F8D800';
    txt16('x'+comboMult+'!',cx2+Math.round(pulse),cy2,cc)}
  // Arrow pointing to a trapped condòmino when the player is far away
  const trapped=npcs.find(n=>n.state==='trapped');
  if(trapped&&frame%40<25){const dx=trapped.x-P.x,dy=(trapped.y+8)-(P.y+P.h/2);
    if(Math.abs(dx)>50||Math.abs(dy)>40){
      const ax=Math.max(10,Math.min(W-14,P.x+P.w/2+(dx>0?18:-18))),ay=Math.max(20,Math.min(GROUND_Y-10,P.y+(dy>0?14:-18)));
      cx.fillStyle='#40E040';
      if(Math.abs(dy)>Math.abs(dx)){const up=dy<0;cx.fillRect(ax-1,ay+ (up?3:0),4,3);cx.fillRect(ax,ay+(up?0:4),2,3);cx.fillRect(ax-2,ay+(up?2:2),6,2)}
      else{const rt=dx>0;cx.fillRect(ax+(rt?0:3),ay-1,3,4);cx.fillRect(ax+(rt?4:-2),ay,3,2)}
      txt('SOS',ax-6,ay+7,'#40E040')}}
  if(P.actT<=0&&P.stun<=0){let hint=null;const pcx2=P.x+P.w/2,pcy=P.y+P.h/2;
    for(const w of wins)if(winActionable(w)&&Math.abs(pcx2-(w.x+w.w/2))<30&&Math.abs(pcy-(w.y+w.h/2))<34){
      const lab=w.state==='broken'?'INFISSO':w.state==='framed'?'VETRO':'PERSIANA';hint=isMobile?'[B]'+lab:'[X]'+lab;break}
    if(!hint)for(const p of paints)if(p.state==='damaged'&&Math.abs(pcx2-(p.x+p.w/2))<36&&Math.abs((P.y+P.h)-(p.y+p.h/2))<24){hint=isMobile?'[B]DIPINGI':'[X]DIPINGI';break}
    // fix: rescue hint now matches the real NPC state ('trapped') and geometry
    if(!hint)for(const nc of npcs)if(nc.state==='trapped'&&Math.abs(pcx2-(nc.x+6))<22&&Math.abs(pcy-(nc.y+8))<30){hint=isMobile?'[B]SALVA':'[X]SALVA';break}
    if(!hint&&hammerCount>0){hint=isMobile?'[B]LANCIA':'[X]LANCIA'}
    if(hint&&frame%50<35){cx.fillStyle='rgba(0,0,0,0.85)';cx.fillRect(P.x-8,P.y-18,hint.length*5+6,12);txt(hint,P.x-6,P.y-16,'#F8D800')}}
  if(blockMsgT>0&&blockMsg){const bAlpha=Math.min(1,blockMsgT/15);cx.globalAlpha=bAlpha;
    const bw=blockMsg.length*6+16,bx=W/2-bw/2,by=136;
    cx.fillStyle='#000';cx.fillRect(bx-1,by-1,bw+2,20);
    const bgc=blockMsg.includes('FINANZA')||blockMsg.includes('SEQUESTRO')?'rgba(180,30,10,0.95)':'rgba(160,80,20,0.9)';
    cx.fillStyle=bgc;cx.fillRect(bx,by,bw,18);
    cx.fillStyle='rgba(255,255,255,0.15)';cx.fillRect(bx,by,bw,1);
    txt16(blockMsg,bx+8,by+4,'#FFF');cx.globalAlpha=1}}

function drawTouchUI(){if(!isMobile)return;cx.fillStyle='#0C1020';cx.fillRect(0,TOUCH_Y-4,W,H-TOUCH_Y+4);cx.fillStyle='#182040';cx.fillRect(0,TOUCH_Y-4,W,1);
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

