// ============================================================
// SBLOCCHI — l'unica tabella che decide cosa è aperto (porte, mappa, menu)
// Fuori si ripara un piano e si aprono le sue porte; dentro si batte il boss e si apre il piano dopo.
// ============================================================
const NEED={f1:[],androne:['f1'],
  giardino:['b_portiere'],stagno:['giardino'],
  f2:['b_portiere'],nonna:['f2'],musicista:['nonna'],
  f3:['b_gatto'],allagato:['f3'],scatoloni:['allagato'],
  f4:['b_idraulico'],buio:['f4'],lusso:['buio'],
  f5:['b_ispettore','b_siepe'],tetto:['f5']};
const FAC=['f1','f2','f3','f4','f5'],INT=Object.keys(NEED).filter(k=>!FAC.includes(k));
FAC.forEach((k,i)=>LV_NAMES[k]=LVLS[i].name);
const has=k=>k.startsWith('b_')?save.boss[k]:save.done[k];
function isOpen(id){return!NEED[id]||!!save.done[id]||NEED[id].every(has)}
function whyShut(id){const k=(NEED[id]||[]).find(k=>!has(k));return!k?'':k.startsWith('b_')?'BATTI: '+BOSS_NAME[k]:FAC.includes(k)?'RIPARA PRIMA IL\nPROSPETTO '+k[1]:'FINISCI:\n'+LV_NAMES[k]}
const pending=id=>!save.done[id]||!!(BOSS_OF[id]&&!save.boss[BOSS_OF[id]]);
const nextOf=list=>list.find(id=>isOpen(id)&&pending(id));
const openList=()=>Object.keys(NEED).filter(isOpen);
// Salvataggi precedenti agli sblocchi: i piani del prospetto già superati contano come fatti
function migrateSave(){if(save.v===2)return;const cap={androne:1,giardino:1,stagno:1,nonna:2,musicista:2,allagato:3,scatoloni:3,buio:4,lusso:4,tetto:5};let m=0;for(const k in cap)if(save.done[k])m=Math.max(m,cap[k]);for(let i=0;i<m;i++)save.done[FAC[i]]=save.done[FAC[i]]||.5;save.v=2;if(m)writeSave()}
migrateSave();
let known=openList(),fresh=[],freshT=0;
function noteUnlocks(){const now=openList();fresh=now.filter(k=>!known.includes(k));known=now;freshT=fresh.length?300:0}
const roomLabel=k=>FAC.includes(k)?'PROSPETTO '+k[1]:LV_NAMES[k];
function drawFresh(){if(freshT<=0)return;freshT--;const h=22+fresh.length*11,y=150,a=Math.min(1,freshT/25,(300-freshT)/12);cx.globalAlpha=a;cx.fillStyle='#140c1c';cx.fillRect(18,y-1,164,h+2);cx.fillStyle='#187048';cx.fillRect(19,y,162,h);cx.fillStyle='#58f070';cx.fillRect(19,y,162,2);ptxt('SBLOCCATO!',W/2,y+6,'#f8f080',{al:'c'});fresh.forEach((k,i)=>ptxt(roomLabel(k),W/2,y+19+i*11,'#fff',{al:'c'}));cx.globalAlpha=1}

// Un solo ingresso per ogni luogo
function goTo(id){if(id==='shop')openShop();else if(id==='map')openMap();else if(id==='facciata'){const n=nextOf(FAC);n?enterFacade(FAC.indexOf(n)):openMap()}else if(FAC.includes(id))enterFacade(FAC.indexOf(id));else enterRoom(id)}

// ---------- PROSPETTO: stelle e monete ----------
let facPrize=0;
function facStars(){const pct=timer/Math.floor(LVLS[curLvl].time*DIFF[selDiff].timeMul),n=pct>.5?3:pct>.25?2:1;return npcs.length&&npcRescued<npcs.length?Math.min(n,2):n}
function facadeDone(){if(isDemo)return;const id=FAC[curLvl],n=facStars();facPrize=n*(selDiff===2?8:5);save.done[id]=Math.max(n,save.done[id]||0);if(selDiff===2)save.hard[id]=Math.max(n,save.hard[id]||0);save.coins+=facPrize;writeSave()}

// ---------- SCELTA: prospetto o interno ----------
let modeSel=0;
function openMode(){state='mode';modeSel=nextOf(INT)?1:0;AU.sel()}
const MODES=[
  {n:'IL PROSPETTO',d:'RIPARA LA FACCIATA',l:FAC,go(){const n=nextOf(FAC);if(n)goTo(n);else if(FAC.every(k=>save.done[k])){enterHub('facciata');openMap();mapSel=ROOMS.findIndex(r=>r.id==='f1')}else return false}},
  {n:'DENTRO IL PALAZZO',d:'SCALE, APPARTAMENTI, BOSS',l:INT,go(){if(!isOpen('androne'))return false;enterHub(nextOf(INT)||'androne')}}];
function modeInfo(m){const n=nextOf(m.l);if(n)return[(save.done[n]&&BOSS_OF[n]?'BOSS: '+BOSS_NAME[BOSS_OF[n]]:LV_NAMES[n]),true];const s=m.l.find(k=>!isOpen(k));return s?[whyShut(s).replace('\n',' '),false]:['TUTTO FATTO! RIGIOCA',true]}
function pickMode(i){modeSel=i;if(MODES[i].go()===false)AU.nope()}
function updateMode(){if(jp.ArrowUp||jp.ArrowDown||jp.KeyW||jp.KeyS){modeSel=(modeSel+(jp.ArrowUp||jp.KeyW?MODES.length-1:1))%MODES.length;AU.sel()}if(jp.Enter||jp.Space||jp.KeyX)pickMode(modeSel);else if(jp.Escape)state='select'}
const modeBox=i=>({x:10,y:44+i*124,w:180,h:116});
function clickMode(x,y){for(let i=0;i<MODES.length;i++){const b=modeBox(i);if(hitRect(x,y,b.x,b.y,b.w,b.h)){pickMode(i);return}}if(y>H-40)state='select'}
function drawMode(){B2(0,0,W,H,'#201838');for(let i=0;i<40;i++)B2(i*53%200,i*37%356,1,1,'#7868a8');ptxt('DOVE SI LAVORA?',W/2,14,'#f8d048',{al:'c',z:2});
  MODES.forEach((m,i)=>{const b=modeBox(i),on=i===modeSel,[s,ok]=modeInfo(m),X=b.x,Y=b.y;B2(X-1,Y-1,b.w+2,b.h+2,on&&frame%40<28?'#f8d048':'#140c1c');B2(X+1,Y+1,b.w-2,b.h-2,on?'#4c4078':'#342a50');
    if(i===0)paintMini(X+8,Y+22);else paintStair(X+8,Y+22);
    ptxt(m.n,X+b.w/2,Y+8,on?'#fff':'#c8bcd8',{al:'c'});ptxt(m.d,X+b.w/2,Y+b.h-30,'#b8e0f0',{al:'c'});ptxt(s,X+b.w/2,Y+b.h-15,ok?'#58f070':'#ff9070',{al:'c'})});
  ptxt(isMobile?'TOCCA PER SCEGLIERE':'SU/GIÙ E INVIO - ESC INDIETRO',W/2,H-20,'#a89cb8',{al:'c'})}
// Miniatura del prospetto: i piani riparati si vedono
function paintMini(x,y){const w=164,h=56;B2(x,y,w,h,'#78a8d0');B2(x+20,y+4,124,h-4,'#d8b880');B2(x+14,y,136,5,'#b85030');FAC.slice(0,4).forEach((k,r)=>{const Y=y+h-13-r*13,done=save.done[k];if(!done)B2(x+20,Y,124,12,isOpen(k)?'#a87858':'#685860');for(let j=0;j<6;j++){const q=x+28+j*19;B2(q,Y+2,11,9,'#403040');B2(q+1,Y+3,9,7,done?'#b05060':'#182030');if(!done)B2(q,Y+5,11,2,'#b88850')}B2(x+18,Y+12,128,1,'#f0e4cc')})}
function paintStair(x,y){B2(x,y,164,56,'#685c70');for(let i=0;i<4;i++){B2(x,y+13+i*14,164,2,'#382c40');for(let k=0;k<5;k++){const id=INT[(3-i)*3+k]||null;if(!id||k>2)continue;const q=x+20+k*50;B2(q,y+1+i*14,9,12,isOpen(id)?'#d08848':'#40384c');if(save.done[id])B2(q+2,y+4+i*14,5,5,'#58f070')}}blit(HERO[selChar].idle[0],x+150,y+55)}
