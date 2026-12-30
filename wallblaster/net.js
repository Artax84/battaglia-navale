// ============================================================
// ONLINE IN DUE — chi crea la partita la calcola e manda "fotografie" dello stato;
// chi si aggiunge manda i tasti, disegna ciò che riceve e ammorbidisce i movimenti.
// ============================================================
const LETTERS='BCDFGHJKLMNPRSTVWXYZ';
const net={on:false,host:false,guest:false,peer:false,sock:null,code:'',view:'menu',sel:0,msg:'',typed:'',last:{},ev:[],n:0,mu:null,seen:0,serial:0,bits:'',lib:false};
let inStep=false,auDepth=0;
const netBusy=()=>net.on&&net.peer;
const mine=h=>!net.on||h===(net.guest?P2:P1);

// ---------- COLLEGAMENTO ----------
function netLoad(ok){if(window.io){ok();return}net.msg='MI COLLEGO...';const bad=()=>{net.view='menu';net.msg='SERVE IL SITO DEL GIOCO:\nQUI L\'ONLINE NON C\'È'};
  if(!location.protocol.startsWith('http')){bad();return}const s=document.createElement('script');s.src='socket.io/socket.io.js';s.onload=()=>window.io?ok():bad();s.onerror=()=>{s.remove();bad()};document.head.appendChild(s)}
function netOpen(){netShut();const k=io('/wallblaster',{path:location.pathname.replace(/[^/]*$/,'')+'socket.io'});net.sock=k;
  k.on('connect_error',()=>{if(!net.on)net.msg='IL SERVER NON RISPONDE...'});
  k.on('joined',()=>{net.peer=true;net.last={};if(!net.on){net.on=net.host=true;coop=true;fixSel2(1);setPlayers(2);score=0;state='select';AU.pwup()}else if(state==='pause')togglePause()});
  k.on('left',()=>{net.peer=false;for(const c of Object.values(KEYS.rete).flat())key[c]=kq[c]=false;AU.nope();if(state==='inside'||state==='play'){pausePrev=state;state='pause'}});
  k.on('closed',()=>netEnd('LA PARTITA È STATA CHIUSA'));
  k.on('k',netKeys);k.on('s',t=>{if(net.guest)netApply(t)});
  k.on('disconnect',()=>{if(net.host)netEnd('CONNESSIONE PERSA');else if(net.guest)net.seen=-1e9});
  k.on('connect',()=>{if(net.guest)k.emit('join',net.code,r=>{if(!r.ok)netEnd('LA PARTITA NON C\'È PIÙ')})});
  return k}
function netShut(){if(net.sock){net.sock.off();net.sock.emit('bye');const k=net.sock;setTimeout(()=>k.close(),50);net.sock=null}}
// Fine della partita online: chi era ospite ritrova i propri progressi
function netEnd(msg){const g=net.guest;netShut();Object.assign(net,{on:false,host:false,guest:false,peer:false,last:{},ev:[],mu:null,typed:'',view:'menu',msg:msg||''});coop=false;heroes=[P1];P=P1;clearKeys();
  if(g){for(const k in save)delete save[k];Object.assign(save,{done:{},hard:{},up:{},boss:{},coins:0});readSave();migrateSave();known=openList();fresh=[];freshT=0}
  state=msg?'net':'title';titleIdle=0;AU.titleM()}
function netCreate(){netLoad(()=>{const k=netOpen();net.msg='MI COLLEGO...';k.emit('create',r=>{if(r.err){net.msg='TROPPE PARTITE: RIPROVA';return}net.code=r.code;net.view='wait';net.msg=''})})}
function netJoin(){if(net.typed.length<4)return;netLoad(()=>{const k=netOpen();net.msg='MI COLLEGO...';const c=net.typed;k.emit('join',c,r=>{if(!r.ok){net.typed='';net.msg={none:'CODICE NON TROVATO',busy:'PARTITA GIÀ AL COMPLETO',wait:'TROPPI TENTATIVI: ASPETTA'}[r.err];AU.nope();return}
  net.code=c;net.on=net.guest=net.peer=true;net.last={};net.seen=performance.now();coop=true;heroes=[P1,P2];P1.ci=selChar;P2.ci=sel2;AU.pwup()})})}

// ---------- MENU ----------
// Per ora si gioca in locale: la voce Online appare solo aprendo il gioco con ?online
const ONLINE=/[?&]online\b/.test(location.search);
function openNet(){state='net';net.view='menu';net.sel=0;net.msg='';net.typed='';AU.sel()}
function netBack(){if(net.view==='menu'){netShut();state='select'}else{netShut();net.view='menu';net.msg='';net.typed=''}AU.sel()}
function netLetter(c){if(net.typed.length<4){net.typed+=c;net.msg='';AU.sel();if(net.typed.length===4)netJoin()}}
function updateNet(){if(jp.Escape){netBack();return}
  if(net.view==='menu'){if(jp.ArrowUp||jp.ArrowDown){net.sel^=1;AU.sel()}if(jp.Enter||jp.Space)net.sel?(net.view='join',net.msg=''):netCreate()}
  else if(net.view==='join'){for(const c of LETTERS)if(jp['Key'+c])netLetter(c);if(jp.Backspace)net.typed=net.typed.slice(0,-1);if(jp.Enter)netJoin()}}
const netKey=i=>({x:14+i%5*35,y:150+Math.floor(i/5)*34,w:32,h:30});
function clickNet(x,y){if(hitRect(x,y,50,318,100,28)){netBack();return}
  if(net.view==='menu'){if(hitRect(x,y,14,96,172,56))netCreate();else if(hitRect(x,y,14,164,172,56)){net.view='join';net.msg='';AU.sel()}}
  else if(net.view==='join'){for(let i=0;i<20;i++){const b=netKey(i);if(hitRect(x,y,b.x,b.y,b.w,b.h)){netLetter(LETTERS[i]);return}}if(hitRect(x,y,150,96,40,32))net.typed=net.typed.slice(0,-1)}}
function drawNet(){B2(0,0,W,H,'#142840');for(let i=0;i<40;i++)B2(i*53%200,i*37%356,1,1,'#5890b0');ptxt('IN DUE ONLINE',W/2,16,'#f8d048',{al:'c',z:2});
  const slot=(s,y)=>{for(let i=0;i<4;i++){B2(32+i*30,y,26,32,'#140c1c');B2(33+i*30,y+1,24,30,'#304868');if(s[i])ptxt(s[i],39+i*30,y+9,'#fff',{z:2})}};
  if(net.view==='menu'){ptxt('OGNUNO DAL SUO SCHERMO',W/2,48,'#b8e0f0',{al:'c'});[['CREA PARTITA','RICEVI UN CODICE'],['ENTRA','SCRIVI IL CODICE']].forEach(([a,b],i)=>{const y=96+i*68,on=!isMobile&&i===net.sel;B2(13,y-1,174,58,on&&frame%40<28?'#f8d048':'#140c1c');B2(15,y+1,170,54,i?'#285878':'#287048');ptxt(a,W/2,y+13,'#fff',{al:'c',z:a.length>12?1:2});ptxt(b,W/2,y+38,'#d0f0e0',{al:'c'})})}
  else if(net.view==='wait'){ptxt('DÌ QUESTO CODICE',W/2,60,'#b8e0f0',{al:'c'});ptxt('A CHI GIOCA CON TE',W/2,72,'#b8e0f0',{al:'c'});slot(net.code,96);ptxt('ASPETTO'+'.'.repeat(frame/20%4|0),66,150,'#f8d048');blit(HERO[selChar].idle[0],80,220);cx.globalAlpha=.35;blit(HERO[sel2].idle[0],122,220,true);cx.globalAlpha=1}
  else{ptxt('SCRIVI IL CODICE',W/2,60,'#b8e0f0',{al:'c'});slot(net.typed,96);B2(154,98,32,28,'#803828');ptxt('<',167,108,'#fff');for(let i=0;i<20;i++){const b=netKey(i);B2(b.x,b.y,b.w,b.h,'#140c1c');B2(b.x+1,b.y+1,b.w-2,b.h-3,'#406888');ptxt(LETTERS[i],b.x+11,b.y+8,'#fff',{z:2})}}
  net.msg.split('\n').forEach((m,i)=>ptxt(m,W/2,(net.view==='join'?292:246)+i*12,'#ffb070',{al:'c'}));button(isMobile?'INDIETRO':'ESC: INDIETRO',50,322,100,'#884028')}

// ---------- CHI OSPITA ----------
KEYS.rete={l:['r_l'],r:['r_r'],u:['r_u'],d:['r_d'],j:['r_j'],x:['r_x']};
const BITS='lrudjx';
function netKeys(t){if(!net.host)return;let m;try{m=JSON.parse(t)}catch(e){return}if(!Array.isArray(m))return;
  if(m[0]==='k'&&typeof m[1]==='string'){for(const b of BITS){const c='r_'+b,v=m[1].includes(b);if(v&&!key[c])kq[c]=true;key[c]=v}}
  else if(m[0]==='p'){if(['inside','play','pause'].includes(state)){key.KeyP=key.KeyP||false;kq.KeyP=true}}
  else if(m[0]==='c'&&state==='select'&&Number.isInteger(m[1])&&m[1]>=0&&m[1]<6&&m[1]!==selChar){sel2=m[1];AU.sel()}}
const JN=(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v;
function refOf(r){if(!r)return 0;for(const[k,a]of[['w',wins],['p',paints],['n',npcs],['x',world&&world.fix],['f',world&&world.folk]]){const i=a?a.indexOf(r):-1;if(i>=0)return[k,i]}return 0}
function deref(r){return r?({w:wins,p:paints,n:npcs,x:world&&world.fix,f:world&&world.folk})[r[0]][r[1]]||null:null}
const HF=['x','y','w','h','vx','vy','face','st','anim','inv','stun','crouch','onG','onL','actT','actMaxT','climbN','hidden','ci','spdBoostT','shield'];
const WL=['fix','folk','foes','coins','pups','flags','movers','haz','lights','dark','shots','flood','boss','slip','insp','weakOpen','pareti'];
let tagId=1;
const inFac=s=>['intro','play','over','victory','porta','storia'].includes(s)||(s==='pause'&&pausePrev==='play');
const inPal=s=>['inside','idone','iover','shop','map'].includes(s)||(s==='pause'&&pausePrev==='inside');
function snapshot(){const s={st:state==='naming'?'select':state,pp:pausePrev,g:[score,lives,combo,comboMult,maxCombo,hammerCount,selDiff,selChar,sel2,npcRescued,curLvl,lvCoins],u:[shopSel,shopMsg,mapSel,onPath],sv:save,hi:hiScore,mu:net.mu,fr:fresh};
  s.h=heroes.map(h=>[...HF.map(k=>h[k]),refOf(h.actRef),h.swing?1:0]);s.hm=hammers;
  if(inPal(state)&&world){const L=world;for(const o of L.foes)o.id=o.id||tagId++;s.lv=[L.id,L.uid];s.t=lvT;s.bu=bubble;s.rs=res;for(const k of WL)s['w_'+k]=L[k];s.sw=L.swings.map(o=>o.a||0)}
  if(inFac(state)){for(const o of obs)o.id=o.id||tagId++;s.fl=[curLvl,facUid];s.tm=timer;s.bm=[blockMsg,blockMsgT];s.or=overReason;s.pz=facPrize;s.wi=wins.map(w=>[w.state,w.progress]);s.pa=paints.map(w=>[w.state,w.progress]);s.np=npcs.map(n=>({...n,type:NPC_TYPES.indexOf(n.type)}));s.ob=obs;s.pu=pups}
  if(state==='porta')s.po=portTo;if(state==='finale')s.ft=finT;if(state==='map')s.mp=[{...mapPos,x:Math.round(mapPos.x*2)/2,y:Math.round(mapPos.y*2)/2},mapGoal,mapNew,mapPeek,mapLook];return s}
// Di nemici e piattaforme partono solo i campi cambiati; null = elenco diverso, si rimanda intero
function changes(k,list){const old=net.last['d'+k],now=list.map(o=>{const m={};for(const f in o){const j=JSON.stringify(o[f],JN);if(j!==undefined)m[f]=j}return m});net.last['d'+k]=now;
  if(!old||old.uid!==world.uid||old.length!==now.length||now.some((m,i)=>m.id!==old[i].id||Object.keys(old[i]).some(f=>!(f in m)))){now.uid=world.uid;delete net.last[k];return null}
  now.uid=world.uid;const out=[];now.forEach((m,i)=>{const c={};let n=0;for(const f in m)if(m[f]!==old[i][f]){c[f]=list[i][f];n++}if(n)out.push([i,c])});return out}
function hostStep(){if(state==='title'){netEnd('');return}net.n++;if(!net.peer){net.ev=[];return}if(net.n%2)return;const s=snapshot(),d={};let any=false;
  for(const k of['w_foes','w_movers'])if(s[k]){const c=changes(k,s[k]);if(c){if(c.length){d['d'+k]=c;any=true}delete s[k]}}else delete net.last['d'+k];
  for(const k in s){const j=JSON.stringify(s[k],JN);if(j!==undefined&&net.last[k]!==j){net.last[k]=j;d[k]=s[k];any=true}}
  if(net.ev.length){d.ev=net.ev;net.ev=[];any=true}if(any||net.n%30===0)net.sock.emit('s',JSON.stringify(d,JN))}
// Suoni ed effetti si ripetono dall'altra parte invece di spedire ogni particella
function record(n,a){if(net.host&&net.peer&&net.ev.length<120)net.ev.push([n,...a])}
for(const n of Object.keys(AU)){if(typeof AU[n]!=='function'||n==='init')continue;const f=AU[n];
  if(n==='play')AU.play=function(id,rate){const r=f.call(this,id,rate);net.mu=[id,rate||1];return r};
  else if(n==='stop')AU.stop=function(){net.mu=null;return f.call(this)};
  else AU[n]=function(...a){if(!auDepth&&!/M$/.test(n)&&(n!=='sn'||inStep))record('a:'+n,a);auDepth++;try{return f.apply(this,a)}finally{auDepth--}}}
{const wrap=(n,f)=>(...a)=>{record(n,a);return f(...a)};sparkType=wrap('sparkType',sparkType);floatText=wrap('floatText',floatText);doShake=wrap('doShake',doShake);doFlash=wrap('doFlash',doFlash)}

// ---------- CHI SI AGGIUNGE ----------
// Le posizioni nuove diventano un traguardo da raggiungere in pochi fotogrammi
function glide(old,now){if(!Array.isArray(old))return;now.forEach((n,i)=>{const o=n.id?old.find(q=>q.id===n.id):old[i];if(o&&Math.abs(o.x-n.x)<40&&Math.abs(o.y-n.y)<40){n.tx=n.x;n.ty=n.y;n.x=o.x;n.y=o.y}})}
function ease(o){if(!o||o.tx===undefined)return;o.x+=(o.tx-o.x)*.42;o.y+=(o.ty-o.y)*.42}
function netApply(t){let s;try{s=JSON.parse(t)}catch(e){return}net.seen=performance.now();const was=state;
  if(s.pp)pausePrev=s.pp;if(s.sv){for(const k in save)delete save[k];Object.assign(save,s.sv)}if(s.g)[score,lives,combo,comboMult,maxCombo,hammerCount,selDiff,selChar,sel2,npcRescued,curLvl,lvCoins]=s.g;
  const g=s.g;P1.ci=selChar;P2.ci=sel2;heroes=[P1,P2];P=P1;
  if(s.lv){const id=s.lv[0];enterLevel(id);world.uid=s.lv[1]}if(s.fl){curLvl=s.fl[0];buildLevel()}
  if(s.u)[shopSel,shopMsg,mapSel,onPath]=s.u;if('hi'in s)hiScore=s.hi;
  if(g)[score,lives,combo,comboMult,maxCombo,hammerCount,selDiff,selChar,sel2,npcRescued,curLvl,lvCoins]=g;
  const L=world;for(const k of WL)if('w_'+k in s&&L){const v=s['w_'+k];if(['foes','movers','shots'].includes(k))glide(L[k],v);if(k==='boss'&&v&&L.boss)glide([L.boss],[v]);L[k]=v}
  for(const k of['foes','movers'])if(s['dw_'+k]&&L)for(const[i,c]of s['dw_'+k]){const o=L[k][i];if(!o)continue;const x=o.x,y=o.y,tx=c.x??o.tx??x,ty=c.y??o.ty??y,near=Math.abs(tx-x)<40&&Math.abs(ty-y)<40;Object.assign(o,c);o.tx=tx;o.ty=ty;o.x=near?x:tx;o.y=near?y:ty}
  if(s.sw&&L)s.sw.forEach((a,i)=>{if(L.swings[i])L.swings[i].a=a});if('t'in s)lvT=s.t;if('bu'in s)bubble=s.bu;if('rs'in s)res=s.rs;if('hm'in s){glide(hammers,s.hm);hammers=s.hm}
  if(s.wi)s.wi.forEach((v,i)=>{if(wins[i])[wins[i].state,wins[i].progress]=v});if(s.pa)s.pa.forEach((v,i)=>{if(paints[i])[paints[i].state,paints[i].progress]=v});if(s.np)npcs=s.np.map(n=>({...n,type:NPC_TYPES[n.type]}));
  if(s.ob){glide(obs,s.ob);obs=s.ob}if(s.pu)pups=s.pu;if('tm'in s)timer=s.tm;if(s.bm)[blockMsg,blockMsgT]=s.bm;if('or'in s)overReason=s.or;if('pz'in s)facPrize=s.pz;if('ft'in s)finT=s.ft;
  if(s.h)s.h.forEach((a,i)=>{const h=heroes[i],x=h.x,y=h.y;HF.forEach((k,j)=>h[k]=a[j]);h.actRef=deref(a[HF.length]);h.swing=a[HF.length+1]?{}:null;h.tx=h.x;h.ty=h.y;if(!s.lv&&!s.fl&&Math.abs(x-h.x)<40&&Math.abs(y-h.y)<40){h.x=x;h.y=y}});
  if(s.fr){fresh=s.fr;freshT=fresh.length?300:0}
  if(s.po)portTo=s.po;if(s.mp)[mapPos,mapGoal,mapNew,mapPeek,mapLook]=s.mp;if(s.st){state=s.st;if(state!==was){if(['idone','iover'].includes(state))resT=0;if(state==='intro')introTimer=0;if(state==='porta')portT=0;if(state==='map'){mapT=0;mapCam=camOf(ROOMS[mapSel].w)}if(state==='storia')storyT=0;if(state==='finale')finaleScene()}}
  if(s.lv)updateCam(world,camHero(),true);
  if('mu'in s){if(s.mu)AU.play(...s.mu);else AU.stop()}
  for(const[n,...a]of s.ev||[]){if(n.startsWith('a:')){const f=n.slice(2);if(f!=='init'&&typeof AU[f]==='function')AU[f](...a)}else if(n==='sparkType')sparkType(...a);else if(n==='floatText')floatText(...a);else if(n==='doShake')doShake(a[0]);else if(n==='doFlash')doFlash(a[0],a[1])}}
function guestSend(a){if(net.sock)net.sock.emit('k',JSON.stringify(a))}
function guestStep(){inputUp();frame++;if(state==='pause')volKeys();const inPlay=state==='inside'||state==='play';
  if(state==='pause'&&jp.KeyQ){netEnd('');return}if((inPlay||state==='pause')&&(jp.KeyP||jp.Escape))guestSend(['p']);if(state==='select'&&jp.Escape){netEnd('');return}
  // un tocco più breve di un fotogramma vale comunque: jp lo conserva
  let b='';for(const n of BITS)if(KEYS.solo[n].some(c=>key[c]||jp[c]))b+=n;if(b!==net.bits||frame%60===0){net.bits=b;guestSend(['k',b])}
  for(const h of heroes)ease(h);hammers.forEach(ease);obs.forEach(ease);if(world){world.foes.forEach(ease);world.movers.forEach(ease);world.shots.forEach(ease);ease(world.boss)}
  if(state==='inside'){lvT++;updateCam(world,camHero())}if(state==='intro')introTimer++;if(state==='porta')portT++;if(state==='map'){mapT++;mapCamera()}if(state==='storia')storyT++;if(state==='finale')finT++;if(state==='play')updCars();updateParts()}
function guestClick(x,y){if(net.seen<performance.now()-4000&&y>H/2){netEnd('');return}
  if(state==='select'){for(let i=0;i<6;i++){const b=selBox(i);if(hitRect(x,y,b.x,b.y,b.w,b.h))guestSend(['c',i])}if(hitRect(x,y,W/2-34,286,68,16))netEnd('')}
  else if((state==='inside'&&y<26)||(state==='play'&&y<14))guestSend(['p']);else if(state==='pause'){if(hitRect(x,y,W/2-55,154,110,28)||hitRect(x,y,W/2-55,212,110,28))netEnd('');else guestSend(['p'])}}
function drawNetInfo(){if(!net.on)return;const strip=(s,c)=>{const y=padUI()&&(state==='inside'||state==='play')?272:H-16;cx.fillStyle='rgba(20,12,28,.9)';cx.fillRect(0,y,W,14);ptxt(s,W/2,y+4,c,{al:'c'})};
  if(net.guest&&performance.now()-net.seen>1500)strip(performance.now()-net.seen>4000&&isMobile?'PERSO G1... TOCCA PER USCIRE':'ASPETTO IL COMPAGNO...','#ffb070');
  else if(net.host&&!net.peer)strip('G2 SCOLLEGATO - CODICE '+net.code,'#ffb070');
  else if(net.guest&&['storia','map','shop','idone','iover','victory','over','intro'].includes(state))strip('SCEGLIE G1','#b8e0f0')}
const quitText=t=>net.guest?(isMobile?'ESCI DALLA PARTITA':'Q: ESCI'):t;
