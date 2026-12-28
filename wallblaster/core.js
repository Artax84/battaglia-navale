const cv=document.getElementById('c'),cx=cv.getContext('2d');
const nameBox=document.getElementById('nameBox'),nameIn=document.getElementById('nameIn'),nameLabel=document.getElementById('nameLabel');
// Logic space stays 200x356; the backing buffer renders at RS device px per
// logic unit (>=2), so sprites can use half-pixel detail: true 400x712+ output.
const W=200,H=356;
const isMobile='ontouchstart'in window||navigator.maxTouchPoints>0;
let scale=1,RS=2;
function resize(){const sw=innerWidth,sh=innerHeight;scale=Math.min(sw/W,sh/H);if(!isMobile)scale=Math.max(1,Math.floor(scale));
  const dpr=Math.min(window.devicePixelRatio||1,3);RS=Math.min(6,Math.max(2,2*Math.ceil(scale*dpr/2-0.01)));
  cv.style.imageRendering=Math.abs(RS-scale*dpr)<0.01?'pixelated':'auto';
  cv.width=W*RS;cv.height=H*RS;
  cv.style.width=Math.floor(W*scale)+'px';cv.style.height=Math.floor(H*scale)+'px';
  cx.setTransform(RS,0,0,RS,0,0);cx.imageSmoothingEnabled=false}
resize();addEventListener('resize',resize);
let fsDone=false;
function tryFS(){try{window.focus()}catch(e){} // dentro una cornice il clic deve passare la tastiera al gioco
  if(fsDone)return;fsDone=true;try{if(document.fullscreenEnabled===false)return;const q=(document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen||function(){}).call(document.documentElement);if(q&&q.catch)q.catch(()=>{})}catch(e){}}
// Comandi sul telefono: tocco diretto, oppure joypad se scelto nella pausa
let padOn=false;const padUI=()=>isMobile&&padOn;
const PX=18,PW=164,GROUND_Y=284,ROOF_Y=56,FH=56,TOUCH_Y=298;
function floorY(f){return GROUND_Y-f*FH}
const FNAMES=['P.T.','1°','2°','3°','TETTO'];
const clouds=[];for(let i=0;i<8;i++)clouds.push({x:Math.random()*W*2-W/2,y:2+Math.random()*32,w:16+Math.random()*50,h:4+Math.random()*7,s:0.02+Math.random()*0.04,l:Math.random(),t:Math.random()});
const mtns=[];{let mx=-30;while(mx<W+60){const mh=12+Math.random()*22,mw=25+Math.random()*40;mtns.push({x:mx,h:mh,w:mw,g:Math.random()*.3,snow:mh>22});mx+=mw-6}}
const farBld=[];{let bx=-20;while(bx<W+40){const bw=6+Math.random()*16,bh=8+Math.random()*30;farBld.push({x:bx,w:bw,h:bh,wins:Math.floor(bh/10),ls:Math.random()*100,c:Math.random()});bx+=bw+1+Math.random()*4}}
const key={},jp={},pk={},kq={}; // kq: pressioni più brevi di un fotogramma
function clearKeys(){for(const k in key)key[k]=false;for(const k in tState)tState[k]=false}
onkeydown=e=>{if(state==='naming')return;if(state==='demo'){exitDemo();e.preventDefault();return}wakeAttract();key[e.code]=true;if(!e.repeat)kq[e.code]=true;e.preventDefault()};
onkeyup=e=>{if(state==='naming')return;key[e.code]=false};
addEventListener('blur',clearKeys); // fix: keys no longer stick when focus is lost
function inputUp(){for(const k in key){const v=!!(key[k]||kq[k]);jp[k]=v&&!pk[k];pk[k]=v;kq[k]=false}}
const TB={left:{x:4,y:TOUCH_Y+10,w:30,h:30},right:{x:66,y:TOUCH_Y+10,w:30,h:30},up:{x:35,y:TOUCH_Y-14,w:30,h:24},down:{x:35,y:TOUCH_Y+16,w:30,h:24},a:{x:W-38,y:TOUCH_Y-2,w:34,h:34},b:{x:W-78,y:TOUCH_Y+8,w:34,h:34}};
const tState={};for(const k in TB)tState[k]=false;
const tMap={left:'ArrowLeft',right:'ArrowRight',up:'ArrowUp',down:'ArrowDown',a:'Space',b:'KeyX'};
function canvasXY(t){const r=cv.getBoundingClientRect();return{x:(t.clientX-r.left)/scale,y:(t.clientY-r.top)/scale}}
function hitB(px,py,b){const e=10;return px>=b.x-e&&px<=b.x+b.w+e&&py>=b.y-e&&py<=b.y+b.h+e}
function hitRect(px,py,rx,ry,rw,rh){return px>=rx&&px<=rx+rw&&py>=ry&&py<=ry+rh}
// Croce direzionale a 8 vie: conta la direzione dal centro, non il singolo tasto
function readTouches(list){
  const was={...tState};for(const k in tState){tState[k]=false;key[tMap[k]]=false}
  const on=n=>{tState[n]=true;key[tMap[n]]=true;if(!was[n])kq[tMap[n]]=true}; // anche i tocchi più brevi di un fotogramma
  for(const t of list){const{x,y}=canvasXY(t);if(y<TOUCH_Y-24)continue;
    if(x<108){const dx=x-50,dy=y-311,ax=Math.abs(dx),ay=Math.abs(dy);if(ax+ay<7)continue;
      if(ax>ay*0.5)on(dx<0?'left':'right');if(ay>ax*0.9)on(dy<0?'up':'down')}
    else{const d=b=>Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2),da=d(TB.a),db=d(TB.b);if(Math.min(da,db)<32)on(da<db?'a':'b')}}
}
function touchPlay(){return state==='play'||state==='inside'}
const barH=()=>state==='inside'?26:18; // barra in alto: pausa
cv.addEventListener('touchstart',e=>{if(state==='naming')return;e.preventDefault();AU.init();tryFS();wakeAttract();
  const{x,y}=canvasXY(e.changedTouches[0]);
  if(state==='pause'&&hitRect(x,y,W/2-65,246,130,28)){togglePad();return}
  if(touchPlay()&&!padUI()){for(const t of e.changedTouches){const p=canvasXY(t);if(p.y<barH())handleClick(p.x,Math.min(p.y,12));else fingerDown(t.identifier,p.x,p.y)}return}
  if(touchPlay())readTouches(e.touches);
  if(!touchPlay()||y<TOUCH_Y-24)handleClick(x,y)},{passive:false});
cv.addEventListener('touchmove',e=>{if(state==='naming')return;e.preventDefault();if(!touchPlay())return;if(padUI())readTouches(e.touches);else for(const t of e.changedTouches){const p=canvasXY(t);fingerMove(t.identifier,p.x,p.y)}},{passive:false});
cv.addEventListener('touchend',e=>{if(state==='naming')return;e.preventDefault();if(padUI())readTouches(touchPlay()?e.touches:[]);else for(const t of e.changedTouches)touchPlay()?fingerUp(t.identifier):finger=null},{passive:false});
cv.addEventListener('touchcancel',()=>{readTouches([]);resetTouch()},{passive:false});
document.addEventListener('touchmove',e=>{if(state!=='naming')e.preventDefault()},{passive:false});
cv.addEventListener('mousedown',e=>{if(state==='naming')return;e.preventDefault();AU.init();tryFS();wakeAttract();
  const{x,y}=canvasXY(e);if(touchOn()&&y>=barH()){if(!finger)fingerDown('mouse',x,y)}else handleClick(x,y)});
function handleClick(x,y){
  if(net.guest){guestClick(x,y);return}
  if(state==='net'){clickNet(x,y);return}
  if(state==='demo'){exitDemo();return}
  if(state==='title'){
    if(hitRect(x,y,W-52,H-22,50,14)){toggleCRT();return}
    key.Enter=true;setTimeout(()=>{key.Enter=false},100);return}
  if(state==='intro'){if(introTimer>40){key.Enter=true;setTimeout(()=>{key.Enter=false},100)}return}
  if(state==='pause'){if(pausePrev==='inside'&&hitRect(x,y,W/2-70,183,140,24)){toggleRooms();return}if(pausePrev!=='inside'&&hitRect(x,y,W/2-55,212,110,28)){enterHub('facciata');return}if(pausePrev==='inside'&&hitRect(x,y,W/2-55,154,110,28))leaveInside();else togglePause();return}
  if((state==='idone'?resT>30:state==='victory')&&stopHit(x,y)){stopHere();return}
  if(state==='iover'&&resT>30&&FACS[world.id]&&hitRect(x,y,W/2-55,192,110,26)){leaveInside();return}
  if(state==='porta'||state==='storia'||state==='idone'||state==='iover'||state==='finale'){kq.Enter=true;key.Enter=false;return}
  if(state==='shop'){clickShop(x,y);return}
  if(state==='map'){clickMap(x,y);return}
  if(state==='inside'){if(y<26){pausePrev='inside';state='pause';AU.stop()}return}
  if(state==='over'&&hitRect(x,y,W/2-55,242,110,26)){score=0;enterHub('facciata');return}
  if(state==='over'||state==='victory'){key.Enter=true;setTimeout(()=>{key.Enter=false},100);return}
  if(state==='select'){handleSelectTouch(x,y);return}
  if(state==='play'&&y<14){togglePause();return}
}
const AU={x:null,mg:null,init(){if(this.x)return;this.x=new(window.AudioContext||window.webkitAudioContext)();this.mg=this.x.createGain();this.mg.gain.value=0.15;this.mg.connect(this.x.destination)},sn(f,d,t='square'){if(!this.x)return;const o=this.x.createOscillator(),g=this.x.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(0.25,this.x.currentTime);g.gain.exponentialRampToValueAtTime(0.001,this.x.currentTime+d);o.connect(g);g.connect(this.mg);o.start();o.stop(this.x.currentTime+d)},jump(){this.sn(400,.08);setTimeout(()=>this.sn(600,.08),50)},hammer(){this.sn(200,.04);setTimeout(()=>this.sn(350,.04),60)},paint(){this.sn(500,.08,'sawtooth')},ding(){this.sn(880,.12);setTimeout(()=>this.sn(1100,.18),80)},hit(){this.sn(100,.2,'sawtooth')},pwup(){[523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.sn(f,.1),i*50))},sel(){this.sn(660,.04);setTimeout(()=>this.sn(880,.06),40)},nope(){this.sn(150,.15);setTimeout(()=>this.sn(100,.15),100)},over(){[400,350,300,250,200].forEach((f,i)=>setTimeout(()=>this.sn(f,.25),i*180))},win(){[523,523,659,784,1047].forEach((f,i)=>setTimeout(()=>this.sn(f,.2),i*100))},combo(){[600,750,900].forEach((f,i)=>setTimeout(()=>this.sn(f,.06),i*40))},arrest(){for(let i=0;i<6;i++)setTimeout(()=>this.sn(i%2?800:500,.12),i*120)},tick(){this.sn(1000,.02)},splash(){for(let i=0;i<4;i++)setTimeout(()=>this.sn(200+Math.random()*300,.04,'sawtooth'),i*25)},stomp(){this.sn(300,.06);setTimeout(()=>this.sn(500,.08),40)},throwH(){this.sn(800,.04);setTimeout(()=>this.sn(600,.06),30)},glass(){this.sn(1200,.06);setTimeout(()=>this.sn(1500,.04),30)},shutter(){this.sn(250,.06);setTimeout(()=>this.sn(200,.08),40)},scootCrash(){this.sn(200,.08,'sawtooth');setTimeout(()=>this.sn(350,.06),40);setTimeout(()=>this.sn(500,.04),80)},rescue(){[523,659,784,1047,1319].forEach((f,i)=>setTimeout(()=>this.sn(f,.12),i*60))},npcCall(){this.sn(440,.04);setTimeout(()=>this.sn(550,.06),60)},warn(){this.sn(700,.05);setTimeout(()=>this.sn(700,.05),90)},coin(){this.sn(988,.06);setTimeout(()=>this.sn(1319,.18),70)},mus:null,play(mel,spd=160){this.stop();let i=0;this.mus=setInterval(()=>{if(!this.x)return;this.sn(mel[i%mel.length],.12,'square');this.sn(mel[i%mel.length]/2,.12,'triangle');i++},spd)},stop(){if(this.mus){clearInterval(this.mus);this.mus=null}},titleM(){this.play([262,294,330,349,392,349,330,294,262,247,220,247,262,294,330,392],180)},gameM(){this.play([330,349,392,349,330,294,262,247,262,294,330,349,392,440,392,349],155)},urgM(){this.play([523,494,466,440,415,392,370,349],110)}};
// fix: stop the music interval when the tab is hidden, resume by state on return
document.addEventListener('visibilitychange',()=>{if(document.hidden){AU.stop()}else{if(['inside','shop','map'].includes(state))insideMusic();else if(state==='play')timer<=30?AU.urgM():AU.gameM();else if(state==='title'||state==='select')AU.titleM()}});
