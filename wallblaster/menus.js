// ============================================================
// PORTINERIA (negozio) e MAPPA DEL PALAZZO — stati 'shop' e 'map'
// ============================================================
const GOODS=[
  {id:'vita',n:'VITA IN PIÙ',d:'UN CUORE IN PIÙ, SEMPRE',c:[40,80],i:'heart'},
  {id:'scarpe',n:'SCARPE',d:'CORRI PIÙ VELOCE',c:[35,70],i:'shoes'},
  {id:'martelli',n:'MARTELLI',d:'PARTI CON 2 MARTELLI IN PIÙ',c:[25,50],i:'hammer'},
  {id:'torcia',n:'TORCIA',d:'PIÙ LUCE AL BUIO',c:[45],i:'torch'},
  {id:'casco',n:'CASCO',d:'PARA IL PRIMO COLPO',c:[60],i:'helmet'}];
ITEM.shoes=new Pix(28,20).ell(10,13,8,4,'#d84030').ell(19,14,7,3,'#d84030').box(4,4,8,10,'#d84030').box(3,16,23,2,'#f0f0f0').outline().canvas();
ITEM.torch=new Pix(28,18).box(2,6,14,6,'#505868').box(16,3,6,12,'#d8a030').ell(23,9,2.5,5,'#fff0a0').outline().canvas();
let shopSel=0,shopMsg='',mapSel=0;
function owned(id){return save.up[id]||0}
function maxLives(){const b=[5,3,2][selDiff];return(selChar===4?[8,6,4][selDiff]:b)+owned('vita')}
function openShop(){state='shop';shopSel=0;shopMsg='BENVENUTO! SI PAGA IN CONTANTI';AU.ding()}
function buy(){const g=GOODS[shopSel],l=owned(g.id);
  if(l>=g.c.length){shopMsg='CE L\'HAI GIÀ!';AU.nope();return}
  if(save.coins<g.c[l]){shopMsg='TI MANCANO '+(g.c[l]-save.coins)+' MONETE';AU.nope();return}
  save.coins-=g.c[l];save.up[g.id]=l+1;writeSave();lives=maxLives();hammerCount=startHammers();shopMsg='AFFARE FATTO!';AU.coin();AU.pwup()}
function updateShop(){const n=GOODS.length;if(jp.ArrowDown||jp.KeyS){shopSel=(shopSel+1)%n;AU.sel()}if(jp.ArrowUp||jp.KeyW){shopSel=(shopSel+n-1)%n;AU.sel()}
  if(jp.Enter||jp.KeyX||jp.Space)buy();else if(jp.Escape||jp.KeyP)state='inside'}
function clickShop(x,y){if(hitRect(x,y,60,318,80,26)){state='inside';return}const i=Math.floor((y-104)/38);if(x>8&&x<192&&i>=0&&i<GOODS.length){if(shopSel===i)buy();else{shopSel=i;AU.sel()}}}
function button(s,x,y,w,c='#187048'){cx.fillStyle='#140c1c';cx.fillRect(x-1,y-1,w+2,20);cx.fillStyle=c;cx.fillRect(x,y,w,18);cx.fillStyle='rgba(255,255,255,.35)';cx.fillRect(x,y,w,1.5);ptxt(s,x+w/2,y+6,'#fff',{al:'c'})}
function drawShop(){const b=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
  b(0,0,W,H,'#4c3428');for(let i=0;i<10;i++)b(i*20,0,1,H,'#3c281e');
  ptxt('PORTINERIA',W/2,8,'#f8d048',{al:'c',z:2});
  b(8,30,184,62,'#283848');b(10,32,180,58,'#486478');for(let i=0;i<4;i++){b(20+i*16,48,12,16,'#c89858');b(24+i*16,53,4,6,'#f0c020')}
  blit(NPCS[2].wave[Math.floor(frame/22)%2],162,88);b(8,82,184,12,'#a06c38');b(8,82,184,2,'#e0b070');
  icon(ITEM.coin[0],16,68);ptxt(save.coins,28,69,'#f8d048');
  GOODS.forEach((g,i)=>{const y=104+i*38,l=owned(g.id),full=l>=g.c.length,on=i===shopSel;b(8,y,184,34,'#140c1c');b(9,y+1,182,32,on?'#5c4c80':'#342a48');if(on)b(9,y+1,3,32,'#f8c028');
    const c=ITEM[g.i];icon(c,26-c.width/4,y+17-c.height/4);ptxt(g.n,44,y+6,on?'#fff':'#c8bcd8');ptxt(full?'TUO':g.c[l],186,y+6,full?'#58f070':save.coins>=g.c[l]?'#f8d048':'#f87850',{al:'r'});
    for(let k=0;k<g.c.length;k++){b(44+k*9,y+20,7,6,'#140c1c');b(45+k*9,y+21,5,4,k<l?'#58e078':'#584c70')}});
  ptxt(shopMsg&&frame?shopMsg:'',W/2,297,'#fff',{al:'c'});ptxt(GOODS[shopSel].d,W/2,308,'#b8e0f0',{al:'c'});
  button(isMobile?'ESCI':'ESC: ESCI',60,322,80,'#884028')}

// Celle della mappa: prospetto a sinistra, interno al centro, giardino a destra
const ROOMS=[{id:'tetto',n:'TETTO',x:32,y:36,w:114,h:26},
  {id:'buio',n:'AL BUIO',x:32,y:66,w:56,h:38},{id:'lusso',n:'ATTICO',x:90,y:66,w:56,h:38},{id:'allagato',n:'ALLAGATO',x:32,y:108,w:56,h:38},{id:'scatoloni',n:'SCATOLONI',x:90,y:108,w:56,h:38},
  {id:'nonna',n:'NONNA',x:32,y:150,w:56,h:38},{id:'musicista',n:'MUSICISTA',x:90,y:150,w:56,h:38},{id:'androne',n:'ANDRONE',x:32,y:192,w:56,h:38},{id:'shop',n:'NEGOZIO',x:90,y:192,w:56,h:38},
  {id:'stagno',n:'STAGNO',x:149,y:150,w:49,h:38,g:1},{id:'giardino',n:'GIUNGLA',x:149,y:192,w:49,h:38,g:1},
  {id:'genio',n:'GENIO',x:149,y:66,w:49,h:38,o:1},{id:'ufficio',n:'UFFICIO',x:149,y:108,w:49,h:38,o:1},
  ...[1,2,3,4,5].map(i=>({id:'f'+i,n:String(i),x:2,y:[192,150,108,66,36][i-1],w:28,h:i===5?26:38,f:1}))];
function openMap(){state='map';mapSel=Math.max(0,ROOMS.findIndex(r=>r.id===(nextOf(PATH)||'androne')));AU.sel()}
function goRoom(){const r=ROOMS[mapSel];if(!isOpen(r.id)){AU.nope();return}AU.shutter();state='inside';goTo(r.id)}
function updateMap(){const dx=(jp.ArrowRight||jp.KeyD?1:0)-(jp.ArrowLeft||jp.KeyA?1:0),dy=(jp.ArrowDown||jp.KeyS?1:0)-(jp.ArrowUp||jp.KeyW?1:0);
  if(dx||dy){const a=ROOMS[mapSel],c=r=>[r.x+r.w/2,r.y+r.h/2],[ax,ay]=c(a);let best=-1,bd=1e9;ROOMS.forEach((r,i)=>{const[x,y]=c(r),f=(x-ax)*dx+(y-ay)*dy,s=Math.abs((x-ax)*dy)+Math.abs((y-ay)*dx);if(i!==mapSel&&f>4&&f+s*2<bd){bd=f+s*2;best=i}});if(best>=0){mapSel=best;AU.sel()}}
  if(jp.Enter||jp.KeyX||jp.Space)goRoom();else if(jp.Escape||jp.KeyM||jp.KeyP)state='inside'}
function clickMap(x,y){if(hitRect(x,y,104,318,88,26)){state='inside';return}if(hitRect(x,y,8,318,88,26)){goRoom();return}const i=ROOMS.findIndex(r=>hitRect(x,y,r.x,r.y,r.w,r.h));if(i>=0){if(i===mapSel)goRoom();else{mapSel=i;AU.sel()}}}
function drawMap(){const b=(x,y,w,h,c)=>{cx.fillStyle=c;cx.fillRect(x,y,w,h)};
  b(0,0,W,H,'#182848');b(0,120,W,112,'#284868');for(let i=0;i<30;i++)b(i*67%200,18+i*43%110,1,1,'#c8d8f0');
  ptxt('IL PALAZZO',W/2,6,'#f8d048',{al:'c',z:2});b(0,232,W,14,'#3c5c38');b(0,232,W,2,'#78b848');
  b(0,62,148,170,'#a08468');b(0,30,148,5,'#a84c38');b(0,30,148,2,'#d87c60');b(148,62,52,84,'#8890a0');b(148,60,52,4,'#505868');
  ROOMS.forEach((r,i)=>{const open=doorOpen(r),st=save.done[r.id],garden=r.g,todo=open&&NEED[r.id]&&pending(r.id);
    b(r.x,r.y,r.w,r.h,'#140c1c');const wall=!open?'#504a5c':garden?'#3c7c50':r.o?(st?'#a8b8c8':'#788090'):r.f?(st?'#e8c890':'#a87858'):st||r.id==='shop'?'#d0a870':'#94705c';b(r.x+1,r.y+1,r.w-2,r.h-2,wall);
    if(open&&!st&&!garden&&r.id!=='shop')for(let k=0;k<5;k++)b(r.x+3+(k*17)%(r.w-9),r.y+14+(k*7)%Math.max(4,r.h-18),5,2,'#703c30'); // ancora da riparare: mattoni a vista
    if(r.f){if(open&&r.h>30)for(const q of[3,16]){b(r.x+q,r.y+14,9,10,'#403040');b(r.x+q+1,r.y+15,7,8,st?'#b05060':'#182030')}}
    else if(garden){if(open)for(let k=0;k<7;k++)b(r.x+3+k*7,r.y+r.h-9-(k*5%8),4,8+(k*5%8),k&1?'#58a848':'#2c6840')}
    else if(open&&(st||r.id==='shop'))for(let k=2;k<r.w-4;k+=6){b(r.x+k,r.y+r.h-8,5,6,'#e8e4d4');b(r.x+k+2,r.y+r.h-6,1.5,2,'#2858a8')}
    ptxt(r.n,r.x+r.w/2,r.y+5,open?'#fff':'#8c849c',{al:'c'});
    if(!open){const X=r.x+r.w/2,Y=r.y+r.h-14+(r.h<30?4:0);b(X-4,Y,8,6,r.id?'#d8a830':'#68607c');b(X-2.5,Y-3,5,3,r.id?'#c0c0c8':'#585068')}
    else if(st)for(let k=0;k<3;k++)star(r.x+r.w/2-(r.f?8:10)+k*(r.f?8:10),r.f?r.y+r.h-7:r.y+21,r.f?3:4,k<Math.floor(st),save.hard[r.id]>k);if(st&&save.boss[bossOf(r.id)])medal(r.x+r.w-7,r.y+r.h-7,4,save.boss[bossOf(r.id)]);
    if(todo&&frame%50<34){b(r.x+r.w-9,r.y-2,9,10,'#140c1c');b(r.x+r.w-8,r.y-1,7,8,'#f04028');ptxt('!',r.x+r.w-6.5,r.y-.5,'#fff',{sh:null})}
    if(i===mapSel){cx.strokeStyle=frame%30<20?'#f8d048':'#fff';cx.lineWidth=1.5;cx.strokeRect(r.x,r.y,r.w,r.h)}});
  const r=ROOMS[mapSel],o=doorOpen(r);b(8,250,184,58,'#140c1c');b(9,251,182,56,'#342a48');ptxt(r.f?'FACCIATA: '+PIANI[r.n-1]:LV_NAMES[r.id]||r.n,W/2,258,'#f8d048',{al:'c'});
  ptxt(!o?whyShut(r.id).replace('\n',' '):r.id==='shop'?'SPENDI LE TUE MONETE':save.done[r.id]&&BOSS_OF[r.id]&&!save.boss[bossOf(r.id)]?'BOSS: '+BOSS_NAME[bossOf(r.id)]:save.done[r.id]?'STELLE '+Math.floor(save.done[r.id])+'/3':'DA RISTRUTTURARE',W/2,272,o?'#fff':'#ff9070',{al:'c'});
  const tot=Object.values(save.done).reduce((a,v)=>a+Math.floor(v),0);ptxt('TOTALE STELLE '+tot+'  MONETE '+save.coins,W/2,290,'#b8e0f0',{al:'c'});
  button(isMobile?'ENTRA':'X: ENTRA',8,322,88,o?'#187048':'#504a5c');button(isMobile?'CHIUDI':'ESC: CHIUDI',104,322,88,'#884028')}
