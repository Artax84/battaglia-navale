// ============================================================
// DUE GIOCATORI — P è sempre il protagonista "di turno": in singolo ce n'è uno solo
// ============================================================
const P1=P,P2={...P};P1.ci=0;P2.ci=1;
let heroes=[P1],coop=false,sel2=1,leader=P1; // coop: scelta nella schermata dei personaggi
const KEYS={
  solo:{l:['ArrowLeft','KeyA'],r:['ArrowRight','KeyD'],u:['ArrowUp','KeyW'],d:['ArrowDown','KeyS'],j:['Space'],x:['KeyX','KeyZ','Enter']},
  uno:{l:['ArrowLeft'],r:['ArrowRight'],u:['ArrowUp'],d:['ArrowDown'],j:['Space'],x:['KeyX','KeyZ','Enter']},
  due:{l:['KeyA'],r:['KeyD'],u:['KeyW'],d:['KeyS'],j:['KeyF'],x:['KeyG']}};
const two=()=>heroes.length>1;
const shared=()=>two()&&!net.on; // stesso schermo: telecamera comune
const keysOf=()=>two()?(net.on?(P===P2?KEYS.rete:KEYS.solo):P===P2?KEYS.due:KEYS.uno):KEYS.solo;
const kd=n=>keysOf()[n].some(c=>key[c]),kj=n=>keysOf()[n].some(c=>jp[c]);
const actKey=()=>padUI()?'B':isMobile?'TOCCA':P===P2&&!net.on?'G':'X';
function use(h){P=h;if(two())selChar=h.ci}
function toP1(){use(P1)}
function setPlayers(n){coop=n===2;heroes=coop?[P1,P2]:[P1];leader=P1;P=P1;P1.ci=selChar;P2.ci=sel2}
// Esegue f per ogni protagonista; si ferma se il gioco cambia stato
function each(f){if(!two()){f(P);return}const cur=P,st=state;for(const h of heroes){use(h);f(h);if(state!==st)break}use(cur)}
function useNear(x,y){if(!two())return;const d=h=>(h.hidden?400:0)+Math.hypot(h.x+h.w/2-x,(h.y+h.h/2-y)*.7);use(d(P2)<d(P1)?P2:P1)}
const riding=m=>heroes.some(h=>h.ride===m);
const busyWith=r=>heroes.some(h=>h!==P&&h.actRef===r);
// Telecamera: a metà strada, senza mai perdere chi guida (chi si muove, se l'altro è fermo)
function camHero(){if(!two())return P1;if(net.on)return net.guest?P2:P1;const o=leader===P1?P2:P1,c=(a,b,k)=>Math.max(b-k,Math.min(b+k,a)),l=leader;
  return{x:c((l.x+o.x)/2,l.x,W/2-34),y:c((l.y+l.h+o.y+o.h)/2,l.y+l.h,70)-l.h,w:l.w,h:l.h,face:0,onG:l.onG,onL:l.onL}}
// Chi resta fuori schermo per quasi un secondo ricompare accanto al compagno
function regroup(L){if(!shared())return;for(const h of heroes)h.still=Math.abs(h.x-(h.lx??h.x))+Math.abs(h.y-(h.ly??h.y))>.3&&h.stun<=0?0:(h.still||0)+1,h.lx=h.x,h.ly=h.y;
  const o=leader===P1?P2:P1;if(leader.still>40&&o.still<10&&!(o.out>0))leader=o;
  for(const h of heroes){const m=h===P1?P2:P1,off=h.x+h.w<cam.x-2||h.x>cam.x+W+2||h.y+h.h<cam.y-10||h.y>cam.y+viewH()+10;h.out=off?(h.out||0)+1:0;
    if(h.out>50&&h!==leader&&m.stun<=0&&(m.onG||m.onL||m.stair)){if(h.actRef)h.actRef.prog=0;Object.assign(h,{x:m.x,y:m.y,h:m.h,crouch:m.crouch,onL:m.onL,onG:m.onG,stair:m.stair,ride:m.ride,swing:null,vx:0,vy:0,actT:0,actRef:null,stun:0,inv:70,out:0,safe:[...m.safe]});sparkType(h.x+5,h.y+10,'#80d8ff',14,'star');AU.sel()}}}
function drawTag(h){if(!two())return;const x=Math.round(h.x+h.w/2),y=Math.round(h.y+h.h-40),c=h===P1?'#ffb030':'#58b8ff';cx.fillStyle='#140c1c';cx.fillRect(x-7,y-1,14,10);cx.fillRect(x-2,y+9,4,2);ptxt(h===P1?'G1':'G2',x,y,c,{al:'c',sh:null})}
