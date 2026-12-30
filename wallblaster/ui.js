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
    ptxt('DEMO',W/2,120,'#f8d048',{al:'c',z:2})}
  ptxt(isMobile?'TOCCA PER GIOCARE':'PREMI UN TASTO',W/2,148,'#fff',{al:'c'})}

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
  case'select':if(askNew){updateAskNew();break}if(jp.KeyR){askNewGame();break}if(jp.ArrowLeft){selChar=(selChar+5)%6;fixSel2(1);AU.sel()}if(jp.ArrowRight){selChar=(selChar+1)%6;fixSel2(1);AU.sel()}if(net.on&&jp.Escape){netEnd('');break}if(ONLINE&&!net.on&&jp.KeyO){openNet();break}if(coop&&(net.on?jp.r_l||jp.r_r:jp.KeyA||jp.KeyD)){const d=(net.on?jp.r_l:jp.KeyA)?-1:1;sel2=(sel2+d+6)%6;fixSel2(d);AU.sel()}if(!isMobile&&(jp.Digit2||jp.Numpad2)){togglePlayers()}if(jp.ArrowUp||jp.ArrowDown){selDiff=(selDiff+(jp.ArrowUp?2:1))%3;AU.sel()}if(!net.on&&jp.KeyN){startNaming(selChar)}if(jp.Enter||jp.Space){isDemo=false;confirmSelect()}break;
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
  case'pause':volKeys();if(jp.KeyQ){pausePrev==='inside'?leaveInside():openMap(FAC[curLvl]);break}if(jp.KeyP||jp.Escape||jp.Enter){togglePause()}break;
  case'finale':updateFinale();break;case'porta':updatePorta();break;case'storia':updateStory();break;case'net':updateNet();break;
  case'demo':if(tour){updateTour();break}demoT++;
    if(hitStop>0){hitStop--;updateParts();break}
    demoAI();runWorld();
    if(state!=='demo'||demoT>1800)exitDemo();
    break;
  case'over':updateParts();if(jp.Enter||jp.Space){lives=maxLives();hammerCount=1;buildLevel();introTimer=0;state='intro';AU.stop()}if(jp.Escape){score=0;openMap(FAC[curLvl])}break;
  case'victory':updateParts();if(jp.Enter||jp.Space){saveHi();openMap(FAC[curLvl],onPath)}break;}}

// Ritocco finale dell'immagine: i colori virano dal caldo (in alto a sinistra) al freddo, i bordi si scuriscono.
// È un velo dipinto una volta sola: a ogni fotogramma costa un solo disegno. Vale nelle stanze, nel titolo e nella storia.
let gradeC=null;
function postFX(){if(!crtOn)return;const ins=state==='inside'||state==='idone'||state==='iover'||(state==='pause'&&pausePrev==='inside');
  if(!(state==='title'||state==='storia'||(ins&&world&&indoor(world))))return;
  if(!gradeC){gradeC=mk(W,H);const g=gradeC.g;let q=g.createLinearGradient(0,0,W,H);q.addColorStop(0,'rgba(255,186,104,.13)');q.addColorStop(.5,'rgba(128,128,128,0)');q.addColorStop(1,'rgba(36,60,170,.16)');g.fillStyle=q;g.fillRect(0,0,W,H);
    q=g.createRadialGradient(W/2,H*.45,H*.33,W/2,H*.45,H*.72);q.addColorStop(0,'rgba(12,6,32,0)');q.addColorStop(1,'rgba(12,6,32,.42)');g.fillStyle=q;g.fillRect(0,0,W,H)}
  cx.save();cx.imageSmoothingEnabled=true;cx.drawImage(gradeC,0,0,W,H);cx.restore()}
function render(){cx.fillStyle='#000';cx.fillRect(0,0,W,H);
  const shX=screenShake>0?(Math.random()-.5)*screenShake*2:0;
  const shY=screenShake>0?(Math.random()-.5)*screenShake*2:0;
  if(screenShake>0){cx.save();cx.translate(Math.round(shX),Math.round(shY))}
  if(state==='inside'||state==='idone'||state==='iover'||(state==='pause'&&pausePrev==='inside')){drawInside();if(state==='idone')drawResult();else if(state==='iover')drawInsideOver();else if(state==='pause')drawInsidePause();drawTouchUI()}
  else if(state==='demo'&&tour)drawTour();
  else switch(state){
  case'finale':drawFinale();break;case'porta':drawPorta();break;case'storia':drawStory();storyFrame();break;case'net':drawNet();break;case'shop':drawShop();break;case'map':drawMap();break;
  case'title':drawTitle();break;case'select':case'naming':drawSelect();break;
  case'intro':drawSky();drawPalazzo();drawScafs();drawCars();drawIntro();break;
  case'play':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawParts();drawCars();drawHUD();drawTouchUI();break;
  case'pause':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawCars();drawHUD();drawPause();drawTouchUI();break;
  case'demo':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPups();drawObs();drawHammers();drawPlayer();drawParts();drawCars();drawHUD();drawDemoBanner();break;
  case'over':drawSky();drawPalazzo();drawScafs();drawNPCs();drawObs();drawPlayer();drawParts();drawCars();drawOver();drawTouchUI();break;
  case'victory':drawSky();drawPalazzo();drawScafs();drawNPCs();drawPlayer();drawParts();drawVictory();drawTouchUI();break;}
  if(screenShake>0)cx.restore();
  drawTouchMark();if(state==='pause'&&isMobile)button(padOn?'COMANDI: JOYPAD':'COMANDI: TOCCO',W/2-65,250,130,'#285878');if(state==='pause')drawVol();
  drawNetInfo();postFX();drawCRT()}
// Passo fisso a 60 Hz: stessa velocità su ogni schermo
const STEP=1000/60;let lastT=0,accT=0;
function advance(dt){if(Math.abs(dt-STEP)<1.5)dt=STEP;accT+=Math.min(dt,100);while(accT>=STEP-0.01){accT-=STEP;update()}}
function loop(t){advance(lastT?t-lastT:STEP);lastT=t;render();requestAnimationFrame(loop)}
requestAnimationFrame(loop);
