function drawTitle(){
  cx.fillStyle='#0C1028';cx.fillRect(0,0,W,60);
  cx.fillStyle='#101838';cx.fillRect(0,20,W,40);
  const stars=[[15,8],[45,14],[80,6],[120,18],[160,10],[185,22],[30,28],[100,32],[140,4],[170,30]];
  stars.forEach(([sx,sy],i)=>{const br=Math.sin(frame*0.05+i*1.1)*0.4+0.6;
    cx.fillStyle='rgba(255,255,240,'+br+')';cx.fillRect(sx,sy,1,1);
    if(br>0.8){cx.fillStyle='rgba(255,255,240,0.2)';cx.fillRect(sx-1,sy,3,1);cx.fillRect(sx,sy-1,1,3)}});
  cx.fillStyle='#F8E878';cx.fillRect(162,8,8,8);cx.fillStyle='#E8D868';cx.fillRect(163,9,6,6);
  cx.fillStyle='#0C1028';cx.fillRect(165,8,5,5);
  cx.fillStyle='rgba(248,232,120,0.04)';cx.beginPath();cx.arc(166,12,16,0,Math.PI*2);cx.fill();
  cx.fillStyle='#181828';cx.fillRect(PX-2,42,PW+4,GROUND_Y-42);
  cx.fillStyle='#101020';cx.fillRect(PX,44,PW,GROUND_Y-44);
  cx.fillStyle='#181828';cx.fillRect(PX-6,40,PW+12,4);
  const litWins=[[PX+10,70],[PX+50,70],[PX+90,70],[PX+130,70],
    [PX+10,126],[PX+50,126],[PX+90,126],[PX+130,126],
    [PX+10,182],[PX+50,182],[PX+90,182],[PX+130,182]];
  litWins.forEach(([wx,wy],i)=>{const lit=Math.sin(frame*0.02+i*2.3)>-0.3;
    if(lit){cx.fillStyle='rgba(248,200,80,'+(0.15+Math.sin(frame*0.03+i)*0.05)+')';cx.fillRect(wx,wy,26,22);
      cx.fillStyle='rgba(248,200,80,0.08)';cx.fillRect(wx-2,wy+22,30,8)}
    else{cx.fillStyle='rgba(30,30,50,0.5)';cx.fillRect(wx,wy,26,22)}});
  cx.fillStyle='rgba(248,200,80,0.06)';cx.fillRect(PX+PW/2-20,GROUND_Y-44,40,44);
  cx.fillStyle='#282838';cx.fillRect(0,GROUND_Y,W,3);cx.fillStyle='#181828';cx.fillRect(0,GROUND_Y+3,W,H-GROUND_Y-3);
  [PX-12,PX+PW+8].forEach(lx=>{cx.fillStyle='#383840';cx.fillRect(lx+1,GROUND_Y-22,2,26);
    cx.fillStyle='#F8E880';cx.fillRect(lx,GROUND_Y-24,4,3);
    cx.fillStyle='rgba(248,232,128,0.06)';cx.beginPath();cx.arc(lx+2,GROUND_Y-20,12,0,Math.PI*2);cx.fill()});
  // Arcade marquee logo: big letters with animated raster gradient fill
  const ty=8+Math.sin(frame*.025)*2;
  txt('WALL',29,ty+1,'#100804',2);txt('BLASTER',49,ty+19,'#100804',2);
  const rasterPhase=Math.floor(frame*0.15)%4;
  const rasterCols=[['#FF6040','#E85020','#C03810','#E85020'],['#FFD040','#E8B020','#D09010','#E8B020']];
  cx.save();
  cx.font='bold 16px monospace';cx.textBaseline='top';
  for(let band=0;band<4;band++){
    cx.fillStyle=rasterCols[0][(band+rasterPhase)%4];
    cx.beginPath();cx.rect(0,ty+band*4,W,4);cx.clip();
    cx.fillText('WALL',28,ty);
    cx.restore();cx.save();cx.font='bold 16px monospace';cx.textBaseline='top';}
  cx.restore();cx.save();cx.font='bold 16px monospace';cx.textBaseline='top';
  for(let band=0;band<4;band++){
    cx.fillStyle=rasterCols[1][(band+rasterPhase)%4];
    cx.beginPath();cx.rect(0,ty+18+band*4,W,4);cx.clip();
    cx.fillText('BLASTER',48,ty+18);
    cx.restore();cx.save();cx.font='bold 16px monospace';cx.textBaseline='top';}
  cx.restore();
  cx.fillStyle='#808080';cx.fillRect(20,ty+4,3,10);cx.fillStyle='#606060';cx.fillRect(16,ty+2,8,5);
  txt('"Ristruttura il palazzo..."',10,ty+40,'#8890A0');
  txt('"...prima che ti beccano!"',12,ty+50,'#8890A0');
  const px=((frame*0.5)%240)-20;
  cx.fillStyle='#505860';cx.fillRect(px+3,GROUND_Y-18,6,3);cx.fillRect(px+1,GROUND_Y-18+(frame%8<4?-2:1),4,2);
  // HI-SCORE strip (arcade)
  if(hiScore>0)txt16('HI-SCORE '+String(hiScore).padStart(6,'0'),W/2-42,ty+62,'#F8D800','#403000');
  if(frame%50<32){const pt=isMobile?'TOCCA PER INIZIARE':'INSERT COIN — INVIO';
    const pw2=pt.length*5+12,px2=W/2-pw2/2;
    cx.fillStyle='rgba(216,144,32,0.15)';cx.fillRect(px2,GROUND_Y+14,pw2,14);
    txt16(pt,px2+6,GROUND_Y+17,'#D89020','#382000')}
  txt('© Artax 2026',52,GROUND_Y+36,'#404858');
  txt('v3.0',4,GROUND_Y+36,'#303848');
  // CRT toggle (clickable, or key C)
  txt('CRT:'+(crtOn?'ON':'OFF'),W-46,H-20,crtOn?'#40C040':'#606060');
}

function drawSelect(){
  cx.fillStyle='#D8D0C0';cx.fillRect(0,0,W,H);
  cx.fillStyle='#E8E0D0';cx.fillRect(0,0,W,H/2);
  cx.fillStyle='#304880';cx.fillRect(0,0,W,18);cx.fillStyle='#3858A0';cx.fillRect(0,0,W,1);
  cx.fillStyle='rgba(0,0,0,0.3)';cx.fillRect(0,17,W,1);
  cx.fillStyle='#C0C0C0';cx.fillRect(10,6,3,7);cx.fillStyle='#A0A0A0';cx.fillRect(7,4,8,4);
  txt16('SCEGLI OPERAIO',22,5,'#FFF','#182848');
  CHARS.forEach((ch,i)=>{const b=selBox(i);const sel=i===selChar;
    cx.fillStyle='rgba(0,0,0,0.08)';cx.fillRect(b.x+2,b.y+2,b.w,b.h);
    cx.fillStyle=sel?'#F8F0E0':'#F0E8D8';cx.fillRect(b.x,b.y,b.w,b.h);
    cx.fillStyle=ch.col;cx.fillRect(b.x,b.y,b.w,2);
    if(sel){cx.fillStyle='#D89020';cx.fillRect(b.x,b.y,b.w,2);cx.fillRect(b.x,b.y+b.h-2,b.w,2);cx.fillRect(b.x,b.y,2,b.h);cx.fillRect(b.x+b.w-2,b.y,2,b.h);
      cx.fillStyle='rgba(216,144,32,0.08)';cx.fillRect(b.x+2,b.y+2,b.w-4,b.h-4)}
    drawCharPreview(i,b.x+76,b.y+8,sel);
    txt(cName(i),b.x+3,b.y+4,sel?'#302010':'#706050');
    cx.fillStyle=ch.col;cx.fillRect(b.x+3,b.y+16,4,4);
    txt(ch.type,b.x+9,b.y+15,sel?ch.col:'#909080');
    const bar=(l,v,y2)=>{txt(l,b.x+3,y2,'#808070');
      for(let s2=0;s2<4;s2++){const filled=s2<v;
        cx.fillStyle=filled?(sel?'#D89020':'#C0A050'):'#D0C8B8';cx.fillRect(b.x+28+s2*10,y2+1,8,5);
        if(filled){cx.fillStyle=sel?'#E8A830':'#D0B060';cx.fillRect(b.x+28+s2*10,y2+1,8,1)}}};
    bar('VEL',ch.spd,b.y+28);bar('SAL',ch.jmp,b.y+38);
    txt(ch.spec.split(' ')[0],b.x+3,b.y+50,sel?'#2080A0':'#A0A090')});
  cx.fillStyle='rgba(0,0,0,0.05)';cx.fillRect(0,228,W,34);
  txt('DIFFICOLTA:',4,232,'#505040');
  for(let d=0;d<3;d++){const dx2=4+d*66,dy2=242,sel=d===selDiff;
    cx.fillStyle='rgba(0,0,0,0.06)';cx.fillRect(dx2+1,dy2+1,62,16);
    cx.fillStyle=sel?DIFF[d].col:'#C0B8A8';cx.fillRect(dx2,dy2,62,16);
    if(sel){cx.fillStyle='rgba(255,255,255,0.2)';cx.fillRect(dx2,dy2,62,1);
      cx.fillStyle='rgba(0,0,0,0.15)';cx.fillRect(dx2,dy2+15,62,1)}
    txt16(DIFF[d].name,dx2+3,dy2+4,sel?'#FFF':'#808070',sel?'#000':'#C0B8A8')}
  const btn=(x,w,t,c,on)=>{cx.fillStyle=c;cx.fillRect(x,266,w,14);cx.fillStyle='rgba(255,255,255,0.18)';cx.fillRect(x,266,w,1);txt16(t,x+w/2-t.length*2.42,269,on?'#FFF':'#C0D0F0','#203060')};
  if(net.on)btn(20,160,'ONLINE - TU SEI '+(net.guest?'G2':'G1'),'#287048',1);else if(isMobile)btn(W/2-42,84,'RINOMINA','#4060A0');else{btn(4,94,'N: RINOMINA','#4060A0');btn(102,94,coop?'2: IN DUE':'2: DA SOLO',coop?'#C05020':'#4060A0',coop)}
  if(coop&&(!isMobile||net.on)){const tag=(i,t,c)=>{const b=selBox(i);cx.fillStyle=c;for(const q of[[0,0,b.w,2],[0,b.h-2,b.w,2],[0,0,2,b.h],[b.w-2,0,2,b.h]])cx.fillRect(b.x+q[0],b.y+q[1],q[2],q[3]);cx.fillRect(b.x+b.w-18,b.y+b.h-13,16,11);ptxt(t,b.x+b.w-16,b.y+b.h-11,'#fff',{sh:null})};tag(selChar,'G1','#C07010');tag(sel2,'G2','#2070C0')}
  cx.fillStyle='rgba(0,0,0,0.08)';cx.fillRect(W/2-33,287,68,16);
  cx.fillStyle='#40A020';cx.fillRect(W/2-34,286,68,16);cx.fillStyle='rgba(255,255,255,0.18)';cx.fillRect(W/2-34,286,68,1);
  if(frame%40<25){cx.fillStyle='rgba(255,255,255,0.06)';cx.fillRect(W/2-34,286,68,16)}
  txt16(net.guest?'ESCI':'GIOCA!',net.guest?W/2-11:W/2-20,289,'#FFF','#105008');
  if(ONLINE&&!net.on){cx.fillStyle='#205880';cx.fillRect(140,286,56,16);cx.fillStyle='rgba(255,255,255,0.18)';cx.fillRect(140,286,56,1);txt16(isMobile?'ONLINE':'O:ONLINE',isMobile?153:147,289,'#FFF','#102840')}
  cx.fillStyle='rgba(0,0,0,0.05)';cx.fillRect(0,304,W,H-304);
  if(coop&&!isMobile&&!net.on){txt('G1: FRECCE, SPAZIO, X',4,308,'#A05808');txt('G2: WASD, F SALTA, G AGISCE',4,320,'#1860A8')}else{txt(CHARS[selChar].spec,4,308,'#2080A0');txt(DIFF[selDiff].desc,4,320,'#808070')}
  if(!isMobile)txt('CLICK=SCEGLI N=NOME',8,H-12,'#808070');else txt('TOCCA PERSONAGGIO',30,H-12,'#A0A090')}

function drawIntro(){
  const fadeIn=Math.min(1,introTimer/30);cx.globalAlpha=fadeIn;
  cx.fillStyle='rgba(0,0,0,0.9)';cx.fillRect(0,0,W,H);
  const by2=40+Math.max(0,(20-introTimer)*2);
  cx.fillStyle='#D89020';cx.fillRect(0,by2,W,24);cx.fillStyle='#C08018';cx.fillRect(0,by2+22,W,2);
  cx.fillStyle='rgba(255,255,255,0.1)';cx.fillRect(0,by2,W,1);
  txt16('LIVELLO '+(curLvl+1),36,by2+4,'#FFF','#805010',2);
  txt16('"'+LVLS[curLvl].name+'"',28,by2+32,'#D0C0A0');
  txt16(LVLS[curLvl].desc,18,by2+48,'#60B8D8');
  const fy0=by2+68;txt('PIANI:',10,fy0,'#B0A090');
  for(let f=0;f<=4;f++){const u=f<=maxFloor;
    const reveal=introTimer>(f*6+10);if(!reveal)continue;
    const fy2=fy0+14+f*15;
    cx.fillStyle=u?'rgba(16,160,16,0.15)':'rgba(96,32,32,0.15)';cx.fillRect(8,fy2,184,13);
    cx.fillStyle=u?'#10A010':'#602020';cx.fillRect(10,fy2+2,8,8);
    if(u){cx.fillStyle='#30E030';cx.fillRect(11,fy2+3,6,6);
      cx.fillStyle='#50F050';cx.fillRect(12,fy2+4,2,2)}
    const status=u?(f===4?' SCOPERTO!':' SBLOCCATO'):' SIGILLATO';
    txt16(FNAMES[f]+status,22,fy2+2,u?'#E0E0E0':'#605050')}
  if(introTimer>20){const ch=CHARS[selChar];
    cx.fillStyle='rgba(255,255,255,0.05)';cx.fillRect(150,fy0+94,46,40);
    drawCharSprite(selChar,166,fy0+106,'idle',0,1,16);
    txt(cName(selChar),152,fy0+96,ch.col)}
  if(introTimer>30){const sy2=fy0+94;
    txt('DIFF: '+DIFF[selDiff].name,10,sy2,DIFF[selDiff].col);
    txt('MART: '+hammerCount,10,sy2+12,'#C0B090');
    txt('VITE: '+lives,10,sy2+24,'#E08080');
    if(npcs.length>0)txt('INTRAPPOLATI: '+npcs.length,10,sy2+36,'#60C0E0')}
  if(introTimer>40&&frame%50<32){const pt=isMobile?'TOCCA PER ENTRARE':'INVIO / CLICCA';
    const pw2=pt.length*5+12,px2=W/2-pw2/2;
    cx.fillStyle='rgba(200,200,200,0.1)';cx.fillRect(px2,fy0+134,pw2,14);
    txt16(pt,px2+6,fy0+137,'#C0C0C0')}
  cx.globalAlpha=1}

function drawOver(){
  cx.fillStyle='rgba(0,0,0,0.85)';cx.fillRect(0,0,W,H);
  if(overReason==='arrested'||overReason==='time'){
    const phase=frame%30;
    if(phase<15){cx.fillStyle='rgba(200,40,0,0.12)';cx.fillRect(0,0,W,3);cx.fillRect(0,0,3,H)}
    else{cx.fillStyle='rgba(0,60,200,0.12)';cx.fillRect(0,0,W,3);cx.fillRect(W-3,0,3,H)}
    const shk=Math.sin(frame*0.3)*2;
    if(overReason==='arrested'){
      txt16('BECCATO!',22+Math.round(shk),66,'#E84020','#301004',2);
      txt16('dalla Finanza!',16,90,'#D08040');
      cx.fillStyle='#888';cx.fillRect(80,108,6,4);cx.fillRect(92,108,6,4);
      cx.fillStyle='#A0A0A0';cx.fillRect(85,106,8,2);cx.fillRect(86,108,6,6)}
    else{
      txt16('TEMPO',44,66,'#E84020','#301004',2);
      txt16('SCADUTO!',28,86,'#D04020','#301004',2);
      cx.fillStyle='#E8E8E8';cx.fillRect(88,108,12,12);cx.fillStyle='#C0C0C0';cx.fillRect(89,109,10,10);
      cx.fillStyle='#D04020';cx.fillRect(93,111,1,5);cx.fillRect(93,111,4,1)}}
  else{
    txt16('CADUTO!',38,66,'#E84020','#301004',2);
    cx.fillStyle='#E8E8E8';cx.fillRect(86,106,6,8);cx.fillRect(84,108,10,4);
    cx.fillStyle='#000';cx.fillRect(86,109,2,2);cx.fillRect(90,109,2,2)}
  cx.fillStyle='#404050';cx.fillRect(20,124,W-40,1);
  txt16('PUNTI: '+score,30,132,'#D89020');
  if(score>=hiScore&&score>0)txt16('NUOVO RECORD!',30,144,'#F878F8');
  else txt('HI-SCORE: '+hiScore,30,144,'#A0A090');
  txt16('LIV.'+(curLvl+1)+' "'+LVLS[curLvl].name+'"',16,158,'#6098B0');
  txt('COMBO MAX: '+maxCombo,30,174,'#A0A090');
  drawCharSprite(selChar,W/2-6,190,'hit',frame*0.1,1,16);
  if(frame%50<32){const pt=isMobile?'TOCCA = RIPROVA':'CLICCA / INVIO';
    const pw2=pt.length*5+12,px2=W/2-pw2/2;
    cx.fillStyle='rgba(200,200,200,0.08)';cx.fillRect(px2,220,pw2,14);
    txt16(pt,px2+6,223,'#C0C0C0')}
  txt('ESC=SCALA',W/2-20,242,'#505060')}

function drawVictory(){
  cx.fillStyle='rgba(0,0,0,0.6)';cx.fillRect(0,0,W,H);
  cx.fillStyle='#C08018';cx.fillRect(0,20,W,28);cx.fillStyle='#D89020';cx.fillRect(0,22,W,24);
  cx.fillStyle='rgba(255,255,255,0.12)';cx.fillRect(0,22,W,1);
  cx.fillStyle='rgba(0,0,0,0.2)';cx.fillRect(0,46,W,2);
  txt16('COMPLETATO!',10,28,'#FFF','#805010',2);
  // Stars: time-based, capped at 2 if any condòmino was left behind
  const allSaved=npcs.length===0||npcRescued===npcs.length,ns=facStars();
  for(let s2=0;s2<3;s2++){const sx=46+s2*36,sy=54;const earned=s2<ns;const reveal=frame>s2*20+10;
    if(!reveal)continue;
    if(earned){
      cx.fillStyle='#F8D020';cx.fillRect(sx+8,sy,10,4);cx.fillRect(sx+4,sy+4,18,6);cx.fillRect(sx,sy+10,26,4);
      cx.fillRect(sx+2,sy+14,8,6);cx.fillRect(sx+16,sy+14,8,6);
      cx.fillStyle='#FFE848';cx.fillRect(sx+10,sy+1,6,3);cx.fillRect(sx+6,sy+5,14,4);
      if(frame%30<8){cx.fillStyle='rgba(255,255,255,0.4)';cx.fillRect(sx+12,sy+2,2,2)}}
    else{
      cx.fillStyle='#383028';cx.fillRect(sx+8,sy,10,4);cx.fillRect(sx+4,sy+4,18,6);cx.fillRect(sx,sy+10,26,4);
      cx.fillRect(sx+2,sy+14,8,6);cx.fillRect(sx+16,sy+14,8,6)}}
  const bob=Math.sin(frame*0.15)*2;
  drawCharSprite(selChar,14,74+Math.round(bob),'idle',frame*0.08,1,16);
  txt16(cName(selChar),6,96,CHARS[selChar].col);
  const hasNpc=npcs.length>0;const lh=12;
  cx.fillStyle='rgba(0,0,0,0.3)';cx.fillRect(4,108,192,hasNpc?96:84);cx.fillStyle='rgba(255,255,255,0.03)';cx.fillRect(4,108,192,1);
  const sy=111;
  if(wins.length){const done=wins.filter(w=>winDone(w)).length;
    txt('INFISSI',10,sy,'#A0A0A0');txt(done+'/'+wins.length,130,sy,done===wins.length?'#30E030':'#E0E0E0');
    cx.fillStyle='#282828';cx.fillRect(100,sy+1,28,5);cx.fillStyle=done===wins.length?'#30E030':'#10A010';cx.fillRect(100,sy+1,28*(done/wins.length),5)}
  const fp=paints.filter(p=>p.state==='painted').length;
  txt('PITTURA',10,sy+lh,'#A0A0A0');txt(fp+'/'+paints.length,130,sy+lh,fp===paints.length?'#30E030':'#E0E0E0');
  cx.fillStyle='#282828';cx.fillRect(100,sy+lh+1,28,5);cx.fillStyle=fp===paints.length?'#30E030':'#D8B040';cx.fillRect(100,sy+lh+1,28*(fp/paints.length),5);
  let row=2;
  if(hasNpc){
    txt('SALVATI',10,sy+lh*row,'#A0A0A0');
    txt(npcRescued+'/'+npcs.length,130,sy+lh*row,allSaved?'#40E040':'#F87840');
    if(allSaved)txt('+'+(npcs.length*300),160,sy+lh*row,'#40E040');
    else if(frame%40<25)txt('ABBANDONATI!',10,sy+lh*row+8,'#F87840');
    row++}
  const tUsed=Math.floor(Math.floor(LVLS[curLvl].time*DIFF[selDiff].timeMul)-timer);
  txt('TEMPO',10,sy+lh*row,'#A0A0A0');txt(tUsed+'s',130,sy+lh*row,'#E0E0E0');row++;
  txt('MAX COMBO',10,sy+lh*row,'#A0A0A0');txt('x'+maxCombo,130,sy+lh*row,maxCombo>=5?'#F878F8':'#E0E0E0');row++;
  cx.fillStyle='#505060';cx.fillRect(10,sy+lh*row-2,180,1);
  txt('BONUS TEMPO',10,sy+lh*row+2,'#30A030');txt('+'+Math.floor(timer)*10,130,sy+lh*row+2,'#30E030');row++;
  cx.fillStyle='rgba(216,144,32,0.1)';cx.fillRect(4,sy+lh*row+2,192,14);
  txt16('TOTALE: '+score,10,sy+lh*row+5,'#D89020');
  const ny=212;
  const nw=openList().filter(k=>!known.includes(k));ptxt('MONETE +'+facPrize,W/2,ny-8,'#f8d048',{al:'c'});
  ptxt(nw.length?'SBLOCCATO: '+nw.map(roomLabel).join(', '):curLvl===4?'IL PALAZZO RINASCE!':'PROSPETTO '+(curLvl+1)+' COMPLETATO',W/2,ny+6,'#58f070',{al:'c'});
  if(frame%50<32){const pt=isMobile?'TOCCA = AVANTI':'CLICCA / INVIO';
    const pw2=pt.length*5+12,px2=W/2-pw2/2;
    cx.fillStyle='rgba(200,200,200,0.08)';cx.fillRect(px2,234,pw2,14);
    txt16(pt,px2+6,237,'#C0C0C0')}}

function drawPause(){
  cx.fillStyle='rgba(0,0,10,0.7)';cx.fillRect(0,0,W,H);
  txt16('PAUSA',W/2-24,130,'#F8D800','#403000',2);
  if(frame%50<32)txt16(isMobile?'TOCCA PER RIPRENDERE':'P / ESC = RIPRENDI',W/2-(isMobile?50:45),165,'#C0C0C0');
  button(quitText(isMobile?'TORNA ALLA SCALA':'Q: ALLA SCALA'),W/2-55,216,110,'#884028');
  txt('PUNTI: '+score,W/2-30,190,'#A0A090');
  txt('HI-SCORE: '+Math.max(hiScore,score),W/2-38,202,'#807860')}

let cars=[];function updCars(){if(Math.random()<.004&&cars.length<1){const d=Math.random()>.5?1:-1;const ct=Math.floor(Math.random()*4);cars.push({x:d>0?-20:W+20,y:GROUND_Y+12,vx:d*(.3+Math.random()*.3),c:['#C03828','#2850A0','#488040','#E8C020'][ct],ct,d})}for(let i=cars.length-1;i>=0;i--){cars[i].x+=cars[i].vx;if(cars[i].x<-28||cars[i].x>W+28)cars.splice(i,1)}}
function drawCars(){for(const c of cars){
  const d=c.d||1;cx.save();if(d<0){cx.translate(c.x+16,0);cx.scale(-1,1);cx.translate(-c.x,0)}
  cx.fillStyle=c.c;cx.fillRect(c.x,c.y+2,16,5);
  cx.fillStyle=c.c;cx.fillRect(c.x+3,c.y-1,10,4);
  const dc=c.c.replace(/[0-9a-f]{2}/gi,(h,i)=>{const v=Math.max(0,parseInt(h,16)-40);return v.toString(16).padStart(2,'0')});
  cx.fillStyle=dc;cx.fillRect(c.x,c.y+6,16,1);cx.fillRect(c.x+3,c.y-1,10,1);
  cx.fillStyle='#80C0E0';cx.fillRect(c.x+4,c.y,4,3);cx.fillRect(c.x+9,c.y,3,3);
  cx.fillStyle='#A0D8F0';cx.fillRect(c.x+4,c.y,4,1);
  cx.fillStyle='#181818';cx.fillRect(c.x+1,c.y+6,4,3);cx.fillRect(c.x+11,c.y+6,4,3);
  cx.fillStyle='#383838';cx.fillRect(c.x+2,c.y+7,2,1);cx.fillRect(c.x+12,c.y+7,2,1);
  cx.fillStyle='#F8F0A0';cx.fillRect(c.x+15,c.y+3,1,2);
  cx.fillStyle='#E03020';cx.fillRect(c.x,c.y+3,1,2);
  cx.fillStyle='#C0C0C0';cx.fillRect(c.x,c.y+7,1,1);cx.fillRect(c.x+15,c.y+7,1,1);
  cx.restore()}}

// === ATTRACT MODE (MAME-style demo) ===
let isDemo=false;
let demoN=0;
function startDemo(){heroes=[P1];P=P1;isDemo=true;state='demo';selChar=Math.floor(Math.random()*6);selDiff=1;curLvl=1+Math.floor(Math.random()*2);score=0;lives=3;hammerCount=1;buildLevel();demoT=0;AU.stop()}
function demoAI(){
  for(const k of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyX','Space'])key[k]=false;
  if(P.actT>0||P.stun>0)return;
  const pcx=P.x+P.w/2,feet=P.y+P.h,pfl=Math.max(0,Math.round((GROUND_Y-feet)/FH));
  const cands=[];
  for(const w of wins)if(winActionable(w))cands.push({x:w.x+w.w/2,fl:w.fl});
  for(const p of paints)if(p.state==='damaged')cands.push({x:p.x+p.w/2,fl:p.fl});
  for(const n of npcs)if(n.state==='trapped')cands.push({x:n.x+6,fl:n.fl});
  if(!cands.length)return;
  cands.sort((a,b)=>(Math.abs(a.fl-pfl)*100+Math.abs(a.x-pcx))-(Math.abs(b.fl-pfl)*100+Math.abs(b.x-pcx)));
  const tgt=cands[0];let gx=tgt.x;
  if(tgt.fl>pfl){const l=lads.filter(l=>l.fl===pfl&&l.h>4).sort((a,b)=>Math.abs(a.x-pcx)-Math.abs(b.x-pcx))[0];
    if(l){gx=l.x+l.w/2;if(Math.abs(pcx-gx)<3){key.ArrowUp=true;return}}}
  else if(tgt.fl<pfl){const l=lads.filter(l=>l.fl===pfl-1&&l.h>4).sort((a,b)=>Math.abs(a.x-pcx)-Math.abs(b.x-pcx))[0];
    if(l){gx=l.x+l.w/2;if(Math.abs(pcx-gx)<3){key.ArrowDown=true;return}}}
  else if(Math.abs(pcx-gx)<6){key.KeyX=true;return}
  if(gx>pcx+2)key.ArrowRight=true;else if(gx<pcx-2)key.ArrowLeft=true;
  for(const o of obs)if(o.t==='pigeon'&&Math.abs(o.y-P.y)<14&&((o.vx>0&&o.x<P.x&&P.x-o.x<24)||(o.vx<0&&o.x>P.x&&o.x-P.x<24))){key.Space=true;break}
}
function drawDemoBanner(){
  if(frame%60<40){cx.fillStyle='rgba(0,0,0,0.8)';cx.fillRect(W/2-30,120,60,16);
    txt16('DEMO',W/2-16,124,'#F8D800','#403000')}
  txt16(isMobile?'TOCCA PER GIOCARE':'PREMI PER GIOCARE',W/2-44,150,'#FFF','#000')}

function runWorld(){timerAcc+=1/60;if(timerAcc>=1){timerAcc=0;timer--;if(timer<=30&&timer>0)AU.tick();if(timer<=30&&!urgStart){urgStart=true;if(state==='play')AU.urgM()}if(timer<=0){overReason='time';state='over';AU.stop();AU.arrest();saveHi();return}}
  const st0=state;for(const h of heroes){use(h);updatePlayer();if(state!==st0){toP1();return}} // la vittoria non può più diventare sconfitta
  toP1();spawnObs();updateObs();toP1();if(state!==st0)return;spawnPups();updatePups();updateHammers();updateParts();updCars()}

function update(){pilot();if(net.guest){guestStep();return}inStep=true;try{step()}finally{inStep=false}if(net.host)hostStep()}
function step(){inputUp();frame++;switch(state){
  case'title':titleIdle++;
    if(jp.KeyC)toggleCRT();
    if(jp.Enter||jp.Space){AU.init();state='select';titleIdle=0;AU.titleM()}
    else if(titleIdle>600){tour=0;demoN++&1?startDemo():startTour()}
    break;
  case'select':if(jp.ArrowLeft){selChar=(selChar+5)%6;fixSel2(1);AU.sel()}if(jp.ArrowRight){selChar=(selChar+1)%6;fixSel2(1);AU.sel()}if(net.on&&jp.Escape){netEnd('');break}if(ONLINE&&!net.on&&jp.KeyO){openNet();break}if(coop&&(net.on?jp.r_l||jp.r_r:jp.KeyA||jp.KeyD)){const d=(net.on?jp.r_l:jp.KeyA)?-1:1;sel2=(sel2+d+6)%6;fixSel2(d);AU.sel()}if(!isMobile&&(jp.Digit2||jp.Numpad2)){togglePlayers()}if(jp.ArrowUp||jp.ArrowDown){selDiff=(selDiff+(jp.ArrowUp?2:1))%3;AU.sel()}if(!net.on&&jp.KeyN){startNaming(selChar)}if(jp.Enter||jp.Space){isDemo=false;confirmSelect()}break;
  case'naming':break;
  case'intro':introTimer++;if(introTimer>40&&(jp.Enter||jp.Space)){state='play';AU.gameM()}break;
  case'play':
    if(jp.KeyP||jp.Escape){togglePause();break}
    if(hitStop>0){hitStop--;updateParts();break}
    runWorld();break;
  case'inside':updateInside();break;
  case'shop':updateShop();break;case'map':updateMap();break;
  case'idone':updateParts();if(resT>70&&(jp.Enter||jp.Space||jp.KeyX))afterResult();break;
  case'iover':updateParts();if(resT>30){if(jp.Enter||jp.Space||jp.KeyX)retryInside();else if(jp.Escape)leaveInside()}break;
  case'pause':if(jp.KeyQ){pausePrev==='inside'?leaveInside():enterHub('facciata');break}if(jp.KeyP||jp.Escape||jp.Enter){togglePause()}break;
  case'finale':updateFinale();break;case'mode':updateMode();break;case'net':updateNet();break;
  case'demo':if(tour){updateTour();break}demoT++;
    if(hitStop>0){hitStop--;updateParts();break}
    demoAI();runWorld();
    if(state!=='demo'||demoT>1800)exitDemo();
    break;
  case'over':updateParts();if(jp.Enter||jp.Space){lives=maxLives();hammerCount=1;buildLevel();introTimer=0;state='intro';AU.stop()}if(jp.Escape){score=0;enterHub('facciata')}break;
  case'victory':updateParts();if(jp.Enter||jp.Space){saveHi();enterHub('facciata')}break;}}

function render(){cx.fillStyle='#000';cx.fillRect(0,0,W,H);
  const shX=screenShake>0?(Math.random()-.5)*screenShake*2:0;
  const shY=screenShake>0?(Math.random()-.5)*screenShake*2:0;
  if(screenShake>0){cx.save();cx.translate(Math.round(shX),Math.round(shY))}
  if(state==='inside'||state==='idone'||state==='iover'||(state==='pause'&&pausePrev==='inside')){drawInside();if(state==='idone')drawResult();else if(state==='iover')drawInsideOver();else if(state==='pause')drawInsidePause();drawTouchUI()}
  else if(state==='demo'&&tour)drawTour();
  else switch(state){
  case'finale':drawFinale();break;case'mode':drawMode();break;case'net':drawNet();break;case'shop':drawShop();break;case'map':drawMap();break;
  case'title':drawTitle();break;case'select':case'naming':drawSelect();break;
  case'intro':drawSky();drawPalazzo();drawScafs();drawCars();drawIntro();break;
  case'play':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawParts();drawCars();drawHUD();drawTouchUI();break;
  case'pause':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawCars();drawHUD();drawPause();drawTouchUI();break;
  case'demo':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawParts();drawCars();drawHUD();drawDemoBanner();break;
  case'over':drawSky();drawPalazzo();drawScafs();drawNPCs();drawObs();drawPlayer();drawParts();drawCars();drawOver();drawTouchUI();break;
  case'victory':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPlayer();drawParts();drawVictory();drawTouchUI();break;}
  if(screenShake>0)cx.restore();
  drawTouchMark();if(state==='pause'&&isMobile)button(padOn?'COMANDI: JOYPAD':'COMANDI: TOCCO',W/2-65,250,130,'#285878');
  drawNetInfo();drawCRT()}
// Passo fisso a 60 Hz: stessa velocità su ogni schermo
const STEP=1000/60;let lastT=0,accT=0;
function advance(dt){if(Math.abs(dt-STEP)<1.5)dt=STEP;accT+=Math.min(dt,100);while(accT>=STEP-0.01){accT-=STEP;update()}}
function loop(t){advance(lastT?t-lastT:STEP);lastT=t;render();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
