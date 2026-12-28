// ============================================================
// IL PIANO DI SOPRA — soffitti ad altezza giusta negli appartamenti
// Per ogni tratto si cerca il soffitto più basso che non tocca salti, lampadari,
// laser, vapore e volatili; lo spazio sopra diventa il palazzo visto in sezione.
// ============================================================
const LOW=['androne','nonna','musicista','allagato','scatoloni','buio','lusso','genio'];
const ROOMC=[['#e0b890','#c08868'],['#a8c0d0','#7890a8'],['#d0c890','#a89860'],['#d8a8a0','#b07870'],['#b0c8a0','#80a078']];
const FURN=[['sofa',3.5,'#5878a0'],['curtain',2,'#c8a048'],['shelfb',2],['stove',2],['picture',1.5],['bed',4,'#a05878'],['fridge',1.5],['curtain',2,'#5890a8'],['piano',3.5],['sofa',3.5,'#588858'],['boxes',2.5]];
// Riga del solaio più bassa possibile in ogni colonna
function ceilingPlan(L){const a=new Array(L.w).fill(99),cap=(x0,x1,r)=>{for(let x=Math.max(0,Math.floor(x0));x<=Math.min(L.w-1,Math.floor(x1));x++)a[x]=Math.min(a[x],Math.floor(r))};
  for(let x=0;x<L.w;x++){let y=0;while(y<L.h&&L.solid(x,y))y++;while(y<L.h&&L.at(x,y)==='.')y++;if(y<L.h)cap(x-4,x+4,y-7)}
  for(const m of L.movers)cap(m.x/T-4,(m.x+m.w)/T+4,Math.min(m.y,m.y0??m.y)/T-7);
  for(const s of L.swings){const r=s.len*Math.sin(s.amp)/T+3;cap(s.x/T-r,s.x/T+r,s.y/T-1)}
  for(const z of L.haz)if(z.t!=='laser'&&z.t!=='amp')cap(z.x-1,z.x+2,z.y-z.h-1);
  for(const f of[...L.foes,...(L.extra||[])])if(['pigeon','bat','wasp'].includes(f.t))cap(f.x-(f.r||5)-2,f.x+(f.r||5)+3,f.y-3);
  for(const c of L.coins)cap(c.x/T-1,c.x/T+1,c.y/T-2);for(const p of L.pups)cap(p.x-1,p.x+1,p.y-2);
  // tratti lunghi e senza scalini inutili: si unisce sempre verso il soffitto più alto
  let seg=[];for(let x=0;x<L.w;x++){const l=seg[seg.length-1];l&&l.s===a[x]?l.x1=x+1:seg.push({x0:x,x1:x+1,s:a[x]})}
  for(;;){let k=-1,best=1e9;seg.forEach((g,i)=>{const w=g.x1-g.x0;if(w<9&&seg.length>1&&w<best){best=w;k=i}});
    if(k<0)k=seg.findIndex((g,i)=>i&&Math.abs(g.s-seg[i-1].s)<2);if(k<0)break;
    const p=seg[k-1],n=seg[k+1],q=!p?n:!n?p:Math.abs(p.s-seg[k].s)<=Math.abs(n.s-seg[k].s)?p:n,g=seg[k];q.s=Math.min(q.s,g.s);q.x0=Math.min(q.x0,g.x0);q.x1=Math.max(q.x1,g.x1);seg.splice(k,1);
    for(let i=seg.length-1;i>0;i--)if(seg[i].s===seg[i-1].s){seg[i-1].x1=seg[i].x1;seg.splice(i,1)}}
  return seg}
// Interruttore di prova (nella pausa): stanze alte come in origine oppure col piano di sopra
let roomsTall=!!save.alte;
function toggleRooms(){if(net.guest)return;roomsTall=!roomsTall;save.alte=roomsTall?1:0;writeSave();AU.sel();if(world.hub){state='inside';return}score=startScore;enterLevel(world.id)}
function lowerCeilings(L){if(roomsTall||!LOW.includes(L.id))return;const seg=L.ceils=ceilingPlan(L).filter(g=>g.s>4),r=seeded(L.w+L.id.length),add=[];L.slabs=new Set;L.rooms=[];L.upst=[];
  const put=(x,y)=>{L.g[y][x]='#';L.slabs.add(x+','+y)},under=x=>{const g=seg.find(g=>x>=g.x0&&x<g.x1);return g?g.s:0};
  for(const g of seg){for(let x=g.x0;x<g.x1;x++)for(let y=0;y<=g.s;y++){L.g[y][x]='.';if(y===g.s||y===0||x===g.x0||x===g.x1-1)put(x,y)}
    for(let s=g.s,n=Math.max(1,Math.floor(s/5));n>0;n--){const up=n>1?Math.round(s-s/n):0;if(up)for(let x=g.x0;x<g.x1;x++)put(x,up);
      for(let x=g.x0+1,i=0;x<g.x1-1;i++){let w=Math.min(g.x1-1-x,7+Math.floor(r()*4));if(g.x1-1-(x+w)<6)w=g.x1-1-x;const h=s-up-1;
        L.rooms.push([x,up+1,w,h,...ROOMC[Math.floor(r()*5)]]);if(x+w<g.x1-1)for(let y=up+1;y<s;y++)put(x+w,y);
        if(h>=4){add.push({x:x+w/2,y:up+1.7,dim:1});let fx=x+.3,q=Math.floor(r()*11);while(fx<x+w-1.6){const f=FURN[q++%11];if(fx+f[1]>x+w)break;L.decor.push({t:f[0],x:fx,y:s,c:f[2]});fx+=f[1]+.7+r()}
          if(r()<.62)L.upst.push({x:x+1.2+r()*(w-2.4),y:s,k:Math.floor(r()*5)})}
        x+=w+1}
      s=up}}
  // lampade, colonne e laser arrivano al nuovo soffitto
  for(const l of L.lights){const s=under(Math.floor(l.x));if(l.y<s+1.6)l.y=s+1.7}
  for(const d of L.decor)if(d.top!==undefined){const s=under(Math.floor(d.x));if(d.y>s&&d.top<=s)d.top=s+1}
  for(const z of L.haz)if(z.t==='laser'){const s=under(Math.floor(z.x));z.h=Math.min(z.h,z.y-s-1)}
  // il buio si spezza dove il soffitto cambia altezza, così le stanze di sopra restano illuminate
  if(L.dark)L.dark=L.dark.flatMap(d=>{const o=[];for(let x=d.x;x<d.x+d.w;x++){const s=under(x),y=Math.max(d.y,s?s+1:0),l=o[o.length-1];if(l&&l.y===y)l.w++;else o.push({...d,x,y,w:1,h:d.y+d.h-y})}return o});
  L.lights.push(...add)}
// Prima riga libera sotto il soffitto, sopra la testa di chi sta in (x,y)
function ceilAt(L,x,y){const X=Math.max(0,Math.min(L.w-1,Math.floor(x/T)));let r=Math.floor(y/T);while(r>0&&!L.solid(X,r))r--;return r+1}

// ---------- I CONDÒMINI DI SOPRA ----------
const SHOUTS=['MA CHE SUCCEDE\nLÌ SOTTO?','FORZA!\nSIAMO CON VOI!','SILENZIO!\nSONO LE DUE!','MARTELLO!\nUSA IL MARTELLO!','STO CUCINANDO,\nFATE PIANO!','DAI CHE È STANCO!'];
const CHATS=['CHI È CHE\nMARTELLA?','DA NOI PIOVE\nIN CUCINA!','QUANDO TOGLIETE\nI PONTEGGI?','ERA ORA CHE\nARRIVASSE QUALCUNO','BUONGIORNO!\nVUOLE UN CAFFÈ?','IO HO PAGATO\nTRE VOLTE!'];
const TREMORS=['TREMA TUTTO!','IL LAMPADARIO!','PUNTELLATE,\nPUNTELLATE!'];
function drawUpstairs(L){if(!L.upst||!L.upst.length)return;const b=L.boss,joy=b&&(b.st==='dead'||b.hf>0||b.inv>0),vis=u=>u.x*T>cam.x+30&&u.x*T<cam.x+W-30&&u.y*T>cam.y+92&&u.y*T<cam.y+viewH();
  for(const u of L.upst)if(u.x*T>cam.x-30&&u.x*T<cam.x+W+30){const S=NPCS[u.k];blit(S.wave[Math.floor(frame/(joy?5:22)+u.x)%4],u.x*T,u.y*T+1-(joy?Math.abs(Math.sin(frame*.25+u.x))*4:0))}
  if(b&&b.st==='dead'){const w=L.upst[0];if(b.n>30&&b.n<150)say('EVVIVA!',w.x*T,w.y*T-34);return}
  // una voce ogni tanto, solo da chi è inquadrato e senza coprire i messaggi del gioco
  const per=b?420:660,n=Math.floor(lvT/per),k=lvT%per;if(k<230||k>350||bubble)return;const l=L.upst.filter(vis),u=l[n%l.length],q=b?SHOUTS:L.insp?TREMORS:CHATS;if(u)say(q[n%q.length],u.x*T,u.y*T-32)}
