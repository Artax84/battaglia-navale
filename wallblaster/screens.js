// ============================================================
// SCHERMATE — titolo, scelta del personaggio, inizio livello, vittoria, sconfitta, pausa
// ============================================================
const NIGHT='#201838',INKC='#140c1c';
function frameBox(x,y,w,h,c='#403458',hi='#f8c028'){B2(x-2,y-2,w+4,h+4,INKC);B2(x-1,y-1,w+2,h+2,hi);B2(x,y,w,h,INKC);B2(x+1,y+1,w-2,h-2,c);B2(x+1,y+1,w-2,1,'rgba(255,255,255,.22)');B2(x+1,y+h-2,w-2,1,'rgba(0,0,0,.35)')}
function bigHero(i,x,y,s,anim='idle',f=0,flip){const A=HERO[i][anim];blitS(A[Math.floor(f)%A.length],x,y,flip,s)}
const blinkOn=()=>frame%50<34;
const press=(a,b)=>isMobile?a:b;

// ---------- INSEGNA: lettere di mattoni in rilievo ----------
const LOGO={};
function logoWord(s,z,top,mid,low){const k=s+z;if(LOGO[k])return LOGO[k];const q=z*2,n=s.length*6-1,c=mk(n*q+q+4,7*q+q+4),g=c.g,on=(i,r)=>{const a=s[Math.floor(i/6)],m=GL[a];return i>=0&&r>=0&&r<7&&i%6<5&&m&&(m[i%6]>>r&1)},each=f=>{for(let r=0;r<7;r++)for(let i=0;i<n;i++)if(on(i,r))f(i*q+2,r*q+2,i,r)};
  each((x,y)=>R(g,x-2,y-2,q+4,q+4,INKC));for(let d=q;d>0;d--)each((x,y)=>R(g,x+d-1,y+d-1,q+2,q+2,d>q-2?INKC:'#5c2018'));
  each((x,y,i,r)=>{const A=hex2(r<3?top:mid),B=hex2(r<3?mid:low),t=(r<3?r:r-3)/3.5;for(let j=0;j<q;j+=2)R(g,x,y+j,q,2,rgb(A.map((v,h)=>v+(B[h]-v)*Math.min(1,t+j/q/3.5))));
    R(g,x,y+q-1,q,1,'rgba(90,20,10,.45)');R(g,x+((r&1)?q/2:q-1),y,1,q,'rgba(90,20,10,.35)');
    if(!on(i,r-1))R(g,x,y,q,2,'rgba(255,255,255,.75)');if(!on(i-1,r))R(g,x,y,1.5,q,'rgba(255,255,255,.45)');if(!on(i,r+1))R(g,x,y+q-2,q,2,'rgba(70,10,10,.5)')});
  return LOGO[k]=c}
function drawLogo(y){for(const[s,z,Y,c]of[['WALL',4,0,['#fff0a0','#f87830','#c02818']],['BLASTER',4,31,['#fff8c0','#f8c028','#d06810']]]){const l=logoWord(s,z,...c),w=l.width/2,x=Math.round((W-w)/2),sw=(frame*3)%700-60;cx.drawImage(l,x,y+Y,w,l.height/2);
    if(sw<W+20){cx.save();cx.beginPath();cx.moveTo(sw,y+Y);cx.lineTo(sw+9,y+Y);cx.lineTo(sw-5,y+Y+30);cx.lineTo(sw-14,y+Y+30);cx.clip();cx.filter='brightness(1.7)';cx.drawImage(l,x,y+Y,w,l.height/2);cx.restore()}}}

// ---------- TITOLO: il palazzo prima e dopo, con la squadra davanti ----------
let titleUid=-1;
function titleScene(){if(titleUid===facUid)return;const l=curLvl;curLvl=3;buildLevel();curLvl=l;titleUid=facUid;
  for(const w of wins)w.state=w.x+w.w/2<W/2-20?'shuttered':w.x<W/2+10?'glazed':'broken';for(const p of paints)if(p.x+p.w/2<W/2-10)p.state='painted';npcs=npcs.slice(0,1);if(npcs[0]){npcs[0].x=PX+PW-30;npcs[0].y=floorY(2)-FH+12;npcs[0].fl=2}}
function drawTitle(){titleScene();drawSky();drawPalazzo();drawScafs();drawNPCs();
  const g=cx.createLinearGradient(0,0,0,GROUND_Y);g.addColorStop(0,'rgba(60,20,110,.62)');g.addColorStop(.35,'rgba(200,70,60,.26)');g.addColorStop(1,'rgba(255,150,50,.10)');cx.fillStyle=g;cx.fillRect(0,0,W,GROUND_Y);
  [[2,22,1.2,0],[3,154,1.2,1],[4,181,1.2,1],[1,62,1.5,0],[5,131,1.5,1],[0,97,1.75,0]].forEach(([c,x,z,fl],i)=>{const k=(frame/60+i*1.7)%9,jump=k<.5?Math.sin(k*2*Math.PI)*9:0,y=GROUND_Y+(z>1.3?7:3);cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(x,y,7*z,1.6*z,0,0,7);cx.fill();bigHero(c,x,y+1-Math.max(0,jump),z,jump>0?'jump':c===0?'act:hammer':'idle',c===0?frame/12:frame/14+i,fl)});
  B2(0,GROUND_Y+8,W,H,NIGHT);B2(0,GROUND_Y+8,W,1,INKC);for(let x=-frame*.4%16-16;x<W;x+=16){cx.fillStyle='#f8c028';cx.beginPath();cx.moveTo(x,GROUND_Y+16);cx.lineTo(x+7,GROUND_Y+9);cx.lineTo(x+15,GROUND_Y+9);cx.lineTo(x+8,GROUND_Y+16);cx.fill()}B2(0,GROUND_Y+16,W,1,INKC);
  {const q=cx.createLinearGradient(0,0,0,96);q.addColorStop(0,'rgba(24,8,56,.62)');q.addColorStop(1,'rgba(24,8,56,0)');cx.fillStyle=q;cx.fillRect(0,0,W,96);
    cx.save();cx.beginPath();cx.rect(0,0,W,100);cx.clip();cx.globalCompositeOperation='lighter';for(let i=0;i<14;i++){const a=i/14*Math.PI*2+frame*.004;cx.fillStyle=`rgba(255,200,110,${i&1?.1:.16})`;cx.beginPath();cx.moveTo(W/2,38);cx.lineTo(W/2+Math.cos(a)*220,38+Math.sin(a)*220);cx.lineTo(W/2+Math.cos(a+.2)*220,38+Math.sin(a+.2)*220);cx.fill()}cx.restore()}
  drawLogo(4+Math.sin(frame*.03)*1.5);
  {const y=73;cx.fillStyle=INKC;cx.beginPath();cx.moveTo(30,y-1);cx.lineTo(W-30,y-1);cx.lineTo(W-24,y+6);cx.lineTo(W-30,y+13);cx.lineTo(30,y+13);cx.lineTo(36,y+6);cx.fill();B2(37,y,W-74,12,'#c02818');B2(37,y,W-74,2,'#f06848');B2(37,y+10,W-74,2,'#801810');ptxt('SALVA IL PALAZZO!',W/2,y+3,'#fff8c0',{al:'c'})}
  {const on=blinkOn();B2(W/2-62,GROUND_Y+20,124,17,INKC);B2(W/2-61,GROUND_Y+21,122,15,on?'#f8c028':'#806018');B2(W/2-60,GROUND_Y+22,120,13,'#2c2448');ptxt(press('TOCCA PER INIZIARE','PREMI INVIO'),W/2,GROUND_Y+25,on?'#fff':'#a89cc0',{al:'c'})}
  ptxt('RECORD '+String(hiScore).padStart(6,'0'),W/2,GROUND_Y+40,'#f8c028',{al:'c'});
  ptxt('ARTAX 2026',6,H-14,'#8878a8');ptxt('CRT '+(crtOn?'SÌ':'NO'),W-6,H-14,crtOn?'#58f070':'#8878a8',{al:'r'})}

// ---------- NUOVA PARTITA: si chiede conferma, perché cancella i progressi ----------
let askNew=false;const NEW_BTN={x:94,y:223,w:102,h:14},ASK_Y={x:22,y:196,w:156},ASK_N={x:22,y:222,w:156};
const canRestart=()=>!net.on&&Object.keys(save.done).length+Object.keys(save.boss).length+save.coins>0;
function newGame(){askNew=false;for(const k in save)delete save[k];Object.assign(save,{done:{},hard:{},up:{},boss:{},trov:{},fac:{},coins:0,v:2});writeSave();known=openList();mapSeen=null;AU.pwup()}
function askNewGame(){if(canRestart()){askNew=true;AU.sel()}}
function updateAskNew(){if(jp.KeyS)newGame();else if(jp.KeyN||jp.Escape||jp.Enter||jp.Space){askNew=false;AU.sel()}}
function clickAskNew(x,y){if(hitRect(x,y,ASK_Y.x,ASK_Y.y-3,ASK_Y.w,24))newGame();else if(hitRect(x,y,ASK_N.x,ASK_N.y-3,ASK_N.w,24)){askNew=false;AU.sel()}}
function drawAskNew(){B2(0,0,W,H,'rgba(10,6,20,.78)');frameBox(12,112,W-24,138,'#403458');ptxt('RICOMINCI DA ZERO?',W/2,122,'#f8d048',{al:'c'});['STELLE, MONETE E ATTREZZI','VANNO PERSI PER SEMPRE.','IL RECORD RESTA.'].forEach((s,i)=>ptxt(s,W/2,142+i*13,i<2?'#fff':'#b8e0f0',{al:'c'}));
  button(press('SÌ, NUOVA PARTITA','S: SÌ, NUOVA PARTITA'),ASK_Y.x,ASK_Y.y,ASK_Y.w,'#b83020');button(press('NO, TORNA INDIETRO','N: NO, TORNA INDIETRO'),ASK_N.x,ASK_N.y,ASK_N.w,'#187048')}

// ---------- SCELTA DEL PERSONAGGIO ----------
const TALENT=['PITTURA X2','INFISSI X2','RESISTE 3S','PUNTI X1.5','SEI VITE','VELOCE'];
function drawSelect(){B2(0,0,W,H,NIGHT);for(let y=0;y<H;y+=16)for(let x=(y/16&1)*8;x<W;x+=16){B2(x,y,15,7,'#261d42');B2(x,y,15,1,'#2e2450')}
  B2(0,0,W,19,INKC);B2(0,0,W,18,'#403458');B2(0,0,W,1,'#786898');B2(0,17,W,1,'#f8c028');ptxt('CHI LAVORA OGGI?',W/2,5,'#f8d048',{al:'c'});
  const two2=coop&&(!isMobile||net.on);
  {const i=selChar,ch=CHARS[i],nm=cName(i);frameBox(5,22,W-10,74,'#2c2448','#f8c028');B2(8,25,72,68,'#54467c');for(let y=25;y<80;y+=8)B2(8,y,72,1,'rgba(0,0,0,.12)');B2(8,80,72,13,'#c89858');B2(8,80,72,1,'#f0d090');B2(8,92,72,1,'#8c6434');
    cx.fillStyle='rgba(255,240,170,.22)';cx.beginPath();cx.moveTo(34,25);cx.lineTo(54,25);cx.lineTo(74,88);cx.lineTo(14,88);cx.fill();cx.fillStyle='rgba(0,0,0,.35)';cx.beginPath();cx.ellipse(two2?36:44,88,15,3,0,0,7);cx.fill();
    if(two2){bigHero(sel2,64,89,1.3,'idle',frame/16);B2(58,28,14,10,INKC);ptxt('G2',60,29,'#58b8ff',{sh:null})}
    bigHero(i,two2?36:44,89,2.1,'run',frame/6);ptxt(nm,86,28,'#fff',{z:nm.length>9?1:2});
    const bar=(l,v,y)=>{ptxt(l,86,y,'#a89cc0');for(let k=0;k<4;k++){B2(110+k*13,y-1,12,8,INKC);if(k<v){B2(111+k*13,y,10,6,'#f8a020');B2(111+k*13,y,10,2,'#ffe080')}}};bar('VEL',ch.spd,48);bar('SAL',ch.jmp,60);
    B2(84,73,W-94,1,'#584878');ptxt(TALENT[i],86,79,'#78e8f8')}
  CHARS.forEach((ch,i)=>{const b=selBox(i),a=i===selChar,c=two2&&i===sel2,on=a||c,hi=a?'#f8c028':c?'#58b8ff':'#584878';
    B2(b.x-1,b.y-1,b.w+2,b.h+2,INKC);B2(b.x,b.y,b.w,b.h,hi);B2(b.x+1,b.y+1,b.w-2,b.h-2,INKC);B2(b.x+2,b.y+2,b.w-4,b.h-4,on?'#54467c':'#342a50');
    B2(b.x+4,b.y+4,24,b.h-8,on?'#7868a8':'#403660');B2(b.x+4,b.y+b.h-10,24,6,on?'#c89858':'#5c4c60');
    if(!on)cx.globalAlpha=.72;bigHero(i,b.x+16,b.y+b.h-5,.95,on?'run':'idle',on?frame/6:frame/16+i);cx.globalAlpha=1;
    ptxt(cName(i),b.x+32,b.y+7,on?'#fff':'#c8bcd8');ptxt(TALENT[i],b.x+32,b.y+21,on?'#78e8f8':'#7888a8');
    if(two2&&on){B2(b.x+3,b.y+3,14,10,INKC);ptxt(a?'G1':'G2',b.x+5,b.y+4,hi,{sh:null})}});
  ptxt('DIFFICOLTÀ',4,232,'#a89cc0');if(canRestart()){const b=NEW_BTN;B2(b.x-1,b.y-1,b.w+2,b.h+2,INKC);B2(b.x,b.y,b.w,b.h,'#884028');B2(b.x,b.y,b.w,1.5,'rgba(255,255,255,.35)');ptxt(press('NUOVA PARTITA','R: NUOVA PARTITA'),b.x+b.w/2,b.y+4,'#fff',{al:'c'})}
  for(let d=0;d<3;d++){const x=4+d*66,on=d===selDiff;B2(x-1,241,64,18,INKC);B2(x,242,62,16,on?['#308838','#c87818','#b83020'][d]:'#342a50');if(on){B2(x,242,62,2,'rgba(255,255,255,.4)');B2(x,256,62,2,'rgba(0,0,0,.3)')}ptxt(DIFF[d].name,x+31,247,on?'#fff':'#8878a8',{al:'c'})}
  const btn=(x,w,t,c,y=266,h=14)=>{B2(x-1,y-1,w+2,h+2,INKC);B2(x,y,w,h,c);B2(x,y,w,1.5,'rgba(255,255,255,.35)');ptxt(t,x+w/2,y+(h-7)/2,'#fff',{al:'c'})};
  if(net.on)btn(20,160,'ONLINE - TU SEI '+(net.guest?'G2':'G1'),'#287048');else if(isMobile)btn(W/2-42,84,'RINOMINA','#405898');else{btn(4,94,'N: RINOMINA','#405898');btn(102,94,coop?'2: IN DUE':'2: DA SOLO',coop?'#c05020':'#405898')}
  if(frame%40<26)B2(W/2-37,283,74,22,'#f8c028');btn(W/2-34,68,net.guest?'ESCI':'GIOCA!','#288840',286,16);if(ONLINE&&!net.on)btn(140,56,press('ONLINE','O:ONLINE'),'#205880',286,16);
  frameBox(6,310,W-12,43,'#2c2448','#584878');const nx=nextOf(PATH);ptxt(!nx?'TUTTO FATTO: SI APRE LA MAPPA':nx==='f1'?'SI COMINCIA DAL PIANO TERRA':'RIPRENDI: '+stepName(nx),W/2,341,'#58f070',{al:'c'});
  if(coop&&!isMobile&&!net.on){ptxt('G1 FRECCE, SPAZIO, X',W/2,315,'#ffb030',{al:'c'});ptxt('G2 WASD, F SALTA, G AGISCE',W/2,328,'#58b8ff',{al:'c'})}
  else{ptxt(CHARS[selChar].type,W/2,315,'#78e8f8',{al:'c'});ptxt(DIFF[selDiff].desc,W/2,328,'#e8dcc8',{al:'c'})}
  if(askNew)drawAskNew()}

// ---------- INIZIO DI UN PROSPETTO ----------
const VIA=['BONIFICA IL PIANO TERRA','SALVA I CONDÒMINI!','ATTENTO AI VIGILI!','ARRIVA LA FINANZA!','IL SOTTOTETTO SEGRETO!'];
function drawIntro(){const a=Math.min(1,introTimer/20),s=Math.max(0,14-introTimer)*14;cx.globalAlpha=a;cx.fillStyle='rgba(20,12,40,.62)';cx.fillRect(0,0,W,H);cx.globalAlpha=1;
  B2(0,38,W,48,INKC);B2(0,40,W,44,'#c84828');B2(0,40,W,2,'#f89860');B2(0,82,W,2,'#802818');for(let x=0;x<W;x+=16)B2(x,62,1,20,'rgba(80,20,10,.25)');
  ptxt('FACCIATA: '+PIANI[curLvl],W/2-s,48,'#ffe0a0',{al:'c'});ptxt(LVLS[curLvl].name,W/2+s,63,'#fff',{al:'c',z:LVLS[curLvl].name.length>15?1:2});
  frameBox(12,100,W-24,140);ptxt(VIA[curLvl],W/2,109,'#78e8f8',{al:'c'});
  for(let f=4;f>=0;f--){const u=f<=maxFloor,y=124+(4-f)*16,now=f===maxFloor;if(introTimer<8+(4-f)*4)continue;B2(22,y,66,14,INKC);B2(23,y+1,64,12,u?'#d8b078':'#50485c');for(let k=0;k<3;k++){B2(28+k*20,y+3,12,8,INKC);B2(29+k*20,y+4,10,6,u?(now?'#f8d048':'#b05060'):'#302838')}if(now&&blinkOn())ptxt('>',14,y+4,'#f8d048')}
  bigHero(selChar,130,190,2.1,'run',introTimer/6);if(two())bigHero(P2.ci,164,190,2.1,'run',introTimer/6+3);else{ptxt(cName(selChar),W-20,126,'#fff',{al:'r'});}
  const row=(x,ic,t,sc=1)=>{icon(ic,x,212,sc);ptxt(t,x+13,214,'#fff')};row(98,ITEM.heart,'*'+lives);row(130,ITEM.hammer,'*'+hammerCount,.8);if(npcs.length)ptxt('SOS '+npcs.length,98,227,'#58f070');
  ptxt(DIFF[selDiff].name,W-20,226,['#58f070','#f8a020','#ff7050'][selDiff],{al:'r'});
  if(introTimer>40&&blinkOn())ptxt(press('TOCCA PER ENTRARE','INVIO: AL LAVORO!'),W/2,254,'#f8d048',{al:'c'})}

// ---------- SCONFITTA, VITTORIA, PAUSA ----------
function drawOver(){const ar=overReason==='arrested',ti=overReason==='time';cx.fillStyle='rgba(20,8,20,.72)';cx.fillRect(0,0,W,H);if(ar&&frame%30<15)B2(0,0,W/2,H,'rgba(220,40,20,.18)');else if(ar)B2(W/2,0,W/2,H,'rgba(40,90,240,.18)');
  frameBox(14,64,W-28,150,'#48283c','#e05038');ptxt(ar?'BECCATO!':ti?'TEMPO SCADUTO':'CADUTO!',W/2+Math.sin(frame*.4)*1.5,76,'#ff7050',{al:'c',z:2});ptxt(ar?'DALLA FINANZA':ti?'IL CANTIERE CHIUDE':'SERVE UN CEROTTO',W/2,98,'#e8dcc8',{al:'c'});
  bigHero(selChar,W/2,158,1.8,'hit',frame/10);B2(W/2-18,158,36,2,'rgba(0,0,0,.35)');
  ptxt('PUNTI '+score,W/2,170,'#fff',{al:'c'});const rec=score>=hiScore&&score>0;ptxt(rec?'NUOVO RECORD!':'RECORD '+hiScore,W/2,183,rec&&blinkOn()?'#f8d048':'#c8a8b8',{al:'c'});ptxt('COMBO MAX X'+maxCombo,W/2,196,'#c8a8b8',{al:'c'});
  if(blinkOn())ptxt(press('TOCCA PER RIPROVARE','INVIO: RIPROVA'),W/2,226,'#f8d048',{al:'c'});button(press('TORNA ALLA MAPPA','ESC: ALLA MAPPA'),W/2-55,246,110,'#884028')}
let vicUid=-1,vicT=0;
function drawVictory(){if(vicUid!==facUid){vicUid=facUid;vicT=0}vicT++;cx.fillStyle='rgba(20,12,40,.5)';cx.fillRect(0,0,W,H);const ns=facStars(),all=npcRescued===npcs.length;
  frameBox(10,44,W-20,214);ptxt('FATTO!',W/2,54,'#58f070',{al:'c',z:2});ptxt(PIANI[curLvl]+' RIPARATO',W/2,75,'#f8d048',{al:'c'});
  for(let i=0;i<3;i++)star(W/2-34+i*34,102,vicT>14+i*16&&vicT<22+i*16?16:13,i<ns&&vicT>14+i*16,selDiff===2);
  bigHero(selChar,30,150,1.7,'idle',frame/12);if(two())bigHero(P2.ci,W-30,150,1.7,'idle',frame/12+2,true);
  let y=126;const row=(a,b,ok)=>{ptxt(a,54,y,'#e8dcc8');ptxt(b,W-(two()?52:22),y,ok?'#58f070':'#f87850',{al:'r'});y+=13},W2=wins.filter(onTop),P3=paints.filter(onTop),fd=W2.filter(winDone).length,pd=P3.filter(p=>p.state==='painted').length;
  if(W2.length)row('INFISSI',fd+'/'+W2.length,fd===W2.length);row('PITTURA',pd+'/'+P3.length,pd===P3.length);if(npcs.length)row('SALVATI',npcRescued+'/'+npcs.length,all);row('TEMPO',Math.floor(Math.floor(LVLS[curLvl].time*DIFF[selDiff].timeMul)-timer)+'S',ns===3||timer>0);
  B2(20,184,W-40,1,'#786898');ptxt('PUNTI '+score,20,191,'#fff');icon(ITEM.coin[Math.floor(frame/8)%ITEM.coin.length],W-52,190);ptxt('+'+facPrize,W-20,191,'#f8d048',{al:'r'});
  B2(16,206,W-32,38,INKC);B2(17,207,W-34,36,'#187048');ptxt(curLvl===4?'IL PALAZZO RINASCE!':'BEL LAVORO!',W/2,214,'#f8f080',{al:'c'});ptxt(nextText(),W/2,229,'#fff',{al:'c'});
  if(vicT>50&&blinkOn())ptxt(press('TOCCA PER CONTINUARE','INVIO: AVANTI'),W/2,268,'#f8d048',{al:'c'})}
function drawPause(){cx.fillStyle='rgba(20,12,40,.66)';cx.fillRect(0,0,W,H);frameBox(14,122,W-28,122);ptxt('PAUSA',W/2,134,'#f8d048',{al:'c',z:2});if(blinkOn())ptxt(press('TOCCA PER RIPRENDERE','P: RIPRENDI'),W/2,162,'#fff',{al:'c'});ptxt('PUNTI '+score,W/2,184,'#e8dcc8',{al:'c'});ptxt('RECORD '+Math.max(hiScore,score),W/2,197,'#a89cc0',{al:'c'});
  button(quitText(press('TORNA ALLA MAPPA','Q: ALLA MAPPA')),W/2-55,216,110,'#884028')}

// ---------- IL PORTONE: si entra dopo la facciata, si esce dopo il boss ----------
let portT=0,portTo='androne';const PORT_L=130;
function openPorta(id){toP1();portTo=id;portT=0;curLvl=nodeOf(id).w;buildLevel();wins.forEach(w=>w.state='shuttered');paints.forEach(p=>p.state='painted');npcs=[];state='porta';AU.stop();AU.shutter()}
function updatePorta(){portT++;if(portT===52)AU.ding();if(portT>=PORT_L||(portT>12&&(jp.Enter||jp.Space||jp.KeyX)))startStep(portTo)}
function drawPorta(){drawSky();drawPalazzo();drawScafs();const t=portT,X=PX+PW/2,Y=GROUND_Y,cl=v=>Math.max(0,Math.min(1,v)),k=cl((t-14)/26),w=15*(1-k);
  // battenti che si aprono sulla luce dell'androne
  B2(X-15,Y-42,30,42,'#30180c');const g=cx.createLinearGradient(0,Y-42,0,Y);g.addColorStop(0,'#c87830');g.addColorStop(1,'#ffe8a0');cx.fillStyle=g;cx.fillRect(X-14,Y-41,28,41);for(let i=0;i<4;i++)B2(X-14+i*2,Y-4-i*4,28-i*4,2,'rgba(120,60,30,.45)');
  for(const s of[-1,1]){const x=s<0?X-15:X+15-w;if(w>1){const D=LOOK.door;B2(x,Y-42,w,42,D[0]);B2(x,Y-42,1,42,D[1]);for(const q of[4,23]){B2(x+w*.2,Y-42+q,w*.6,15,D[2]);B2(x+w*.28,Y-41+q,w*.45,13,D[3])}}}
  if(k>0){cx.fillStyle=`rgba(255,220,130,${.3*k})`;cx.beginPath();cx.moveTo(X-14,Y);cx.lineTo(X+14,Y);cx.lineTo(X+30,Y+12);cx.lineTo(X-30,Y+12);cx.fill()}
  heroes.forEach((h,i)=>{const s=i?1:-1,A=HERO[two()?h.ci:selChar];let x,y=Y+3,a=1,run=true,sc=1.1;
    {const q=cl(t/52),e=cl((t-52)/26);x=X+s*(1-q)*70+(two()?s*5:0);y=Y+3-5*e;a=1-cl((t-66)/14);sc=1.1-.15*e}
    if(a<=0)return;cx.globalAlpha=a;const L=run?A.run:A.idle;blitS(L[Math.floor(frame/(run?5:12)+i)%L.length],x,y,s>0,sc);cx.globalAlpha=1});
  B2(0,Y+22,W,40,INKC);B2(0,Y+24,W,36,'#c84828');B2(0,Y+24,W,2,'#f89860');B2(0,Y+58,W,2,'#802818');ptxt('IL PORTONE SI APRE',W/2,Y+31,'#ffe0a0',{al:'c'});ptxt(stepName(portTo),W/2,Y+45,'#fff',{al:'c'});
  // dissolvenza a cerchio sul portone
  const r=1-cl((t-88)/34);if(r<1){cx.fillStyle=INKC;cx.beginPath();cx.rect(0,0,W,H);cx.arc(X,Y-20,Math.max(.01,r*r*330),0,Math.PI*2,true);cx.fill('evenodd')}}

// ---------- LA STORIA: si vede una volta sola, prima di cominciare ----------
let storyT=0;const STORY=[[170,'UN GIORNO ARRIVA UN SIGNORE','GENTILE, PIENO DI CARTE...'],[360,'CI SIAMO FIDATI.','DA ALLORA DECIDE TUTTO LUI.'],[560,'POI SPARISCE. IL PONTEGGIO NO.','I CONDÒMINI RESTANO CHIUSI.'],[790,'NESSUNO VERRÀ A FINIRE.','TRANNE VOI.']];
function openStory(){toP1();save.storia=1;writeSave();curLvl=3;buildLevel();npcs=[];storyT=0;state='storia';AU.stop()}
function updateStory(){storyT++;if(storyT===172||storyT===210||storyT===248)AU.hammer();if(storyT===372)AU.throwH();if(storyT===430)AU.nope();if(storyT===580)AU.pwup();
  if(storyT>=STORY[3][0]||(storyT>15&&(jp.Enter||jp.Space||jp.KeyX)))openMap()}
function storyFrame(){const q=cx.createRadialGradient(W/2,150,90,W/2,150,230);q.addColorStop(0,'rgba(10,4,30,0)');q.addColorStop(1,'rgba(10,4,30,.6)');cx.fillStyle=q;cx.fillRect(0,0,W,GROUND_Y+8);
  B2(0,0,W,13,INKC);B2(0,13,W,1,'#f8c028');ptxt('LA STORIA',6,3,'#f8d048');const k=STORY.findIndex(s=>storyT<s[0]),sc=k<0?3:k;for(let i=0;i<4;i++){B2(W-40+i*9,3,7,7,'#584878');B2(W-39+i*9,4,5,5,i<=sc?'#f8c028':'#2c2448')}}
function drawStory(){const t=storyT,cl=v=>Math.max(0,Math.min(1,v)),Y=GROUND_Y+3,k=STORY.findIndex(s=>t<s[0]),sc=k<0?3:k,bad=t>240;
  for(const w of wins)w.state=bad?'broken':'shuttered';for(const p of paints)p.state=bad?'damaged':'painted';const sf=scafs,ld=lads,n=t<170?0:t<210?1:t<248?2:t<286?3:9;scafs=sf.filter(s=>s.fl<n);lads=ld.filter(l=>l.fl<n);
  drawSky();drawPalazzo();drawScafs();scafs=sf;lads=ld;
  const bub=(s,x,y,c)=>{const l=s.split('\n'),w=Math.max(...l.map(a=>a.length))*6+8,h=l.length*10+5,X=Math.max(w/2+4,Math.min(W-w/2-4,x));B2(X-w/2-1,y-1,w+2,h+2,INKC);B2(X-w/2,y,w,h,'#fff8e8');B2(x-2,y+h,4,4,'#fff8e8');l.forEach((a,i)=>ptxt(a,X,y+4+i*10,c||'#302038',{al:'c',sh:null}))};
  // condòmini: prima salutano fiduciosi, poi restano dietro le sbarre
  if(t<372)for(let i=0;i<4;i++){const x=34+i*22;blit(NPCS[i].wave[Math.floor(frame/9+i)%4],x,Y)}
  else for(let i=0;i<3;i++){const x=[PX+24,PX+PW/2,PX+PW-24][i],y=floorY(1+(i&1))-1,p=cl((t-395-i*12)/14);if(p<=0)continue;blit(NPCS[i].wave[Math.floor(frame/9+i)%4],x,y);for(let j=-2;j<=2;j++){B2(x+j*5-1,y-29,2,29*p,'#282830');B2(x+j*5-1,y-29,1,29*p,'#a0a8b8')}if(sc===2&&(frame+i*30)%90<55)bub('AIUTO!',x,y-48,'#c83020')}
  // l'impresa: arriva senza che nessuno l'abbia chiamata, decide da sola, scappa
  const S=BSPR.b_general,gone=t>372,x=gone?150+(t-372)*2.6:Math.max(150,240-t*1.1),run=gone||x>150;
  if(x<250){const s=1.35;blitS(run?S.run[Math.floor(frame/(gone?3:6))%8]:S.wave[Math.floor(frame/9)%4],x,Y,!gone,s);const q=x+(gone?-13:13);B2(q-8,Y-17,16,12,'#38201c');B2(q-7,Y-16,14,10,'#844030');B2(q-7,Y-16,14,2,'#c07050');if(gone)for(let i=1;i<7;i++)if((frame+i)%3)B2(q-i*11,Y-14-(i*7%9),6,3,'#58b868')}
  if(t>85&&t<170)bub('PENSO A\nTUTTO IO',150,Y-74);else if(t>=180&&t<350)bub('È SOLO UNA\nFORMALITÀ',148,Y-74);else if(t>=372&&t<415)bub('TORNO SUBITO!',Math.min(150,x),Y-64);
  if(sc===3)heroes.forEach((h,i)=>{const X=Math.min(W/2+(two()?i*26-13:0),-14-i*24+(t-560)*1.3),st=X<W/2+(two()?i*26-13:0),A=HERO[two()?h.ci:selChar];blitS(st?A.run[Math.floor(frame/5)%8]:A['act:hammer'][Math.floor(frame/10)%4],X,Y,false,1.35)});
  if(bad){cx.fillStyle=`rgba(40,20,70,${.38*cl((t-372)/40)*(1-.6*cl((t-600)/50))})`;cx.fillRect(0,0,W,GROUND_Y+8)}
  B2(0,Y+13,W,H,NIGHT);B2(0,Y+13,W,1,INKC);B2(0,Y+14,W,2,'#f8c028');const a=STORY[sc],f=t-(sc?STORY[sc-1][0]:0);ptxt(a[1].slice(0,Math.floor(f/1.5)),W/2-a[1].length*3,Y+25,'#fff');ptxt(a[2].slice(0,Math.max(0,Math.floor(f/1.5)-a[1].length)),W/2-a[2].length*3,Y+39,sc===3?'#f8d048':'#fff');
  if(blinkOn())ptxt(press('TOCCA PER SALTARE','INVIO: SALTA'),W-5,H-11,'#8878a8',{al:'r'})}
