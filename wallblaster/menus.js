// ============================================================
// PORTINERIA (negozio) — stato 'shop'; ci si arriva dalla scala o dalla mappa
// ============================================================
const GOODS=[
  {id:'vita',n:'VITA IN PIÙ',d:'UN CUORE IN PIÙ, SEMPRE',c:[40,80],i:'heart'},
  {id:'scarpe',n:'SCARPE',d:'CORRI PIÙ VELOCE',c:[35,70],i:'shoes'},
  {id:'martelli',n:'MARTELLI',d:'PARTI CON 2 MARTELLI IN PIÙ',c:[25,50],i:'hammer'},
  {id:'torcia',n:'TORCIA',d:'PIÙ LUCE AL BUIO',c:[45],i:'torch'},
  {id:'casco',n:'CASCO',d:'PARA IL PRIMO COLPO',c:[60],i:'helmet'}];
ITEM.shoes=new Pix(28,20).ell(10,13,8,4,'#d84030').ell(19,14,7,3,'#d84030').box(4,4,8,10,'#d84030').box(3,16,23,2,'#f0f0f0').outline().canvas();
ITEM.torch=new Pix(28,18).box(2,6,14,6,'#505868').box(16,3,6,12,'#d8a030').ell(23,9,2.5,5,'#fff0a0').outline().canvas();
let shopSel=0,shopMsg='',shopBack='inside';
function owned(id){return save.up[id]||0}
function maxLives(){const b=[5,3,2][selDiff];return(selChar===4?[8,6,4][selDiff]:b)+owned('vita')}
function openShop(){shopBack=state==='map'?'map':'inside';state='shop';shopSel=0;shopMsg='BENVENUTO! SI PAGA IN CONTANTI';AU.ding()}
function buy(){const g=GOODS[shopSel],l=owned(g.id);
  if(l>=g.c.length){shopMsg='CE L\'HAI GIÀ!';AU.nope();return}
  if(save.coins<g.c[l]){shopMsg='TI MANCANO '+(g.c[l]-save.coins)+' MONETE';AU.nope();return}
  save.coins-=g.c[l];save.up[g.id]=l+1;writeSave();lives=maxLives();hammerCount=startHammers();shopMsg='AFFARE FATTO!';AU.coin();AU.pwup()}
function updateShop(){const n=GOODS.length;if(jp.ArrowDown||jp.KeyS){shopSel=(shopSel+1)%n;AU.sel()}if(jp.ArrowUp||jp.KeyW){shopSel=(shopSel+n-1)%n;AU.sel()}
  if(jp.Enter||jp.KeyX||jp.Space)buy();else if(jp.Escape||jp.KeyP)state=shopBack}
function clickShop(x,y){if(hitRect(x,y,60,318,80,26)){state=shopBack;return}const i=Math.floor((y-104)/38);if(x>8&&x<192&&i>=0&&i<GOODS.length){if(shopSel===i)buy();else{shopSel=i;AU.sel()}}}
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
