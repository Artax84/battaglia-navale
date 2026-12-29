// ============================================================
// BOSS — un'arena per zona. Ogni attacco si annuncia, ogni boss ha il suo punto debole.
// L.boss: {k,x,y (piedi),w,h,hp,max,st,n,d,c} + shots (colpi), zones (colonne a terra), extra per boss
// ============================================================
const FY=20*T,AW=18;
const BOSS_OF={androne:'b_portiere',stagno:'b_siepe',musicista:'b_gatto',scatoloni:'b_idraulico',lusso:'b_ispettore',tetto:'b_ammin'};
// Un boss può nasconderne un altro: la porta riporta sempre dal primo ancora in piedi
const NEXT_BOSS={b_ammin:'b_general'};
function bossOf(id){let k=BOSS_OF[id];while(NEXT_BOSS[k]&&save.boss[k])k=NEXT_BOSS[k];return k}
const BOSS_NAME={b_portiere:'IL PORTIERE',b_siepe:'LA SIEPE VIVENTE',b_gatto:'IL GATTO DI NONNA',b_idraulico:'L\'IDRAULICO',b_ispettore:'L\'ISPETTORE',b_ammin:'L\'AMMINISTRATORE',b_general:'IL GENERAL CONTRACTOR'};
const BOSS_HINT={b_portiere:'MARTELLI! E SALTA SE È STANCO',b_siepe:'MARTELLO SUI FIORI APERTI',b_gatto:'FALLO SBATTERE CONTRO IL MURO',b_idraulico:'RIPARA I TUBI CHE ROMPE',b_ispettore:'RISPEDISCIGLI I TIMBRI',b_ammin:'3 DELEGHE PER IL QUORUM',b_general:'COLPISCILO QUANDO RACCOGLIE'};
SONGS.boss=[[165,165,330,165,311,165,294,165,262,277,294,277,247,196,220,247],120];
STYLE.assemblea={w:['#a8b0a0','#788074'],f:['#c8c0b0','#686058','#989080'],s:['#787078','#706870'],p:'righe',k:'legno',amb:'#b0acb8'};
function arena(id,theme,from){const L=new GameMap(id,BOSS_NAME[id],theme,AW,23);L.from=from;L.dmg=.4;
  L.box(0,20,AW,3).box(0,0,1,23).box(AW-1,0,1,23);// al chiuso: soffitto ad altezza d'uomo e, sopra, due piani in sezione coi condòmini che guardano
  if(theme!=='giardino'&&theme!=='tetto'){L.ceil=12*T;L.box(0,0,AW,1).box(0,5,AW,1).box(0,11,AW,1).box(9,6,1,5);L.lights=[{x:4,y:12.8},{x:13,y:12.8},{x:5.4,y:6.7,dim:1},{x:13.6,y:6.7,dim:1},{x:5,y:1.6,dim:1},{x:12.6,y:1.6,dim:1}];
    L.rooms=[[1,6,8,5,'#e0b890','#c08868'],[10,6,7,5,'#a8c0d0','#7890a8'],[1,1,16,4,'#d0c890','#a89860']];
    if(id==='b_ammin'){L.ceil=9*T;L.box(1,1,AW-2,11,'.').box(0,8,AW,1).box(9,1,1,7);L.lights=[{x:4,y:9.8},{x:13,y:9.8},{x:5.4,y:3,dim:1},{x:13.6,y:3,dim:1}];L.rooms=[[1,1,8,7,'#e0b890','#c08868'],[10,1,7,7,'#a8c0d0','#7890a8']]} // la scrivania volante vuole spazio
    L.upst=[{x:6.9,y:11,k:0},{x:11.6,y:11,k:3},{x:14.9,y:11,k:1},{x:8.6,y:5,k:2}];if(id==='b_ammin'){L.upst.pop();L.upst.forEach(u=>u.y=8)}}
  L.start=[2,20];return L}
Object.assign(LEVELS,{
b_portiere(){const L=arena('b_portiere','androne','androne');L.box(4,18,3,1,'=').box(11,18,3,1,'=').box(7,16,4,1,'=');L.decor=[{t:'mail',x:7.5,y:20},{t:'booth',x:13,y:20},{t:'notice',x:3,y:20}];return L},
b_siepe(){const L=arena('b_siepe','giardino','stagno');L.box(6,18,3,1,'=').box(2,16,3,1,'=').box(6,14,3,1,'=');L.amb='#f0c4a8';L.decor=[{t:'tree',x:3.4,y:20,top:7,w:30}];return L},
b_gatto(){const L=arena('b_gatto','nonna','musicista');L.box(3,18,3,1,'=').box(12,18,3,1,'=').box(7,16,4,1,'=');L.decor=[{t:'curtain',x:3,y:20},{t:'cabinet',x:7,y:18,w:4},{t:'sofa',x:7.2,y:20,c:'#a07838'},{t:'picture',x:13,y:20}];return L},
b_idraulico(){const L=arena('b_idraulico','allagato','scatoloni');L.box(4,18,2,1,'=').box(12,18,2,1,'=').box(7,16,4,1,'=');L.fix=[{t:'pipe',x:2.4,y:20},{t:'pipe',x:8.5,y:16},{t:'pipe',x:14.6,y:20}];L.decor=[{t:'bath',x:7.4,y:20},{t:'cabinet',x:3,y:18,w:3}];return L},
b_ispettore(){const L=arena('b_ispettore','lusso','lusso');for(const[x,y,w]of[[3,18,48],[12,18,48],[7,16,64]])L.movers.push({kind:'plat',x:x*T,y:y*T,y0:y*T,w,seal:0});L.decor=[{t:'statue',x:1.4,y:20},{t:'shelfb',x:7.8,y:20},{t:'curtain',x:12,y:20,c:'#c04858'}];return L},
b_ammin(){const L=arena('b_ammin','assemblea','tetto');L.box(2,18,3,1,'=').box(13,18,3,1,'=').box(7,17,4,1,'=');L.decor=[{t:'notice',x:3,y:20},{t:'picture',x:8.3,y:16},{t:'shelfb',x:14,y:20}];return L},
b_general(){const L=arena('b_general','tetto','tetto');L.box(3,18,3,1,'=').box(12,18,3,1,'=').box(7,16,4,1,'=');L.decor=[{t:'antenna',x:2.4,y:20},{t:'tank',x:8.4,y:20},{t:'dish',x:15.2,y:20}];return L}});
// Sprite
const BSPR=(()=>{const L=o=>buildSet({hair:'#808080',hat:'#333',shoes:'#282020',skin:'#e0b088',bw:8,...o},['idle','run','hit','act','wave','crouch']);return{
  b_portiere:L({shirt:'#4870a0',pants:'#303848',hat:'#28406c',kind:'cap',belly:9}),
  b_idraulico:L({shirt:'#e0d8b8',pants:'#3060b0',hat:'#d03030',kind:'cap',belly:9,hair:'#402818'}),
  b_ispettore:L({shirt:'#58585f',pants:'#38383f',kind:3,tie:true,glasses:true,bw:5.8,hair:'#302018'}),
  b_ammin:L({shirt:'#483868',pants:'#302848',kind:'none',tie:true,glasses:true,belly:8,hair:'#282028'}),
  b_general:L({shirt:'#f0e8d8',pants:'#d8ccb8',hat:'#f0b020',kind:'cap',tie:true,belly:9,hair:'#201820',shoes:'#803018'})}})();
const HEDGE=(()=>{const c=mk(190,320),r=seeded(11);for(let i=0;i<26;i++)leaves(c.g,40+r()*150,20+i*11.6,34+r()*14,26,['#1c5434','#2c6c3c','#3c8440'][i%3],r,150);return c})();
function blitS(c,x,y,flip,s){cx.save();cx.translate(Math.round(x*2)/2,Math.round(y*2)/2);cx.scale(flip?-s:s,s);cx.drawImage(c,-c.width/4,-c.height/2,c.width/2,c.height/2);cx.restore()}

function initBoss(L){const k=L.id,hp=[5,6,8][selDiff]+(k==='b_ispettore'?[1,2,0][selDiff]:0),b={k,x:13*T,y:FY,w:22,h:40,hp,max:hp,st:'intro',n:0,d:-1,c:0,inv:0,vx:0,vy:0,shots:[],zones:[],stamps:[],items:[],q:0,healed:false,vuln:false,gone:false,sayT:0};
  L.slip=0;if(k==='b_gatto'){b.w=44;b.h=26}if(k==='b_siepe'){b.x=15*T;b.w=76;b.h=150;b.fl=-1}
  if(k==='b_idraulico')for(const f of L.fix)f.done=true;if(k==='b_ammin')b.y=11*T;return b}
const bossPause=()=>[1.4,1,.72][selDiff];
function bossPhase(b){return b.hp>b.max*2/3?0:b.hp>b.max/3?1:2}
function bGo(b,st){b.st=st;b.n=0}
function bSay(b,s,t=90){b.say=s;b.sayT=t}
function bShot(b,k,x,y,vx,vy,o){b.shots.push({k,x,y,y0:y,vx,vy,g:0,n:0,r:5,life:280,ref:0,delay:0,...o})}
function bossHit(b,n=1){if(b.inv>0||b.hp<=0)return false;b.hp-=n;b.inv=70;hitStop=6;doShake(5);doFlash('#FFF',4);AU.stomp();const y=b.y-b.h/2;sparkType(b.x,y,'#F8D800',14,'star');award(b.x,b.y-b.h-6,250);
  if(b.hp<=0){b.hp=0;b.shots=[];b.zones=[];b.stamps=[];b.items=[];world.foes=[];world.slip=0;for(const h of heroes)h.inv=600;bGo(b,'dead');bSay(b,BOSS_LAST[b.k],200);AU.stop()}return true}
const BOSS_LAST={b_portiere:'VABBÈ, PASSI...',b_siepe:'ERA ORA DI\nUNA POTATINA...',b_gatto:'MIAO.\n(LO DICO A NONNA)',b_idraulico:'SENZA FATTURA\nFACCIO SCONTO!',b_ispettore:'MI MANCA IL\nMODULO B-27...',b_ammin:'L\'ASSEMBLEA\nÈ RINVIATA...',b_general:'PENSAVO A TUTTO\n...MA PER ME!'};
// Le martellate valgono contro ogni boss: 10, 12 o 16 colpi secondo la difficoltà.
// I martelli si ricaricano da soli; il muratore ne porta di più e ricarica prima
const HAMMER_DMG=.5;
function hammerBoss(L,b){if(b.hf>0)b.hf--;
  // a due terzi e a un terzo dell'energia lascia un'arancina (una vita); in difficile solo la prima
  const ph=bossPhase(b);if(ph>(b.gift||0)){b.gift=ph;if(selDiff<2||ph===1){L.pups.push({x:(P.x>AW*T/2?(b.k==='b_siepe'?9:14):3)*T,y:19*T+4,t:'arancina'});floatText(b.x-20,b.y-b.h-16,'ARANCINA!','#f8a840')}}
  const mur=heroes.some(h=>h.ci===0)||selChar===0,cap=startHammers()+(mur?2:0);
  if(hammerCount>=cap)b.load=0;else if((b.load=(b.load||0)+1)>(mur?42:54)*[.8,1,1.3][selDiff]){b.load=0;hammerCount++;AU.sn(520,.03)}
  if(b.k==='b_siepe')return;
  if(b.gone||b.inv>0||b.hf>4)return;for(let j=hammers.length-1;j>=0;j--){const m=hammers[j];if(Math.abs(m.x-b.x)>b.w/2+6||m.y<b.y-b.h-4||m.y>b.y+3)continue;hammers.splice(j,1);
    if(b.st==='fake'){AU.nope();sparkType(m.x,m.y,'#d0a0ff',8,'star');return}
    b.hf=10;if(b.hp<=HAMMER_DMG){bossHit(b,HAMMER_DMG);return}
    b.hp-=HAMMER_DMG;hitStop=2;if(b.k==='b_portiere'&&(b.st==='walk'||b.st==='keys'))b.x=Math.max(T+14,Math.min(AW*T-T-14,b.x+Math.sign(m.vx)*(selDiff===2?3:7)));doShake(1.5);AU.stomp();sparkType(m.x,m.y,'#F8D800',7,'star');award(b.x,b.y-b.h-6,50);return}}
// Lampi da sala giochi: bianco a ogni colpo, rosso sempre più fitto quando sta per cedere
const TINTS=new WeakMap();
function tinted(c,col){let m=TINTS.get(c);if(!m)TINTS.set(c,m={});if(!m[col]){const k=mk(c.width,c.height),g=k.g;g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=col==='#fff'?.85:.6;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);m[col]=k}return m[col]}
const dying=b=>b.st!=='dead'&&b.st!=='intro'&&b.hp>0&&b.hp<=b.max/3;
const blinkPer=b=>b.hp<=b.max/8?10:b.hp<=b.max/4?16:26;
function bossTint(b){if(b.st==='dead')return b.n<130&&frame%10<5?(frame%20<10?'#fff':'#ff3820'):'';if(b.hf>4)return'#fff';return dying(b)&&frame%blinkPer(b)<blinkPer(b)/2?'#ff3820':''}
// ---------- IL PIANO DI SOPRA ----------
function upstairsDecor(L){if(!L.rooms)return;const v=L.id.length%3,a=[['stove',2],['sofa',2],['piano',2]][v],b=[['shelfb',15],['fridge',15.4],['shelfb',15]][v];
  if(L.id==='b_ammin'){L.decor=[...L.decor,{t:'sofa',x:2,y:8,c:'#5878a0'},{t:'picture',x:5.4,y:8},{t:'curtain',x:12.2,y:8,c:'#c8a048'},{t:'shelfb',x:15,y:8}];return}
  L.decor=[...L.decor,{t:a[0],x:a[1],y:11,c:'#5878a0'},{t:'picture',x:5.4,y:11},{t:'curtain',x:12.2,y:11,c:'#c8a048'},{t:b[0],x:b[1],y:11},{t:'bed',x:2.2,y:5,c:'#a05878'},{t:'sofa',x:10.4,y:5,c:'#588858'}]}
// Ciò che cade si vede solo dal soffitto in giù: prima c'è l'avviso a terra
const aboveCeil=(L,o)=>!!L.ceil&&o.y<L.ceil+6;
// ...e dal punto del soffitto da cui sbucherà scendono polvere e calcinacci
function ceilDust(L,x){if(!L.ceil)return;const y=L.ceil; // crepa nel soffitto, calcinacci che scendono e un filo di polvere
  cx.fillStyle='#20141c';cx.fillRect(x-8,y,16,3);cx.fillRect(x-4,y+3,8,2);cx.fillRect(x-1,y+5,3,2);cx.fillStyle='#f84028';cx.fillRect(x-8,y,16,1);
  cx.fillStyle='#fff4e0';cx.globalAlpha=.16;cx.fillRect(x-4,y+5,8,56);cx.globalAlpha=.1;cx.fillRect(x-7,y+5,14,34);
  for(let i=0;i<7;i++){const k=(frame*2.5+i*13)%64;cx.globalAlpha=1-k/64;cx.fillStyle=i%3?'#fff4e0':'#c8a888';cx.fillRect(x-8+i*2.6,y+5+k,i&1?2:3,i&1?3:2)}cx.globalAlpha=1}
function groundSlam(x){sparkType(x,FY,'#e8dcc8',8,'dust');doShake(3);AU.stomp()}

const BRAIN={
b_portiere(L,b,ph,hx){switch(b.st){
  case'walk':b.d=hx>b.x?1:-1;b.x+=b.d*(selDiff===2?.55:.45);if(b.n>(selDiff===2?65:85)*bossPause())bGo(b,b.c++%2?'mop0':'keys');break;
  case'keys':b.d=hx>b.x?1:-1;if(b.n===1)bSay(b,'LEI DOVE VA?',50);
    if(b.n%46===30){const m=selDiff===2?ph:Math.min(ph,1);for(let i=0;i<=m;i++)bShot(b,'keys',b.x,b.y-38,(hx-b.x)/52*(1+(i-m/2)*.4),-3,{g:.12});AU.throwH()}if(b.n>50+ph*40)bGo(b,'walk');break;
  case'mop0':b.d=hx>b.x?1:-1;if(b.n===1){bSay(b,'HO APPENA LAVATO!',60);AU.warn()}if(b.n>(selDiff===2?38:52)){b.run=ph===2&&selDiff===2?2:1;bGo(b,'mop')}break;
  case'mop':b.x+=b.d*(selDiff===2?1.9+ph*.3:1.7+ph*.15);L.slip=selDiff===2?260:110;if(b.x<T+14||b.x>AW*T-T-14){b.x=Math.max(T+14,Math.min(AW*T-T-14,b.x));b.d*=-1;if(--b.run<=0)bGo(b,'tired')}break;
  case'tired':b.vuln=true;if(b.n===1)bSay(b,'UFF... LA SCHIENA',70);if(b.n>(selDiff===2?150:200))bGo(b,'walk');break}},
b_siepe(L,b,ph,hx){for(let i=L.foes.length-1;i>=0;i--){const f=L.foes[i];if(f.n>(selDiff<2?360:480)){sparkType(f.x+6,f.y+6,'#e0e8f0',8,'dust');L.foes.splice(i,1)}}
  switch(b.st){
  case'walk':if(b.n>45*bossPause()){const a=b.c++%3;bGo(b,a===0?'vine':a===1?'thorn':'wasp')}break;
  case'vine':if(b.n%34===1&&b.n<34*(2+ph)){b.zones.push({k:'vine',x:Math.min(hx,11.4*T),w:16,h:58,warn:selDiff<2?54:42,on:36,n:0});AU.warn()}if(b.n>34*(2+ph)+50)bGo(b,'open');break;
  case'thorn':if(b.n===34||(ph===2&&b.n===62)){const a0=Math.atan2(P.y+10-(FY-70),hx-12.4*T);for(let i=-1-(ph>0);i<=1+(ph>0);i++)bShot(b,'thorn',12.4*T,FY-70,Math.cos(a0+i*.3)*1.7,Math.sin(a0+i*.3)*1.7,{r:3});AU.throwH()}if(b.n>90)bGo(b,'open');break;
  case'wasp':if(b.n===20&&L.foes.length<(selDiff<2?1:Math.min(2,1+ph))){const f={t:'wasp',x:11,y:11+b.c%4};initFoe(f);L.foes.push(f)}if(b.n>50)bGo(b,'open');break;
  case'open':if(b.n===1){b.fl=selDiff<2?(b.c+2)%3:(b.c+Math.floor(b.c/3))%3;AU.sel()}if(b.n>((selDiff<2?210:150)-ph*15)){b.fl=-1;bGo(b,'walk')}break}},
b_gatto(L,b,ph,hx){switch(b.st){
  case'walk':b.d=hx>b.x?1:-1;b.x+=b.d*.6;if(b.n>55*bossPause()){const a=b.c++%3;bGo(b,a===0?'charge0':a===1?'leap0':'yarn')}break;
  case'charge0':if(b.n===1){b.d=hx>b.x?1:-1;AU.warn();bSay(b,'MRRRR...',40)}if(b.n>(selDiff===2?42:50))bGo(b,'charge');break;
  case'charge':b.x+=b.d*(2.7+ph*.25);if(b.x<T+23||b.x>AW*T-T-23){b.x=Math.max(T+23,Math.min(AW*T-T-23,b.x));groundSlam(b.x+b.d*20);bGo(b,'dizzy');bossHit(b)}break;
  case'dizzy':b.vuln=true;if(b.n>115)bGo(b,'walk');break;
  case'leap0':if(b.n>32){b.vy=-4.5;b.vx=Math.max(-2.5,Math.min(2.5,(hx-b.x)/47));b.d=b.vx>0?1:-1;bGo(b,'leap')}break;
  case'leap':b.vy+=GRAV;b.x=Math.max(T+23,Math.min(AW*T-T-23,b.x+b.vx));b.y+=b.vy;if(b.y>=FY){b.y=FY;b.vy=0;groundSlam(b.x);for(let i=0;i<=ph;i++)bShot(b,'vase',Math.max(24,Math.min(AW*T-24,hx+(i%2?-1:1)*i*30)),4*T,0,1,{g:.12,delay:34+i*12,r:6});bGo(b,'walk')}break;
  case'yarn':if(b.n===28||(ph>0&&b.n===64)){b.d=hx>b.x?1:-1;bShot(b,'yarn',b.x+b.d*18,FY-14,b.d*(1.5+ph*.2),-1.5,{g:.15,roll:true,r:7,ref:1,life:360,c:b.n});AU.throwH()}if(b.n>95)bGo(b,'walk');break}},
b_idraulico(L,b,ph,hx){switch(b.st){
  case'walk':b.gone=false;b.d=hx>b.x?1:-1;if(b.n===1){bSay(b,b.c?'SCUSI IL RITARDO':'CHI HA CHIAMATO?',60);puff(b)}if(b.n>50*bossPause())bGo(b,'throw');break;
  case'throw':b.d=hx>b.x?1:-1;if(b.n%52===26){const low=(b.c+b.n)%104<52;bShot(b,'wrench',b.x+b.d*14,FY-(low?21:24),b.d*2.6,0,{ax:-b.d*.028,r:5,life:230});AU.throwH()}if(b.n>52*(1+ph))bGo(b,'break');break;
  case'break':if(b.n===24){const ok=L.fix.filter(f=>f.done);for(let i=0;i<(ph?2:1)&&ok.length;i++){const f=ok.splice((b.c*7+i*3)%ok.length,1)[0];f.done=false;f.prog=0;sparkType(f.px+8,f.py-12,'#80d0f0',14,'paint')}b.c++;AU.shutter();doShake(3)}if(b.n>50)bGo(b,'jets');break;
  case'jets':if(b.n%32===1&&b.n<32*(1+ph)){b.zones.push({k:'jet',x:hx,w:14,h:74,warn:40,on:34,n:0});AU.warn()}if(b.n===32*(1+ph))bSay(b,'PASSO DOMANI!',60);if(b.n>32*(1+ph)+56){puff(b);bGo(b,'gone')}break;
  case'gone':b.gone=true;if(b.n>(L.fix.some(f=>!f.done)?270:50)*(selDiff===2?.8:1)){b.x=hx>AW*T/2?3*T:15*T;bGo(b,'walk')}break}},
b_ispettore(L,b,ph,hx){switch(b.st){
  case'walk':b.d=hx>b.x?1:-1;{const go=Math.abs(hx-b.x)<80?-b.d:0;b.x=Math.max(2*T,Math.min((AW-2)*T,b.x+go*.7));b.mv=!!go}if(b.n>58*bossPause()){const a=b.c++%3;bGo(b,a===2?(ph?'tape':'paper'):a===0?'stamp':'paper')}break;
  case'stamp':if(b.n===1)bSay(b,'RESPINTO!',50);if(b.n%48===10&&b.n<48*(1+ph)+10){b.stamps.push({x:Math.max(26,Math.min(AW*T-26,hx)),y:2*T,st:'warn',n:0});AU.warn()}if(b.n>48*(1+ph)+70)bGo(b,'walk');break;
  case'paper':b.d=hx>b.x?1:-1;if(b.n%34===16&&b.n<34*(2+ph)+16){const hi=Math.floor(b.n/34)%2===0;bShot(b,'paper',b.x+b.d*12,FY-(hi?23:7),b.d*(1.7+ph*.15),0,{r:4,wave:1.5});AU.sel()}if(b.n>34*(2+ph)+40)bGo(b,'walk');break;
  case'tape':if(b.n===1)bSay(b,'RIPIANO CHIUSO:\nMANCA IL TIMBRO!',70);if(b.n===30){const m=L.movers.filter(m=>!m.seal);if(m.length)m[b.c%m.length].seal=360;AU.shutter()}if(b.n>50)bGo(b,'walk');break}},
b_ammin(L,b,ph,hx){b.x=AW*T/2+Math.sin(b.t*(.011+ph*.003))*88;b.d=hx>b.x?1:-1;
  const spots=[[2.5,20],[3.5,18],[9,17],[14.5,18],[15.5,20],[7,20],[11,20]];
  if(b.items.length<2&&b.t%100===0){const s=spots[(b.t/100*3+b.c)%spots.length];if(!b.items.some(i=>i.x===s[0]*T))b.items.push({x:s[0]*T,y:s[1]*T-10,n:0})}
  for(let i=b.items.length-1;i>=0;i--){const it=b.items[i];it.n++;if(heroes.some(h=>Math.abs(it.x-h.x-5)<13&&Math.abs(it.y-h.y-11)<18)){b.items.splice(i,1);b.q++;AU.ding();floatText(it.x-14,it.y-14,'DELEGA '+b.q+'/3','#58f070');if(b.q>=3){b.q=0;b.inv=0;bSay(b,'IL QUORUM?!',80);bossHit(b,2);if(b.st!=='dead')bGo(b,'walk');return}}}
  if(!b.healed&&b.hp<=b.max/3){b.healed=true;b.hp+=2;b.inv=90;bSay(b,'RINVIATA ALLA\nPROSSIMA SEDUTA!',130);AU.nope();doFlash('#a060ff',6);bGo(b,'walk');return}
  switch(b.st){case'walk':if(b.n>62*bossPause()){bGo(b,b.c++%2?'mille':'verbali')}break;
  case'verbali':if(b.n===1)bSay(b,'PUNTO '+b.c+': SPESE',50);if(b.n%30===20){const a=Math.atan2(P.y+10-b.y,hx-b.x);for(let i=-1;i<=1;i++)bShot(b,'paper',b.x,b.y+4,Math.cos(a+i*.34)*(1.4+ph*.12),Math.sin(a+i*.34)*(1.4+ph*.12),{r:4});AU.throwH()}if(b.n>30*(1+ph)+15)bGo(b,'walk');break;
  case'mille':if(b.n===1){bSay(b,'RIPARTO MILLESIMI',60);for(let i=0;i<3+ph;i++)bShot(b,'mille',i===0?hx:28+((b.c*53+i*71)%(AW*T-56)),4*T,0,1.2,{g:.09,delay:46+i*16,r:7,v:[37,112,8,254,66][i]})}if(b.n>120)bGo(b,'walk');break}}};
// Scappa con la valigia: quando gli si apre deve fermarsi a raccogliere i soldi
BRAIN.b_general=(L,b,ph,hx)=>{const spill=()=>{groundSlam(b.x);sparkType(b.x,b.y-14,'#70d880',18,'confetti');AU.shutter();bGo(b,'grab')};
  if(b.st==='flee'||b.st==='flee0')for(let j=hammers.length-1;j>=0;j--)if(Math.abs(hammers[j].x-b.x)<20&&Math.abs(hammers[j].y-b.y+18)<26){hammers.splice(j,1);spill();return}
  // ultima carta: un cavillo lo protegge finché non si trovano le carte giuste
  if(!b.healed&&b.hp<=b.max/3){b.healed=true;b.items=[{x:((selDiff===2?hx>AW*T/2:hx<b.x)?2.6:15.4)*T,y:FY-10,n:0}];b.shots=[];AU.nope();doFlash('#a060ff',6);bSay(b,'HO UN CAVILLO!\nNON MI TOCCATE',150);bGo(b,'fake');return}
  switch(b.st){
  case'walk':b.d=hx>b.x?1:-1;if(b.n>52*bossPause())bGo(b,['bill','flee0','gratis','flee0'][b.c++%4]);break;
  case'bill':b.d=hx>b.x?1:-1;if(b.n===1)bSay(b,'PREVENTIVO X10!',60);if(b.n%44===26){for(let i=0;i<=Math.min(1,ph);i++)bShot(b,'bill',b.x+b.d*10,b.y-34,(hx-b.x)/54*(1+i*.45),-3.1,{g:.115,r:6});AU.throwH()}if(b.n>44*(2+ph))bGo(b,'walk');break;
  case'gratis':if(b.n===1){bSay(b,'PENSO A TUTTO IO!',70);for(let i=0;i<3+ph;i++)bShot(b,'credit',i===0?hx:28+((b.c*61+i*67)%(AW*T-56)),4*T,0,1.1,{g:.085,delay:48+i*15,r:7})}if(b.n>125)bGo(b,'walk');break;
  case'flee0':if(b.n===1){b.d=b.x>AW*T/2?-1:1;bSay(b,'TORNO SUBITO!',50);AU.warn()}if(b.n>40){b.run=ph===2?2:1;bGo(b,'flee')}break;
  case'flee':b.x+=b.d*(2.2+ph*.3);if(b.x<T+16||b.x>AW*T-T-16){b.x=Math.max(T+16,Math.min(AW*T-T-16,b.x));b.d*=-1;if(--b.run<=0)spill()}break;
  case'fake':if(b.n%80===50){bShot(b,'bill',b.x,b.y-34,(hx-b.x)/54,-3.1,{g:.115,r:6});AU.throwH()}b.d=hx>b.x?1:-1;
    if(b.items.length&&heroes.some(h=>Math.abs(b.items[0].x-h.x-5)<13&&Math.abs(b.items[0].y-h.y-11)<20)){b.items=[];AU.ding();floatText(b.x-30,b.y-60,'LE CARTE GIUSTE!','#58f070');bSay(b,'QUELLE SONO...\nIN REGOLA?!',80);spill()}break;
  case'grab':b.vuln=true;if(b.n===2&&!b.sayT)bSay(b,'LA MIA VALIGIA!',80);if(b.n>135)bGo(b,'walk');break}};
function puff(b){sparkType(b.x,b.y-20,'#e0e8f0',22,'dust');AU.throwH()}

function updateBoss(L){useNear(L.boss.x,L.boss.y);const b=L.boss,hx=P.x+P.w/2,ph=bossPhase(b);b.n++;b.t=(b.t||0)+1;if(b.inv>0)b.inv--;if(b.sayT>0)b.sayT--;if(L.slip>0)L.slip--;b.vuln=false;
  for(const m of L.movers)if(m.kind==='plat'){if(m.seal>0)m.seal--;m.off=m.seal>0&&m.seal<320}
  if(b.st==='intro'){if(b.n===70)bSay(b,BOSS_HI[b.k],110);if(b.n>150)bGo(b,'walk');return}
  if(b.st==='dead'){if(b.n%9===0&&b.n<120){sparkType(b.x+(Math.random()-.5)*b.w,b.y-Math.random()*b.h,['#F8D800','#F87830','#FFF'][b.n%3],10,'star');AU.stomp();doShake(3)}if(b.n>170)finishBoss(L);return}
  BRAIN[b.k](L,b,ph,hx);if(b.st==='dead')return;hammerBoss(L,b);if(b.st==='dead')return;
  if(dying(b)&&!b.gone){if(b.t%14===0)sparkType(b.x+(Math.random()-.5)*b.w,b.y-b.h*(.5+Math.random()*.5),'#706878',2,'dust');if(b.t%(blinkPer(b)*3)===0)AU.sn(740,.03)}
  // rifornimento di martelli per chi ne ha bisogno
  if(b.k==='b_siepe'&&hammerCount<2&&!L.pups.some(p=>p.t==='hammer')&&b.t%120===0){L.pups.push({x:(b.t/120%2?3:7)*T,y:19*T+4,t:'hammer'})}
  if(b.k==='b_siepe'&&b.fl>=0){const fx=12.5*T,fy=FY-[20,62,104][b.fl];for(let j=hammers.length-1;j>=0;j--)if(Math.hypot(hammers[j].x-fx,hammers[j].y-fy)<17){hammers.splice(j,1);if(bossHit(b,2)){b.fl=-1;if(b.st==='dead')return;bGo(b,'walk')}}}
  // timbri
  for(let i=b.stamps.length-1;i>=0;i--){const s=b.stamps[i];s.n++;
    if(s.st==='warn'){if(s.n>44)s.st='fall'}
    else if(s.st==='fall'){s.y+=6.5;each(()=>{const hx=P.x+5;if(Math.abs(s.x-hx)<17&&s.y>P.y&&s.y-34<P.y+P.h)hurt(hx<s.x?-1.8:1.8)});if(s.y>=FY){s.y=FY;s.st='stuck';s.n=0;groundSlam(s.x)}}
    else if(s.st==='stuck'){for(let j=hammers.length-1;j>=0;j--)if(Math.abs(hammers[j].x-s.x)<16&&hammers[j].y>FY-36){hammers.splice(j,1);launchStamp(s)}if(s.n>210)b.stamps.splice(i,1)}
    else{const a=Math.atan2(b.y-22-s.y+14,b.x-s.x);s.x+=Math.cos(a)*4.5;s.y+=Math.sin(a)*4.5;s.rot+=.3;if(Math.hypot(b.x-s.x,b.y-22-s.y+14)<16){b.stamps.splice(i,1);b.inv=0;bossHit(b);bSay(b,'AHI! IL PROTOCOLLO!',60);if(b.st==='dead')return}}
    if(state!=='inside')return}
  for(let i=b.zones.length-1;i>=0;i--){const z=b.zones[i];z.n++;if(z.n>=z.warn&&z.n<z.warn+z.on){each(()=>{const hx=P.x+5;if(Math.abs(z.x-hx)<z.w/2+4&&P.y+P.h>FY-z.h)hurt(hx<z.x?-1.8:1.8)});if(state!=='inside')return}if(z.n>=z.warn+z.on)b.zones.splice(i,1)}
  for(let i=b.shots.length-1;i>=0;i--){const s=b.shots[i];if(s.delay>0){s.delay--;continue}s.n++;s.vx+=s.ax||0;s.vy+=s.g;s.x+=s.vx;s.y+=s.vy;if(s.wave)s.y=s.y0+Math.sin(s.n*.15)*s.wave;let dead=s.n>s.life;
    if(s.y+s.r>FY&&!s.wave){if(s.roll){s.y=FY-s.r;s.vy=0}else{dead=true;sparkType(s.x,FY-2,s.k==='vase'?'#d07c48':'#d8d0c8',6,'dust');if(s.k!=='paper')AU.sn(140,.05)}}
    if(s.x<T+s.r||s.x>(AW-1)*T-s.r){if(s.ref-->0)s.vx*=-1;else dead=true}
    each(()=>{if(!dead&&s.x>P.x-s.r+1&&s.x<P.x+P.w+s.r-1&&s.y>P.y-s.r+2&&s.y<P.y+P.h+s.r-2){dead=true;hurt(Math.sign(s.vx||P.x+5-s.x)*1.8)}});if(state!=='inside')return;
    if(dead)b.shots.splice(i,1)}
  // contatto col boss
  if(b.gone||b.k==='b_ammin')return;const x0=b.k==='b_siepe'?12.4*T:b.x-b.w/2+3,x1=b.x+b.w/2-3,top=b.y-b.h+3;
  each(()=>{const hx=P.x+5;if(P.stun<=0&&P.x+P.w>x0&&P.x<x1&&P.y+P.h>top&&P.y<b.y){
    if(b.k!=='b_siepe'&&P.vy>.4&&!P.onG&&P.y+P.h<b.y-b.h*.42){P.vy=kd('j')?-4.2:-3.2;P.jumping=false;P.vx=(hx<b.x?-1:1)*1.6;if(b.vuln){if(bossHit(b,b.k==='b_portiere'&&selDiff<2?1.5:1)&&b.st!=='dead')bGo(b,'walk')}else{AU.nope();sparkType(hx,P.y+P.h,'#c0c8d0',5,'dust')}}
    else if(!b.vuln)hurt(hx<(b.k==='b_siepe'?x0+20:b.x)?-2.2:2.2)}})}
const BOSS_HI={b_portiere:'CHI CERCA?\nQUI NON SI PASSA',b_siepe:'NON MI POTANO\nDAL 1987...',b_gatto:'MIAO?',b_idraulico:'È UN LAVORETTO\nDA DUE MINUTI',b_ispettore:'FAVORISCA I\nDOCUMENTI',b_ammin:'DICHIARO APERTA\nL\'ASSEMBLEA!',b_general:'SORPRESA! SOTTO\nC\'ERO SEMPRE IO!'};
function launchStamp(s){s.st='fly';s.y-=8;s.rot=0;AU.hammer();hitStop=3;sparkType(s.x,s.y-16,'#F8D800',8,'star')}
// Tasto azione vicino a un timbro a terra: lo si rispedisce
function bossAct(L){const b=L.boss;if(!b)return false;const s=b.stamps.find(s=>s.st==='stuck'&&Math.abs(s.x-P.x-5)<28&&Math.abs(P.y+P.h-FY)<20);if(!s)return false;P.actT=10;P.actMaxT=10;P.actRef=null;P.face=s.x>P.x?1:-1;launchStamp(s);return true}
function bossFix(L){const b=L.boss;if(!b||b.k!=='b_idraulico')return;b.inv=0;bSay(b,'MA ERA QUASI ROTTO!',70);const g=b.gone;b.gone=false;if(g)b.x=P.x<AW*T/2?15*T:3*T;bossHit(b);if(b.st!=='dead'&&g)b.gone=true}
function finishBoss(L){const prize=[20,30,60][selDiff];lvCoins+=prize;score+=2000;save.boss[L.id]=Math.max(save.boss[L.id]||0,selDiff+1);save.coins+=lvCoins;writeSave();res={boss:true,prize:lvCoins};saveHi();state='idone';resT=0;AU.win()}
function afterResult(){if(takeDetour())return;if(world.id==='b_general'){startFinale();return}if(NEXT_BOSS[world.id]){enterBoss(NEXT_BOSS[world.id]);return}const k=bossOf(world.id);if(!world.boss&&k&&!save.boss[k])enterBoss(k);else if(onPath)goNext();else enterHub(world.from||world.id)}
function enterBoss(k){lives=maxLives();hammerCount=Math.max(hammerCount,startHammers());enterLevel(k)}
// Livello finito ma boss ancora in piedi: la porta porta da lui
function enterRoom(id){const k=bossOf(id);if(k&&save.done[id]&&!save.boss[k])enterBoss(k);else enterLevel(id)}

// ---------- DISEGNO ----------
function drawBoss(L){const b=L.boss,tc=bossTint(b),tn=c=>tc?tinted(c,tc):c,B=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)},S=BSPR[b.k],f=(a,s)=>S[a][Math.floor(frame/s)%S[a].length],bl=b.inv>0&&b.st!=='dead'&&frame%6<3;
  if(L.slip>0){cx.globalAlpha=Math.min(.55,L.slip/100);for(let x=T;x<(AW-1)*T;x+=6)B(x,FY-1+Math.sin(x)*.5,5,2,x%5?'#b8e8f8':'#fff');cx.globalAlpha=1}
  for(const m of L.movers)if(m.kind==='plat'){cx.globalAlpha=m.off?.3:1;B(m.x,m.y,m.w,7,'#604020');B(m.x,m.y,m.w,2,'#f0d070');B(m.x,m.y+5,m.w,1,'#c8a050');cx.globalAlpha=1;if(m.seal>0)for(let i=0;i<m.w;i+=8){B(m.x+i,m.y-2+(frame%8<4&&!m.off?1:0),4,5,'#f0f0f0');B(m.x+i+4,m.y-2+(frame%8<4&&!m.off?1:0),4,5,'#e03030')}}
  for(const z of b.zones){const on=z.n>=z.warn;if(!on){if(frame%8<5){B(z.x-z.w/2,FY-3,z.w,3,z.k==='jet'?'#80e0ff':'#a8e060');ptxt('!',z.x-2,FY-16,'#f84028')}}
    else{const k=Math.min(1,(z.n-z.warn)/6)*Math.min(1,(z.warn+z.on-z.n)/6),h=z.h*k;
      if(z.k==='jet')for(let i=0;i<22;i++){const q=(frame*3+i*11)%Math.max(8,h);B(z.x-5+(i*7%10),FY-q,3,4,i%3?'#80d0f0':'#e8ffff')}
      else for(let i=0;i<h;i+=1){const w=7*(1-i/z.h)+2,o=Math.sin(i*.15)*3;B(z.x-w/2+o,FY-i,w,1,'#2c6030');B(z.x-w/2+o+1,FY-i,w*.35,1,'#78b848');if(i%9===4){B(z.x-w/2+o-3,FY-i,3,1.5,'#f0e0c0');B(z.x+w/2+o,FY-i-2,3,1.5,'#f0e0c0')}}}}
  if(!b.gone){cx.save();if(bl)cx.globalAlpha=.45;const ded=b.st==='dead',jx=ded&&b.n<130?(frame&2)-1:0;
    if(b.k==='b_siepe'){const sw=Math.sin(frame*.04)*1.5;cx.drawImage(tn(HEDGE),b.x-52+sw+jx,FY-158+(ded?Math.min(120,b.n):0),95,160-(ded?Math.min(120,b.n):0));
      if(!ded){for(const e of[0,1]){const X=b.x-22+e*26+sw,Y=FY-128;cx.fillStyle='#0c1c14';cx.beginPath();cx.ellipse(X,Y,9,7,0,0,7);cx.fill();B(X-3+b.d*2,Y-3,6,6,'#f8e040');B(X-1+b.d*3,Y-2,2.5,4,'#a01010');B(X-9,Y-9+(e?0:0),18,3,'#183c20')}
        const m=b.st==='thorn'?12:5;B(b.x-22+sw,FY-108,30,m,'#0c1c14');for(let i=0;i<5;i++)B(b.x-21+i*6+sw,FY-108,3,4,'#f0e8c8');
        [20,62,104].forEach((q,i)=>{const X=12.5*T,Y=FY-q,o=b.fl===i;if(o){const c=frame%20<10?'#ff70b0':'#ff98c8';for(let a=0;a<6;a++){cx.fillStyle=c;cx.beginPath();cx.arc(X+Math.cos(a*1.05+frame*.02)*8,Y+Math.sin(a*1.05+frame*.02)*8,5,0,7);cx.fill()}cx.fillStyle='#f8d840';cx.beginPath();cx.arc(X,Y,5.5,0,7);cx.fill()}else{B(X-4,Y-5,8,10,'#48883c');B(X-2,Y-7,4,6,'#d05890')}})}}
    else if(b.k==='b_gatto'){const A=FOE,c=b.st==='charge0'||b.st==='leap0'?A.catSit[0]:b.st==='leap'?A.catLeap[0]:b.st==='dizzy'||ded||b.st==='yarn'||b.st==='intro'?A.catSit[0]:A.cat[Math.floor(frame/(b.st==='charge'?2:6))%6];blitS(tn(c),b.x+((b.st==='charge0'||b.st==='leap0')?(frame&2)-1:0)+jx,b.y+2,b.d<0,2.1);B(b.x+b.d*12-7,b.y-22,14,3,'#d02040');B(b.x+b.d*12-2,b.y-19,4,4,'#f8d040')}
    else if(b.k==='b_ammin'){const X=b.x+jx,Y=b.y;blitS(tn(ded?S.hit[0]:b.st==='walk'?S.idle[0]:f('act',9)),X,Y+20,b.d<0,1.45);B(X-27,Y,54,5,'#d09050');B(X-27,Y,54,1.5,'#f0c080');B(X-24,Y+5,48,15,'#7c4c2c');B(X-22,Y+7,44,11,'#98603c');B(X-15,Y+7,30,11,'#f0e8d0');ptxt('AMM.',X,Y+9,'#302018',{al:'c',sh:null});B(X-20,Y-7,12,7,'#f8f4e8');B(X-19,Y-9,12,7,'#e8e0c8');B(X-18,Y+20,36,3,'#404858');for(const q of[-13,11])B(X+q,Y+23+Math.sin(frame*.5)*1,3,4,frame%4<2?'#ffb040':'#fff0a0')}
    else{let c;const mv=b.st==='mop'||b.st==='flee'||(b.st==='walk'&&(b.k==='b_portiere'||b.mv));c=ded||b.st==='tired'?S.hit[0]:b.st==='grab'?S.crouch[0]:b.st==='fake'?f('wave',14):mv?f('run',b.st==='mop'||b.st==='flee'?3:7):['keys','throw','stamp','tape','break','paper','bill'].includes(b.st)?f('act',8):b.st==='jets'?f('wave',8):f('idle',16);
      blitS(tn(c),b.x+jx,b.y+2,b.d<0,1.5);
      if(b.st==='mop'||b.st==='mop0'){const X=b.x+b.d*17;cx.strokeStyle='#a87848';cx.lineWidth=2;cx.beginPath();cx.moveTo(b.x+b.d*4,b.y-24);cx.lineTo(X,b.y-4);cx.stroke();B(X-7,b.y-5+(b.st==='mop0'?(frame&2):0),14,5,'#e8e8f0');for(let i=0;i<5;i++)B(X-7+i*3,b.y-1,2,2,'#a0b8c8')}
      if(b.k==='b_general')drawGeneral(b,ded,B);
      if(b.k==='b_ispettore'){B(b.x+b.d*8-4,b.y-22,9,11,'#a06838');B(b.x+b.d*8-3,b.y-20,7,8,'#fff')}}
    if(b.st==='tired'||b.st==='dizzy'||b.st==='grab')for(let i=0;i<4;i++){const a=frame*.12+i*1.57;ptxt('*',b.x-2+Math.cos(a)*15,b.y-b.h-8+Math.sin(a)*4,'#f8d848')}
    cx.restore()}
  for(const s of b.stamps){const X=s.x,Y=s.y;if(s.st==='warn'||(s.st==='fall'&&aboveCeil(L,s))){ceilDust(L,X);if(frame%8<5){cx.globalAlpha=.5;B(X-16,FY-3,32,3,'#e03030');cx.globalAlpha=1;ptxt('!',X-2,FY-16,'#f84028')}continue}cx.save();cx.translate(X,Y-17);if(s.rot)cx.rotate(s.rot);B(-5,-19,10,20,'#5c3420');B(-4,-18,4,18,'#b87848');cx.fillStyle='#b87848';cx.beginPath();cx.arc(0,-18,7,0,7);cx.fill();B(-16,1,32,11,'#5c3420');B(-15,2,30,5,'#c88850');B(-16,12,32,5,'#c02030');cx.restore();if(s.st==='stuck')say((padUI()?'B':isMobile?'TOCCA':shared()?'X/G':'X')+': RISPEDISCI',X,Y-40)}
  for(const it of b.items){const y=it.y+Math.sin(frame*.1+it.x)*2;B(it.x-7,y-9,14,17,'#140c1c');B(it.x-6,y-8,12,15,frame%30<15?'#fffbe0':'#ffe890');B(it.x-4,y-5,8,1.5,'#806850');B(it.x-4,y-2,8,1,'#a89878');B(it.x-1,y+1,5,4,'#30a850')}
  for(const s of b.shots){if(s.delay>0||aboveCeil(L,s)){ceilDust(L,s.x);if(frame%8<5){B(s.x-7,FY-2,14,2,'#f84028');ptxt('!',s.x-2,FY-14,'#f84028')}continue}cx.save();cx.translate(Math.round(s.x*2)/2,Math.round(s.y*2)/2);
    switch(s.k){case'keys':cx.rotate(s.n*.25);cx.strokeStyle='#f0c840';cx.lineWidth=1.5;cx.beginPath();cx.arc(0,-3,3.5,0,7);cx.stroke();for(const a of[-3,0,3]){B(a-1,0,2,7,a?'#c0c8d0':'#f0c840');B(a,5,2.5,1.5,a?'#c0c8d0':'#f0c840')}break;
      case'thorn':cx.rotate(Math.atan2(s.vy,s.vx));B(-6,-1.5,12,3,'#8c5838');B(3,-1,5,2,'#fff0d0');break;
      case'vase':B(-6,-7,12,14,'#5c2c18');B(-5,-6,10,12,'#d07c48');B(-7,-8,14,3,'#e89860');B(-3,-13,2,6,'#48983c');B(1,-15,2,8,'#68b848');B(0,-17,4,4,'#f8d040');break;
      case'yarn':cx.rotate(s.x*.12);cx.fillStyle='#701838';cx.beginPath();cx.arc(0,0,8,0,7);cx.fill();cx.fillStyle='#e04878';cx.beginPath();cx.arc(0,0,7,0,7);cx.fill();cx.strokeStyle='#ff98b8';cx.lineWidth=1;for(const a of[2,4,6]){cx.beginPath();cx.arc(-3,-2,a,0,2.4);cx.stroke()}break;
      case'wrench':cx.rotate(s.n*.35);B(-7,-1.5,12,3.5,'#c03030');B(3,-5,6,4,'#c0c8d0');B(3,2,6,3.5,'#c0c8d0');B(3,-2,3,5,'#909aa8');break;
      case'paper':cx.rotate(Math.sin(s.n*.2)*.4);B(-6,-5,12,10,'#403848');B(-5,-4,10,8,'#fffaf0');B(-3,-2,6,1,'#807060');B(-3,0,6,1,'#807060');B(1,1,3,2,'#e03030');break;
      case'bill':cx.rotate(Math.sin(s.n*.18)*.35);B(-8,-9,16,18,'#403848');B(-7,-8,14,16,'#fffaf0');B(-7,-8,14,4,'#d03030');ptxt('X10',0,-1,'#302038',{al:'c',sh:null});break;
      case'credit':B(-12,-7,24,14,'#184828');B(-11,-6,22,12,'#58b868');B(-11,-6,22,2,'#a8f0b0');ptxt('0%',0,-3,'#103018',{al:'c',sh:null});break;
      case'mille':B(-11,-7,22,14,'#38204c');B(-10,-6,20,12,'#a060d8');B(-10,-6,20,2,'#d8a0ff');ptxt(s.v,0,-3,'#fff',{al:'c',sh:null});break}
    cx.restore()}}
function drawGeneral(b,ded,B){const X=b.x,Y=b.y,open=b.st==='grab'||ded;
  if(open){for(let i=0;i<9;i++){const x=X-26+i*6.5,y=Y-3-(i*7%5);B(x,y,7,4,'#184828');B(x+.5,y+.5,6,3,i%2?'#58b868':'#88e098')}const q=X-b.d*19;B(q-9,Y-9,18,9,'#38201c');B(q-8,Y-8,16,7,'#844030');B(q-9,Y-17,18,8,'#38201c');B(q-8,Y-16,16,6,'#d8b080')}
  else{const s=b.st==='flee'?Math.sin(frame*.6)*2:0,q=X-b.d*14;B(q-9,Y-19+s,18,14,'#38201c');B(q-8,Y-18+s,16,12,'#844030');B(q-8,Y-18+s,16,2,'#c07050');B(q-3,Y-22+s,6,3,'#38201c');B(q-1.5,Y-13+s,3,3,'#f8d048');if(b.st==='flee'&&frame%3===0)sparkType(q,Y-14,'#70d880',1,'confetti')}
  if(b.st==='fake'){const y=Y-46+Math.sin(frame*.1)*2;B(X-24,y-16,48,24,'#140c1c');B(X-23,y-15,46,22,'#e8d0ff');B(X-23,y-15,46,3,'#a060d8');ptxt('CAVILLO',X,y-9,'#482068',{al:'c',sh:null});ptxt('N. 0',X,y,'#c03050',{al:'c',sh:null});cx.globalAlpha=.25+.12*Math.sin(frame*.2);cx.strokeStyle='#d0a0ff';cx.lineWidth=2;cx.beginPath();cx.arc(X,Y-22,30,0,Math.PI*2);cx.stroke();cx.globalAlpha=1}}
function drawBossSay(b){if(b.sayT>0&&b.say)say(b.say,b.k==='b_siepe'?b.x-10:b.x,b.y-(b.k==='b_siepe'?152:b.h+12),'#701828')}
function drawBossBar(b){const w=112,x=W-w-5;ptxt(BOSS_SHORT[b.k],4,16,'#f8b0a0');cx.fillStyle='#140c1c';cx.fillRect(x-1,15,w+2,8);cx.fillStyle='#583048';cx.fillRect(x,16,w,6);const c=['#f05038','#f89030','#58d860'][2-bossPhase(b)];cx.fillStyle=dying(b)&&frame%blinkPer(b)<blinkPer(b)/2?'#fff':c;cx.fillRect(x,16,w*b.hp/b.max,6);cx.fillStyle='rgba(255,255,255,.4)';cx.fillRect(x,16,w*b.hp/b.max,1.5);cx.fillStyle='#140c1c';for(const q of[1/3,2/3])cx.fillRect(x+w*q,16,1,6);
  if(b.k==='b_ammin')ptxt(b.q+'/3',62,16,'#58f070')}
const BOSS_SHORT={b_portiere:'PORTIERE',b_siepe:'LA SIEPE',b_gatto:'IL GATTO',b_idraulico:'IDRAULICO',b_ispettore:'ISPETTORE',b_ammin:'AMM.RE',b_general:'GENERAL'};
function drawBossResult(){resT++;panel(60,170);const k=world.id;ptxt(k==='b_ammin'?'SMASCHERATO!':'SCONFITTO!',W/2,74,'#58f070',{al:'c',z:2});ptxt(BOSS_NAME[k],W/2,98,'#f8d048',{al:'c'});medal(W/2,134,13,save.boss[k]);
  ptxt('PREMIO',30,164,'#e8dcc8');ptxt('+'+res.prize+' MONETE',W-30,164,'#f8d048',{al:'r'});ptxt('PUNTI '+score,W/2,184,'#fff',{al:'c'});ptxt(nextText(),W/2,201,'#58f070',{al:'c'});if(frame%50<34)ptxt(isMobile?'TOCCA PER CONTINUARE':'INVIO: AVANTI',W/2,215,'#f8d048',{al:'c'});drawStop()}
function medal(x,y,r,v){const c=v===3?['#902020','#f05038','#ffc0a8']:['#906010','#f8c828','#fff4b0'];cx.fillStyle='#c03050';cx.fillRect(x-r*.6,y-r*1.7,r*.5,r);cx.fillStyle='#3060c0';cx.fillRect(x+r*.1,y-r*1.7,r*.5,r);[1.15,1,.55].forEach((q,i)=>{cx.fillStyle=c[i===0?0:i];cx.beginPath();cx.arc(x,y,r*q,0,7);cx.fill()});if(r>8)ptxt('*',x-2,y-3,c[0],{sh:null})}
