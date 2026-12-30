// ============================================================
// TOCCO DIRETTO — si gioca premendo la scena, senza joypad
// Tieni premuto: il personaggio va verso il dito e supera da solo gradini e fossi.
// Tocca una cosa: ci va e la usa. Dito in su: salta. Dito in giù: si abbassa o scende.
// Il joypad resta come scelta nel menu di pausa.
// ============================================================
let place='',finger=null,goal=null,jumpQ=0,jumpT=0,airDir=0,downT=0,actCd=0,links=null,markT=0,mark=null,autoJ=false,lateJ=0;
const VK={l:'t_l',r:'t_r',u:'t_u',d:'t_d',j:'t_j',x:'t_x'};
for(const n in VK)KEYS.solo[n].push(VK[n]);
const me=()=>net.guest?P2:P1;
const touchOn=()=>(state==='play'||state==='inside')&&!shared()&&!padUI();
const toWorld=(x,y)=>{if(state!=='inside')return[x,y];const z=camZ();return[(x-zm.ax)/z+zm.ax+cam.x,(y-zm.ay)/z+zm.ay+cam.y]};
const mid=h=>h.x+h.w/2,foot=h=>h.y+h.h;
function resetTouch(){finger=goal=null;jumpQ=jumpT=airDir=downT=actCd=lateJ=0;autoJ=false;for(const n in VK)key[VK[n]]=false}
function togglePad(){padOn=!padOn;resetTouch();saveSet();AU.sel()}
resetTouch(); // registra i tasti virtuali
addEventListener('mousemove',e=>{const p=canvasXY(e);fingerMove('mouse',p.x,p.y)});addEventListener('mouseup',()=>fingerUp('mouse'));
const refDone=r=>wins.includes(r)?winDone(r):paints.includes(r)?r.state==='painted':npcs.includes(r)?r.state!=='trapped':r.st!==undefined&&r.y!==undefined&&!r.px?r.st!=='stuck':r.done||(r.st!==undefined&&r.st!=='trapped');

// ---------- DITO ----------
function fingerDown(id,x,y){if(finger){askJump(0);return}finger={id,x,y,x0:x,y0:y,t:frame,ax:x,ay:y,at:frame,sw:0}}
function fingerMove(id,x,y){const f=finger;if(!f||f.id!==id)return;f.x=x;f.y=y;if(frame-f.at>12){f.ax=f.px??x;f.ay=f.py??y;f.at=frame}f.px=x;f.py=y;
  const dx=x-f.ax,dy=y-f.ay;if(Math.abs(dy)<18||Math.abs(dy)<Math.abs(dx)*.6)return;f.ax=x;f.ay=y;f.at=frame;
  if(dy<0){f.sw=1;askJump(Math.abs(dx)>9?Math.sign(dx):0)}else{f.sw=2;goal=null;downT=8;const h=me();if(h.onG&&!h.onL&&state==='inside')jumpQ=6}}
function fingerUp(id){const f=finger;if(!f||f.id!==id)return;finger=null;if(f.sw)return;
  if(frame-f.t<16&&Math.hypot(f.x-f.x0,f.y-f.y0)<12)tapAt(f.x,f.y);else goal=null}
function askJump(d){autoJ=false;jumpQ=6;jumpT=16;const h=me();airDir=d||(key.t_l?-1:key.t_r?1:0);if(d&&goal&&!goal.hold)goal=null;h.jumpF=frame}

// ---------- TOCCO: cosa c'è lì? ----------
function tapAt(sx,sy){const h=me(),[x,y]=toWorld(sx,sy);if(h.swing){askJump(Math.sign(x-mid(h)));return}
  const foe=(state==='inside'?(world.foes||[]):obs.filter(o=>o.active&&['pigeon','vase','scooter'].includes(o.t))).find(o=>x>o.x-7&&x<o.x+o.w+7&&y>o.y-7&&y<o.y+o.h+7);
  if(foe&&hammerCount>0&&Math.abs(foe.y+foe.h/2-h.y-h.h/2)<26&&!(state==='inside'&&world.hub)){goal={thr:1,x:foe.x+foe.w/2,y:foot(h)};return}
  // toccare il boss (o un fiore aperto della siepe) tira un martello, se ce n'è uno
  const B=state==='inside'&&world.boss;if(B&&hammerCount>0&&!B.gone&&!B.vuln&&B.st!=='dead'){const s=B.k==='b_siepe',X=s?12.5*T:B.x,Y=s?FY-[20,62,104][Math.max(0,B.fl)]:B.y-B.h/2;
    if(s?B.fl>=0&&Math.abs(x-X)<20&&Math.abs(y-Y)<20:Math.abs(x-X)<B.w/2+8&&Math.abs(y-Y)<B.h/2+8){goal={thr:1,x:X,y:foot(h)};return}}
  // toccare la parete crepata tira un martello
  const wk=state==='inside'&&hammerCount>0&&world.weak&&!world.weakOpen&&world.weak.find(w=>Math.abs(x-w[0]*T-8)<14&&Math.abs(y-w[1]*T-8)<14);if(wk&&Math.abs(wk[1]*T+8-h.y-h.h/2)<30){goal={thr:1,x:wk[0]*T+8,y:foot(h)};return}
  const pr=state==='inside'&&world.pareti&&world.pareti.find(p=>!p.done&&Math.abs(x-p.x*T-8)<13&&y<p.y*T+4&&y>p.y*T-52);if(pr){goal={x:pr.x*T+8+(mid(h)<pr.x*T+8?-16:16),y:pr.y*T,ref:pr,n:0};mark={x:pr.x*T+8,y:pr.y*T-24};markT=30;AU.sn(740,.03);return}
  if(Math.abs(x-mid(h))<9&&y>h.y-8&&y<foot(h)+5){goal=null;actCd=0;kq.t_x=true;return} // tocca il personaggio: azione
  let r=null;
  if(state==='play'){const n=npcs.find(n=>n.state==='trapped'&&x>n.x-6&&x<n.x+18&&y>n.y-6&&y<n.y+26)||paints.find(p=>p.state==='damaged'&&x>p.x-2&&x<p.x+p.w+2&&y>p.y-5&&y<p.y+p.h+6)||wins.find(w=>winActionable(w)&&x>w.x-5&&x<w.x+w.w+5&&y>w.y-5&&y<w.y+w.h+4);
    const fl=n?n.fl:Math.max(0,Math.min(maxFloor,Math.floor((GROUND_Y-y)/FH)));goal={x:n?n.x+(n.w||12)/2:x,y:floorY(fl),fl,ref:n||null,n:0}}
  else{const L=world,hit=(X,Y,w,t)=>Math.abs(x-X)<w&&y>Y-t&&y<Y+8;
    if(L.boss)r=L.boss.stamps&&L.boss.stamps.find(s=>s.st==='stuck'&&hit(s.x,s.y,20,46));
    if(r)goal={x:r.x+(mid(h)<r.x?-18:18),y:r.y,ref:r,n:0};
    else{r=L.folk.find(f=>f.st==='trapped'&&hit(f.px+8,f.py,15,40))||L.fix.find(f=>!f.done&&hit(f.px+8,f.py,17,46));
      if(r)goal={x:r.px+8,y:r.py,ref:r,n:0};
      else{const d=L.doors.find(d=>hit(d.x,d.y,14,46))||(L.exit&&hit(L.exit.x*T+8,L.exit.y*T,15,50)?L.exit:null);
        if(d)goal=d===L.exit?{x:d.x*T+8,y:d.y*T,door:d,n:0}:{x:d.x,y:d.y,door:d,n:0};
        else{const tx=Math.floor(x/T);let ty=Math.floor(y/T);if(L.climb(tx,ty))goal={x:tx*T+8,y:y+h.h/2,n:0};else{while(ty>0&&L.solid(tx,ty))ty--;let k=ty;while(k<L.h&&!holds(L,tx,k))k++;goal={x,y:Math.min(k,L.h)*T,n:0}}}}}}
  mark={x:goal.x,y:goal.ref?y:goal.y-3};markT=30;AU.sn(740,.03)}

// ---------- TERRENO ----------
const holds=(L,x,y)=>L.solid(x,y)||L.oneway(x,y);
const plank=(L,x,y,r=9)=>L.movers.some(m=>!moverOff(m)&&x>m.x-1&&x<m.x+m.w+1&&Math.abs(m.y-y)<r);
const wet=(L,x,y)=>{const c=L.at(x,y);return c==='~'||c==='^'};
// Cosa c'è un passo avanti: 'ok', 'salta' oppure 'ferma' (sotto c'è acqua, rovi o il vuoto)
function ahead(L,h,d){const f=foot(h),fy=Math.floor((f-1)/T),fx=Math.floor((mid(h)+d*(h.w/2+5))/T);
  if(L.solid(fx,fy)||(L.solid(fx,fy-1)&&!h.crouch)){for(let k=1;k<=2;k++)if(L.solid(fx,fy-k+1)&&!L.solid(fx,fy-k)&&!L.solid(fx,fy-k-1))return'salta';return'ok'}
  const X=mid(h)+d*8,cx0=Math.floor(X/T);if(!wet(L,cx0,fy)&&(holds(L,cx0,fy+1)||plank(L,X,f)))return'ok';
  if(!wet(L,cx0,fy)){for(let y=fy+1;y<L.h;y++){if(wet(L,cx0,y)||(L.flood&&y*T>L.flood.y))break;if(holds(L,cx0,y)||plank(L,X,y*T+8))return'ok'}}
  for(let k=1;k<=4;k++)for(const q of[0,-1,1,-2,2]){const x=cx0+d*k,y=fy+1+q;if((holds(L,x,y)&&!wet(L,x,y-1)&&!L.solid(x,y-1)&&!L.solid(x,y-2))||plank(L,x*T+8,y*T+4))return'salta'}
  return'ferma'}
function linksOf(L){if(links&&links.L===L)return links;links=[];links.L=L;for(let x=0;x<L.w;x++)for(let y=0;y<L.h;y++)if(L.climb(x,y)&&!L.climb(x,y-1)){let e=y;while(L.climb(x,e+1))e++;links.push({xu:x*T+8,xd:x*T+8,top:y*T,bot:(e+1)*T})}
  for(const s of L.stairs)links.push({xu:s.x0,xd:s.x1,top:s.y1,bot:s.y0,st:s});return links}
const onStair=(L,h)=>h.stair||L.stairs.find(s=>{const k=(mid(h)-s.x0)/(s.x1-s.x0);return k>.02&&k<.98&&Math.abs(foot(h)-(s.y0+(s.y1-s.y0)*k))<2.5&&Math.abs(foot(h)-s.y0)>2.6&&Math.abs(foot(h)-s.y1)>2.6});

// ---------- PILOTA: trasforma dito e meta in comandi ----------
function pilot(){const on=touchOn();if(!on){if(finger||goal||key.t_l||key.t_r||key.t_u||key.t_d||key.t_j)resetTouch();return}
  const pl=state==='play'?'f'+facUid:'i'+world.uid;if(pl!==place){resetTouch();place=pl}
  const h=me(),o={l:0,r:0,u:0,d:0},f=finger,L=world,fac=state==='play';if(markT>0)markT--;if(actCd>0)actCd--;
  if(f&&!f.sw&&(frame-f.t>=8||Math.abs(f.x-f.x0)>9))goal={hold:1};
  if(f&&f.sw===1&&frame-f.at>10)goal={hold:1,flat:1};
  const go=d=>{if(d>0)o.r=1;else if(d<0)o.l=1};
  const walk=d=>{if(!d)return true;if(!fac&&h.onG&&!h.onL){const a=ahead(L,h,d);if(a==='ferma')return false;if(a==='salta'&&frame-(h.jumpF||0)>14){autoJ=true;jumpQ=4;jumpT=16;airDir=d;h.jumpF=frame}}go(d);return true};
  if(h.stun<=0&&h.actT<=0){
    if(goal&&goal.hold&&!f)goal=null;
    if(goal&&goal.hold)holdTo(h,L,fac,o,walk,go);
    else if(goal&&goal.thr){go(goal.x-mid(h));kq.t_x=true;goal=null}
    else if(goal)(fac?navFacade:navInside)(h,L,o,walk,go);
    else if(airDir&&!h.onG&&!h.swing)go(airDir)}
  if(h.onG&&frame-(h.jumpF||0)>6)airDir=0;
  if(downT>0){downT--;o.d=1;o.u=o.l=o.r=0}else if(f&&f.sw===2)o.d=1;
  // I salti decisi dalla guida partono solo da terra: col NULLA OSTA un salto chiesto in aria aspetta l'atterraggio,
  // come ha sempre fatto, invece di consumare il secondo salto e cambiare traiettoria
  if(jumpQ>0){jumpQ--;if(hitStop<=0&&h.stun<=0&&h.actT<=0){if(autoJ&&hasFac('genio')&&!canHop(h))lateJ=7;else kq.t_j=true;jumpQ=0}}
  if(lateJ>0){lateJ--;if(canHop(h)){kq.t_j=true;lateJ=0}}
  if(jumpT>0)jumpT--;
  for(const n of'lrud')key[VK[n]]=!!o[n];key.t_j=jumpT>0}
function act(){if(actCd<=0&&hitStop<=0){kq.t_x=true;actCd=10}}

// Dito tenuto premuto: si va verso il dito
function holdTo(h,L,fac,o,walk,go){const[x,y]=toWorld(finger.x,finger.y),dx=x-mid(h),d=Math.abs(dx)<7?0:Math.sign(dx),flat=goal.flat,up=!flat&&y<h.y-12,dn=!flat&&y>foot(h)+12;
  if(h.swing){return}
  if(fac){const l=lads.find(l=>mid(h)>l.x-2&&mid(h)<l.x+l.w+2&&h.y<l.y+l.h&&foot(h)>l.y-2),b=lads.find(l=>mid(h)>l.x-2&&mid(h)<l.x+l.w+2&&Math.abs(l.y-foot(h))<10);
    if(Math.abs(dx)<44||(h.onL&&!h.onG)){const q=up?lads.find(l=>l.h>4&&Math.abs(l.y+l.h-foot(h))<4&&Math.abs(l.x+l.w/2-mid(h))<14):dn&&h.onG?lads.find(l=>l.h>4&&Math.abs(l.y-foot(h))<4&&Math.abs(l.x+l.w/2-mid(h))<14):null;
      if(up&&l&&l.h>4&&foot(h)>l.y+1){o.u=1;return}if(dn&&((b&&b.h>4)||(l&&l.h>4&&foot(h)<l.y+l.h-2))){o.d=1;return}if(q){go(q.x+q.w/2-mid(h));return}}
    walk(d);return}
  const s=onStair(L,h);if(s){if((up||dn)&&Math.abs(dx)<50){o[up?'u':'d']=1}else go(d);return}
  const tx=Math.floor(mid(h)/T);
  if(h.onL){if(up)o.u=1;else if(dn)o.d=1;else if(d&&Math.abs(dx)>22&&frame-(h.jumpF||0)>20){go(d);askJump(d)}return}
  if((up||dn)&&Math.abs(dx)<44){const k=linksOf(L).find(k=>{const X=up?k.xu:k.xd;return Math.abs(X-mid(h))<13&&(up?k.top<foot(h)-10&&k.bot>=foot(h)-(k.st?2:18)&&k.bot<=foot(h)+(k.st?2:400):Math.abs(k.top-foot(h))<3&&k.bot>foot(h)+10)});
    if(k){const e=(up?k.xu:k.xd)-mid(h);if(Math.abs(e)>3)go(e);else o[up?'u':'d']=1;return}}
  walk(d)}

function giveUp(h){floatText(mid(h)-3,h.y-14,'?','#F8D800');goal=null}
const moved=(h,g)=>{if(Math.abs(h.x-(g.lx??-99))+Math.abs(h.y-(g.ly??-99))>.4){g.lx=h.x;g.ly=h.y;g.n=0}else if(++g.n>75){giveUp(h);return false}return true};
// Meta sul prospetto: piano giusto passando dalle scale, poi il punto toccato
function navFacade(h,L,o,walk,go){const g=goal;if(g.ref&&refDone(g.ref)){goal=null;return}
  if(g.lad){const l=g.lad,y=g.up?l.y:l.y+l.h;if(g.up?foot(h)<=y+1:foot(h)>=y-1.5){g.lad=null;return}
    const e=l.x+l.w/2-mid(h);if(Math.abs(e)>2.2&&!h.onL)go(e);else o[g.up?'u':'d']=1;if(!moved(h,g))return;return}
  const cur=Math.max(0,Math.round((GROUND_Y-foot(h))/FH));if(!h.onG){if(airDir)go(airDir);return}
  if(cur!==g.fl){const up=g.fl>cur,c=lads.filter(l=>l.h>4&&l.fl===(up?cur:cur-1)).sort((a,b)=>Math.abs(a.x-mid(h))+Math.abs(a.x-g.x)-Math.abs(b.x-mid(h))-Math.abs(b.x-g.x))[0];if(!c){giveUp(h);return}g.lad=c;g.up=up;return}
  const dx=g.x-mid(h),reach=g.ref?(npcs.includes(g.ref)?10:14):4;if(Math.abs(dx)>reach){walk(Math.sign(dx));moved(h,g);return}
  if(!g.ref){goal=null;return}h.want=g.ref;act()}
// Una piattaforma mobile regge la casella (x,y)? E in questo momento ci si può salire?
// Dove si trova la piattaforma quando ci si sale: il trenino conta alla stazione più vicina
const mX=(m,X)=>m.kind!=='treno'?m.x:Math.abs(m.x0+m.w/2-X)<Math.abs(m.x1+m.w/2-X)?m.x0:m.x1;
const under=(m,x,y)=>m.kind!=='panni'&&x*T+8>mX(m,x*T+8)-3&&x*T+8<mX(m,x*T+8)+m.w+3&&(m.kind==='lift'?m.on&&(Math.abs(m.y0-y*T)<9||Math.abs(m.y1-y*T)<9):Math.abs((m.y0??m.y)-y*T)<9);
const ready=(L,x,y)=>{if(holds(L,x,y))return true;const m=L.movers.find(m=>under(m,x,y));return!m||(m.kind==='beat'?!moverOff(m)&&m.dir*m.ph>=0&&m.wait>38:m.kind==='lift'?Math.abs(m.y-y*T)<5&&m.wait>12:m.kind==='treno'?Math.abs(m.x-mX(m,x*T+8))<3&&m.wait>24:m.kind==='bilico'?m.y<m.y0-9||!heroes.some(h=>h.ride&&h.ride===L.movers[m.p]):!m.off&&!m.warn)};
const aimX=(L,e)=>{const X=e.x*T+8,m=!holds(L,e.x,e.y+1)&&L.movers.find(m=>under(m,e.x,e.y+1));return m?Math.max(mX(m,X)+9,Math.min(mX(m,X)+m.w-9,X)):X};
const tip=s=>{const a=Math.sin(s.a||0)*s.amp;return[s.x+Math.sin(a)*s.len,s.y+Math.cos(a)*s.len]};
// Cercapercorso: caselle dove si sta in piedi, collegate da passi, salti, cadute, scale e liane
function route(L,sx,sy,gx,gy){const S=(x,y)=>L.solid(x,y)&&!isParete(L,x,y),free=(x,y)=>!S(x,y)&&!wet(L,x,y),still=(x,y)=>L.movers.some(m=>under(m,x,y));
  const st=(x,y)=>x>=0&&x<L.w&&y>0&&y<L.h&&free(x,y)&&!S(x,y-1)&&(holds(L,x,y+1)||still(x,y+1))&&!(L.flood&&(y+1)*T>L.flood.y+6);
  // due caselle vicine si percorrono a piedi solo se in mezzo non c'è un varco
  const joined=(a,b,y)=>{const p=holds(L,a,y),q=holds(L,b,y);if(p&&q)return true;const X=Math.max(a,b)*T;return L.movers.some(m=>under(m,a,y)&&under(m,b,y))||((p||q)&&L.movers.some(m=>under(m,p?b:a,y)&&mX(m,X)<X+6&&mX(m,X)+m.w>X-6))};
  const id=(x,y)=>y*L.w+x,from=new Map([[id(sx,sy),null]]),cost=new Map([[id(sx,sy),0]]),B=[[[sx,sy]]];let best=[sx,sy],bd=1e9;
  const add=(c,x,y,a,k,t)=>{if(x<0||x>=L.w||y<0||y>=L.h||Math.abs(x-sx)>34||Math.abs(y-sy)>34)return;const n=id(x,y),w=c+k;if(cost.has(n)&&cost.get(n)<=w)return;cost.set(n,w);from.set(n,{t,x0:a[0],y0:a[1],x,y});(B[w]=B[w]||[]).push([x,y])};
  for(let c=0;c<B.length&&c<240;c++)for(let q=0;q<(B[c]||[]).length;q++){const a=B[c][q],[x,y]=a;if(cost.get(id(x,y))<c)continue;const cl=L.climb(x,y),on=st(x,y)||(x===sx&&y===sy&&!cl);
    const d=Math.abs(x-gx)+Math.abs(y-gy)*1.5+c*.001;if((on||cl)&&d<bd){bd=d;best=a}if(d<1)break;
    if(cl){if(L.climb(x,y-1)||st(x,y-1))add(c,x,y-1,a,1,'su')}
    if(L.climb(x,y+1)&&(cl||on))add(c,x,y+1,a,1,'giu');
    if(on)for(const s of L.stairs)for(const[p,q0,r,q1]of[[s.x0,s.y0,s.x1,s.y1],[s.x1,s.y1,s.x0,s.y0]])if(!(s.slide&&q1<q0)&&Math.abs(p-x*T-8)<=9&&q0===(y+1)*T)for(const X of[Math.floor((r-1)/T),Math.floor((r+1)/T)])add(c,X,q1/T-1,a,8,q1<q0?'scale su':'scale giu');
    if(cl&&!on){for(const e of[-1,1])for(const u of[0,1,-1])if(st(x+e,y+u)&&free(x+e,y))add(c,x+e,y+u,a,4,'stacca')}
    if(!on)continue;
    for(const m of L.movers)if(m.kind==='lift'&&under(m,x,y+1)){const v=Math.abs(m.y0-(y+1)*T)<9?m.y1:m.y0;add(c,x,Math.round(v/T)-1,a,20,'ascensore')}
    for(const m of L.movers)if(m.kind==='treno'&&under(m,x,y+1)){const d=Math.round((m.x1-m.x0)/T);add(c,x+(mX(m,x*T+8)===m.x0?d:-d),y,a,20,'ascensore')}
    for(const m of L.movers)if(m.kind==='panni'){const q=m.x+m.w/2,F=(y+1)*T;if(Math.abs(q-x*T-8)<72&&m.y>F-20&&m.y<F+70)for(let k=-6;k<=6;k++)for(let u=0;u<=6;u++){const X=Math.floor(q/T)+k,Y=Math.floor(m.y/T)-1-u;if(st(X,Y)&&Math.abs(X-x)>2)add(c,X,Y,a,12+Math.abs(k),'panni')}}
    for(const m of L.movers)if(m.kind==='ribalta'&&under(m,x,y+1)){const q=Math.floor((m.x+m.w/2)/T);for(let k=-5;k<=5;k++)for(let u=2;u<=7;u++){const X=q+k,Y=y-u;if(!st(X,Y)||Math.abs(k)>(u>5?4:5))continue;let ok=true;for(let i=Math.min(x,X);i<=Math.max(x,X);i++)if(S(i,Y)||S(i,Y-1))ok=false;if(ok)add(c,X,Y,a,16+Math.abs(k),'lancio')}}
    for(const s of L.swings)for(const D of[-1,1]){const ex=s.x-D*Math.sin(s.amp)*s.len,ey=s.y+Math.cos(s.amp)*s.len,F=(y+1)*T;if(Math.abs(ex-x*T-8)<36&&ey<F-6&&ey>F-66)for(let k=0;k<6;k++)for(const u of[0,1,-1,2])if(st(Math.floor((s.x+D*Math.sin(s.amp)*s.len)/T)+D*k,y+u))add(c,Math.floor((s.x+D*Math.sin(s.amp)*s.len)/T)+D*k,y+u,a,40+k,'dondola')}
    for(let k=1;k<=2;k++)if(!S(x,y-k)&&!S(x,y-k-1)){if(!cl&&L.climb(x,y-k)&&(k===1||!L.climb(x,y-1)))add(c,x,y-k,a,5,'afferra');if(st(x,y-k))add(c,x,y-k,a,4,'salta')}else break;
    if(L.oneway(x,y+1)&&!L.climb(x,y+1)&&!S(x,y+1))for(let v=y+1;v<L.h&&free(x,v);v++)if(st(x,v)){add(c,x,v,a,5,'lascia');break}
    for(const e of[-1,1]){if(S(x+e,y)||S(x+e,y-1)){for(let k=1;k<=2;k++)if(!S(x,y-k-1)&&st(x+e,y-k)){add(c,x+e,y-k,a,4,'salta');break}continue}
      for(const u of[0,1,-1])if(st(x+e,y+u)&&!joined(x,x+e,y+1))add(c,x+e,y+u,a,5,'salta');
      if(st(x+e,y)){if(joined(x,x+e,y+1))add(c,x+e,y,a,1,'passo')}else{for(let v=y+1;v<L.h&&free(x+e,v);v++)if(st(x+e,v)){if(holds(L,x+e,v+1))add(c,x+e,v,a,3,'cade');break}}
      if(!S(x,y-2)&&!S(x,y-3))for(let k=2;k<=4;k++){let ok=true;for(let i=1;i<=k;i++)if(S(x+e*i,y-2)||S(x+e*i,y-1)&&i<k)ok=false;if(!ok)break;for(const u of k<4?[-2,-1,0,1,2]:[0,1,2])if(st(x+e*k,y+u))add(c,x+e*k,y+u,a,k===2?5:k*3,'salta')}}}
  let e=from.get(id(...best)),f=null;while(e){f=e;e=from.get(id(e.x0,e.y0))}return{e:f,d:bd,best}}
function navInside(h,L,o,walk,go){const g=goal;if(g.ref&&refDone(g.ref)){goal=null;return}
  if(h.swing){const e=g.e,s=L.swings.reduce((a,b)=>Math.abs(tip(a)[0]-mid(h))<Math.abs(tip(b)[0]-mid(h))?a:b),D=(e&&e.t!=='dondola'?Math.sign(e.x-e.x0):Math.sign((e?e.x*T+8:g.x)-s.x))||Math.sign(g.x-s.x)||h.face; // preso per caso saltando: si prosegue dalla stessa parte
   if(Math.sin(s.a)*D>.3&&Math.cos(s.a)*D>.1&&frame-(h.jumpF||0)>10){go(D);askJump2(D)}return}
  const dy=g.y-foot(h),dx=g.x-mid(h);if(!moved(h,g))return;
  const e=g.e;if(onStair(L,h)){if(e&&e.t.startsWith('scale'))o[e.t==='scale su'?'u':'d']=1;else o[dy<0?'u':'d']=1;return}
  if(h.onG&&!h.onL&&Math.abs(dy)<=16){const reach=g.ref?(g.ref.px===undefined?6:8):g.door?6:4;if(Math.abs(dx)<=reach){if(g.ref)act();else{if(g.door)kq.t_u=true;goal=null}return}}
  const x=Math.floor(mid(h)/T),pm=h.onG&&!h.onL&&L.movers.find(m=>mid(h)>m.x-6&&mid(h)<m.x+m.w+6&&Math.abs(m.y-foot(h))<3),y=pm&&pm.kind!=='lift'?Math.round(pm.y0/T)-1:Math.floor((foot(h)-3)/T),X=e?aimX(L,e)-mid(h):0;
  // in volo o appesi: si porta a termine la mossa cominciata
  if(!h.onG&&!h.onL){if(e){if(e.t==='dondola'&&!e.off){const s=L.swings.reduce((a,b)=>Math.abs(tip(a)[0]-mid(h))<Math.abs(tip(b)[0]-mid(h))?a:b),q=tip(s)[0]-mid(h);if(Math.abs(q)>2)go(q)}else if(e.t==='panni'&&!e.up){if(h.vy<-5)e.up=1;const q=e.pn-mid(h);if(Math.abs(q)>3)go(q)}else if(e.t==='lancio'){if(Math.abs(X)>2)go(X)}else if(e.t==='afferra'){o.u=1;if(Math.abs(X)>2)go(X)}else if(e.t==='lascia'){}else if(foot(h)>e.y*T+T+6||h.vy>-1.2||Math.abs(X)>18||!L.solid(e.x,Math.floor((foot(h)-2)/T)))Math.abs(X)>2&&go(X)}else if(Math.abs(dx)>3)go(dx);return}
  if(h.onG&&!h.onL&&e&&e.go&&frame-e.go<8)return;
  if(e&&e.t==='cade'&&y===e.y0&&Math.abs(mid(h)-e.x0*T-8)<26&&frame-g.t0<50){go(Math.sign(e.x-e.x0));return}
  if(pm&&pm.kind==='treno'&&!h.onL&&(pm.wait<=0||e&&e.t==='ascensore'&&Math.abs(pm.x-mX(pm,e.x*T+8))>3)){g.n=0;const q=pm.x+pm.w/2-mid(h);if(Math.abs(q)>6)go(q);return}
  if(e&&e.t==='ascensore'&&pm&&pm.kind!=='treno'){g.n=0;const q=pm.x+pm.w/2-mid(h);if(Math.abs(foot(h)-(e.y+1)*T)>4){if(Math.abs(q)>4)go(q);return}}
  // cartongesso sulla strada: si sfonda e si passa
  {const p=h.onG&&!h.onL&&nearParete(L,h),v=p&&Math.sign(p.x*T+8-mid(h));if(p&&(e?Math.sign(e.x-e.x0)===v:Math.sign(dx)===v)){g.n=0;if(h.actT<=0)act();return}}
  if(!e||e.done||!(g.back>0||e.bk&&Math.abs(x-e.x0)<2)&&(x!==e.x0||y!==e.y0)||frame-g.t0>(e.bk?70:40)){const r=route(L,x,y,Math.floor(g.x/T),Math.round(g.y/T)-1);g.t0=frame;
    if(!r.e&&pm&&pm.kind==='lift'&&pm.wait<=0){g.n=0;g.t0=0;return} // a metà corsa si aspetta il piano
    if(!r.e){if(Math.abs(dy)<=20&&Math.abs(dx)<30&&walk(Math.sign(dx)))return;if(h.onL&&Math.abs(dy)<14&&!g.ref&&!g.door){goal=null;return}giveUp(h);return}g.e=r.e}
  const m=g.e,C=m.x0*T+8-mid(h),D=Math.sign(m.x-m.x0);
  if(h.onL){if(m.t==='su'||m.t==='giu')o[m.t==='su'?'u':'d']=1;else if(D){go(D);if(frame-(h.jumpF||0)>12)askJump2(D)}else o[m.y<m.y0?'u':'d']=1;return}
  if(!['su','giu','ascensore'].includes(m.t)&&!(pm&&under(pm,m.x,m.y+1))&&!ready(L,m.x,m.y+1)){g.n=0;if(m.t==='passo'&&L.movers.some(q=>(q.kind==='lift'||q.kind==='treno')&&under(q,m.x,m.y+1)))return;if(!pm&&Math.abs(C)>4)go(C);return} // aspetta la piattaforma
  if(m.t==='ascensore'||m.t==='lancio'){g.n=0;return}
  // piatto sceso troppo per l'ultimo salto: si torna su quello di fianco, che intanto è salito
  if(pm&&pm.kind==='bilico'&&m.t==='salta'&&m.y<=m.y0-2&&pm.y>pm.y0+4&&!under(L.movers[pm.p],m.x,m.y+1)){const o=L.movers[pm.p];g.e={t:'salta',x0:x,y0:y,x:Math.floor((o.x+o.w/2)/T),y:Math.round(o.y0/T)-1};return}
  if(m.t==='panni'){const q=L.movers.filter(q=>q.kind==='panni').map(q=>q.x+q.w/2).sort((a,b)=>Math.abs(a-mid(h))-Math.abs(b-mid(h)))[0];m.pn=q;const d=Math.sign(q-mid(h));if(ahead(L,h,d)==='ok'&&Math.abs(q-mid(h))>20)go(d);else{m.go=frame;m.done=1;askJump2(d);go(d)}return}
  if(m.t==='dondola'){g.n=0;if(Math.abs(C)>5){go(C);return}const t=L.swings.map(tip).sort((a,b)=>Math.abs(a[0]-mid(h))-Math.abs(b[0]-mid(h)))[0];if(Math.abs(t[0]-mid(h))<34){m.go=frame;m.done=1;askJump2(Math.sign(t[0]-mid(h)));go(t[0]-mid(h))}return}
  if(m.t==='passo'||m.t==='cade'){go(D);return}
  if(m.t==='scale su'||m.t==='scale giu'){const s=L.stairs.find(s=>m.t==='scale su'?s.y0===(m.y0+1)*T&&Math.abs(s.x0-m.x0*T-8)<=9:s.y1===(m.y0+1)*T&&Math.abs(s.x1-m.x0*T-8)<=9),q=(m.t==='scale su'?s.x0:s.x1)-mid(h);if(Math.abs(q)>3)go(q);else o[m.t==='scale su'?'u':'d']=1;return}
  if(m.t==='salta'&&D){const far=Math.abs(m.x-m.x0)>1,pos=-C*D;if(g.back>0){g.back--;if(ahead(L,h,-D)==='ok'){go(-D);return}g.back=0}
    if(Math.abs(m.x-m.x0)>2&&Math.abs(h.vx)<.9&&pos>-6&&!m.bk&&ahead(L,h,-D)==='ok'){m.bk=1;g.back=14;g.t0=frame;go(-D);return}if(far?pos>(Math.abs(m.x-m.x0)>2?6:1)||(pos>-4&&!holds(L,Math.floor((mid(h)+D*2)/T),y+1)&&!plank(L,mid(h)+D*2,foot(h))):pos>-6&&pos<7){go(D);m.go=frame;m.done=1;askJump2(D)}else go(far?D:C);return}
  if(Math.abs(C)>2.5){go(C);return}
  if(m.t==='su'||m.t==='giu')o[m.t==='su'?'u':'d']=1;else if(m.t==='lascia'){autoJ=true;downT=4;jumpQ=3;m.go=frame}else{o.u=m.t==='afferra'?1:0;m.go=frame;m.done=1;askJump2(0)}}
const canHop=h=>h.onG||h.coyote>0||h.onL||!!h.swing||!!h.stair||!!h.ride;
function askJump2(d){autoJ=true;jumpQ=4;jumpT=16;airDir=d;me().jumpF=frame}

// ---------- DISEGNO ----------
function drawTouchMark(){if(!(isMobile||finger||goal)||!(state==='play'||state==='inside'))return;const px=state==='inside'?[125,world.hub?2:14]:[117,3];
  if(isMobile){if(state==='play'){cx.fillStyle='#fff';cx.fillRect(px[0]+2,px[1],2,8);cx.fillRect(px[0]+6,px[1],2,8)}else{cx.fillStyle='#f8d048';const y=2;cx.fillRect(116,y+2,2,8);cx.fillRect(120,y+2,2,8)}}
  if(padUI())return;
  if(goal&&!goal.hold&&!goal.thr&&mark){const ox=state==='inside'?cam.x:0,oy=state==='inside'?cam.y:0,zq=state==='inside'?camZ():1,x=Math.round((mark.x-ox-zm.ax)*zq+zm.ax),y=Math.round((mark.y-oy-zm.ay)*zq+zm.ay),r=5+Math.round(markT/5)+(frame>>3&1);cx.fillStyle='#f8d048';for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){cx.fillRect(x+a*r-(a>0?3:0),y+b*r,4,1);cx.fillRect(x+a*r,y+b*r-(b>0?3:0),1,4)}}
  if(finger&&frame-finger.t>8&&!finger.sw){cx.strokeStyle='rgba(248,208,72,.7)';cx.lineWidth=1.5;cx.beginPath();cx.arc(finger.x,finger.y,13,0,7);cx.stroke()}}
