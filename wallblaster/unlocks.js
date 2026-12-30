// ============================================================
// SBLOCCHI — l'unica tabella che decide cosa è aperto (porte, mappa, menu)
// Ogni piano fa per sé: fuori si ripara e si aprono le sue porte; dentro si batte il boss e si apre il piano dopo.
// ============================================================
const NEED={f1:[],androne:['f1'],
  giardino:['b_portiere'],stagno:['giardino'],
  f2:['b_siepe'],nonna:['f2'],gemelli:['nonna'],sarta:['gemelli'],musicista:['sarta'],
  f3:['b_gatto'],allagato:['f3'],congelato:['allagato'],inventore:['congelato'],scatoloni:['inventore'],
  f4:['b_idraulico'],buio:['f4'],orologiaio:['buio'],stregata:['orologiaio'],lusso:['stregata'],
  f5:['b_ispettore'],mansarda:['f5'],monolocale:['mansarda'],macchine:['monolocale'],tetto:['macchine'],ponteggio:['b_ammin'],
  ufficio:[],genio:[]}; // gli uffici non sbarrano la strada: si aprono trovandone l'ingresso segreto
const FAC=['f1','f2','f3','f4','f5'],INT=Object.keys(NEED).filter(k=>!FAC.includes(k));
FAC.forEach((k,i)=>LV_NAMES[k]=LVLS[i].name);
const has=k=>k.startsWith('b_')?save.boss[k]:save.done[k];
function isOpen(id){if(FACS[id])return foundOffice(id)||!!save.done[id];return!NEED[id]||!!save.done[id]||NEED[id].every(has)}
function whyShut(id){if(FACS[id])return'CERCA L\'INGRESSO:\n'+FACS[id].dove;const k=(NEED[id]||[]).find(k=>!has(k));return!k?'':k.startsWith('b_')?'BATTI: '+BOSS_NAME[k]:FAC.includes(k)?'RIPARA DA FUORI:\n'+PIANI[FAC.indexOf(k)]:'FINISCI:\n'+LV_NAMES[k]}
const pending=id=>!save.done[id]||!!(BOSS_OF[id]&&!save.boss[bossOf(id)]);
const nextOf=list=>list.find(id=>isOpen(id)&&pending(id));
const openList=()=>Object.keys(NEED).filter(isOpen);
// Salvataggi precedenti agli sblocchi: i piani del prospetto già superati contano come fatti
function migrateSave(){if(save.v===2)return;const cap={androne:1,giardino:1,stagno:1,nonna:2,musicista:2,allagato:3,scatoloni:3,buio:4,lusso:4,tetto:5};let m=0;for(const k in cap)if(save.done[k])m=Math.max(m,cap[k]);for(let i=0;i<m;i++)save.done[FAC[i]]=save.done[FAC[i]]||.5;save.v=2;if(m)writeSave()}
migrateSave();
let known=openList(),fresh=[],freshT=0;
function noteUnlocks(){const now=openList();fresh=now.filter(k=>!known.includes(k));known=now;freshT=fresh.length?300:0}
const roomLabel=k=>FAC.includes(k)?'FACCIATA '+PIANI[FAC.indexOf(k)]:LV_NAMES[k];
function drawFresh(){if(freshT<=0)return;freshT--;const h=22+fresh.length*11,y=150,a=Math.min(1,freshT/25,(300-freshT)/12);cx.globalAlpha=a;cx.fillStyle='#140c1c';cx.fillRect(18,y-1,164,h+2);cx.fillStyle='#187048';cx.fillRect(19,y,162,h);cx.fillStyle='#58f070';cx.fillRect(19,y,162,2);ptxt('SBLOCCATO!',W/2,y+6,'#f8f080',{al:'c'});fresh.forEach((k,i)=>ptxt(roomLabel(k),W/2,y+19+i*11,'#fff',{al:'c'}));cx.globalAlpha=1}

// Un solo ingresso per ogni luogo
function goTo(id){if(NEED[id])onPath=pending(id);if(id==='shop')openShop();else if(id==='map')openMap();else if(id==='facciata'){const n=nextOf(FAC);n?goTo(n):openMap()}else if(FAC.includes(id))enterFacade(FAC.indexOf(id));else enterRoom(id)}

// ---------- PROSPETTO: stelle e monete ----------
let facPrize=0;
function facStars(){const pct=timer/Math.floor(LVLS[curLvl].time*DIFF[selDiff].timeMul),n=pct>.5?3:pct>.25?2:1;return npcs.length&&npcRescued<npcs.length?Math.min(n,2):n}
function facadeDone(){if(isDemo)return;const id=FAC[curLvl],n=facStars();facPrize=n*(selDiff===2?8:5);save.done[id]=Math.max(n,save.done[id]||0);if(selDiff===2)save.hard[id]=Math.max(n,save.hard[id]||0);save.coins+=facPrize;writeSave()}

// ---------- PERCORSO: l'ordine delle tappe; fra una e l'altra si passa dalla mappa ----------
const PATH=['f1','androne','giardino','stagno','f2','nonna','gemelli','sarta','musicista','f3','allagato','congelato','inventore','scatoloni','f4','buio','orologiaio','stregata','lusso','f5','mansarda','monolocale','macchine','tetto','ponteggio'];
const PIANI=['PIANO TERRA','1° PIANO','2° PIANO','3° PIANO','SOTTOTETTO'];
// Vero se la tappa in corso era ancora da fare: alla fine, sulla mappa, si cammina fino alla prossima
let onPath=false;
// Ufficio a cui porta la porta segreta appena trovata: viene prima della tappa successiva
let detour=null;
function takeDetour(){if(!detour)return false;const d=detour;startStep(d);world.via=1;return true}
const nextAfter=id=>nextOf(PATH.slice(PATH.indexOf(id)+1))||nextOf(PATH);
const stepName=id=>FAC.includes(id)?PIANI[FAC.indexOf(id)]:save.done[id]&&pending(id)?BOSS_NAME[bossOf(id)]:LV_NAMES[id];
const hereId=()=>state==='victory'?FAC[curLvl]:world.boss?world.from:world.id;
const bossWaits=()=>state==='idone'&&!world.boss&&!!BOSS_OF[world.id]&&!save.boss[bossOf(world.id)];
function startStep(id){known=openList();lives=maxLives();hammerCount=startHammers();goTo(id)}
// Che cosa succede dopo un risultato, detto al giocatore
function nextText(){if(detour&&state==='idone')return'PORTA SEGRETA: '+LV_NAMES[detour];if(world&&state==='idone'&&world.id==='b_general')return'SIETE LIBERI!';if(world&&state==='idone'&&world.id==='b_ammin')return'CADE LA MASCHERA: SCAPPA!';if(bossWaits())return'TI ASPETTA IL BOSS!';const n=onPath&&nextAfter(hereId());return n?'AVANTI: '+stepName(n):'SI TORNA ALLA MAPPA'}
